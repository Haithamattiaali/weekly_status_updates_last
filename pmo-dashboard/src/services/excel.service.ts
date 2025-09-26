/**
 * Excel Service
 * Handles Excel file processing and generation
 */

import * as XLSX from 'xlsx';
import { IExcelTemplateStructure } from '../core/contracts/IPortfolioData';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export class ExcelService {
  /**
   * Parse Excel file into structured data
   */
  async parseExcel(file: File): Promise<IExcelTemplateStructure> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'binary', cellDates: true });

          const result: IExcelTemplateStructure = {
            projects: [],
            highlights: [],
            lowlights: [],
            milestones: [],
            metadata: {
              'Report Period Start': '',
              'Report Period End': '',
              'Week Number': 0,
              'Report Date': '',
              'Update Number': 0,
            },
          };

          // Parse Projects sheet
          if (workbook.Sheets['Projects']) {
            const projectsData = XLSX.utils.sheet_to_json(workbook.Sheets['Projects']) as any[];
            result.projects = projectsData.map(row => ({
              'Project Name': row['Project Name'] || '',
              'Status': row['Status'] || 'Green',
              'Trend': row['Trend'] || '→',
              'Project Manager': row['Project Manager'] || '',
              'Next Milestone': row['Next Milestone'] || '',
            }));
          }

          // Parse Highlights sheet
          if (workbook.Sheets['Highlights']) {
            const highlightsData = XLSX.utils.sheet_to_json(workbook.Sheets['Highlights']) as any[];
            result.highlights = highlightsData.map(row => ({
              'Project': row['Project'] || '',
              'Description': row['Description'] || '',
              'Category': row['Category'] || '',
            }));
          }

          // Parse Lowlights sheet
          if (workbook.Sheets['Lowlights']) {
            const lowlightsData = XLSX.utils.sheet_to_json(workbook.Sheets['Lowlights']) as any[];
            result.lowlights = lowlightsData.map(row => ({
              'Project': row['Project'] || '',
              'Description': row['Description'] || '',
              'Severity': row['Severity'] || 'Medium',
            }));
          }

          // Parse Milestones sheet
          if (workbook.Sheets['Milestones']) {
            const milestonesData = XLSX.utils.sheet_to_json(workbook.Sheets['Milestones']) as any[];
            result.milestones = milestonesData.map(row => ({
              'Project': row['Project'] || '',
              'Milestone': row['Milestone'] || '',
              'Owner': row['Owner'] || '',
              'Due Date': this.formatDate(row['Due Date']),
              'Status': row['Status'] || 'Pending',
              'Workstream Update': row['Workstream Update'] || '',
            }));
          }

          // Parse Metadata sheet
          if (workbook.Sheets['Metadata']) {
            const metadataData = XLSX.utils.sheet_to_json(workbook.Sheets['Metadata']) as any[];
            if (metadataData.length > 0) {
              const meta = metadataData[0];
              result.metadata = {
                'Report Period Start': this.formatDate(meta['Report Period Start']),
                'Report Period End': this.formatDate(meta['Report Period End']),
                'Week Number': parseInt(meta['Week Number']) || this.getCurrentWeekNumber(),
                'Report Date': this.formatDate(meta['Report Date']),
                'Update Number': parseInt(meta['Update Number']) || 1,
              };
            }
          }

          resolve(result);
        } catch (error) {
          reject(new Error(`Failed to parse Excel file: ${error}`));
        }
      };

      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsBinaryString(file);
    });
  }

  /**
   * Validate parsed data
   */
  async validateData(data: IExcelTemplateStructure): Promise<ValidationResult> {
    const errors: string[] = [];

    // Validate projects
    if (!data.projects || data.projects.length === 0) {
      errors.push('No projects found in the Excel file');
    } else {
      data.projects.forEach((project, index) => {
        if (!project['Project Name']) {
          errors.push(`Project at row ${index + 1} is missing a name`);
        }
        if (!['Green', 'Amber', 'Red'].includes(project['Status'])) {
          errors.push(`Invalid status for project ${project['Project Name']}`);
        }
        if (!['↑', '→', '↓'].includes(project['Trend'])) {
          errors.push(`Invalid trend for project ${project['Project Name']}`);
        }
      });
    }

    // Validate metadata
    if (!data.metadata['Report Period Start'] || !data.metadata['Report Period End']) {
      errors.push('Missing report period dates in metadata');
    }
    if (!data.metadata['Week Number'] || data.metadata['Week Number'] < 1 || data.metadata['Week Number'] > 53) {
      errors.push('Invalid week number');
    }

    // Validate milestones
    data.milestones.forEach((milestone, index) => {
      if (!milestone['Project'] || !milestone['Milestone']) {
        errors.push(`Milestone at row ${index + 1} is incomplete`);
      }
      if (!['Completed', 'In Progress', 'Pending', 'Blocked'].includes(milestone['Status'])) {
        errors.push(`Invalid status for milestone ${milestone['Milestone']}`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Export data to Excel
   */
  async exportToExcel(data: IExcelTemplateStructure): Promise<Blob> {
    // Create workbook
    const workbook = XLSX.utils.book_new();

    // Add Projects sheet
    const projectsSheet = XLSX.utils.json_to_sheet(data.projects);
    XLSX.utils.book_append_sheet(workbook, projectsSheet, 'Projects');

    // Add Highlights sheet
    const highlightsSheet = XLSX.utils.json_to_sheet(data.highlights);
    XLSX.utils.book_append_sheet(workbook, highlightsSheet, 'Highlights');

    // Add Lowlights sheet
    const lowlightsSheet = XLSX.utils.json_to_sheet(data.lowlights);
    XLSX.utils.book_append_sheet(workbook, lowlightsSheet, 'Lowlights');

    // Add Milestones sheet
    const milestonesSheet = XLSX.utils.json_to_sheet(data.milestones);
    XLSX.utils.book_append_sheet(workbook, milestonesSheet, 'Milestones');

    // Add Metadata sheet
    const metadataSheet = XLSX.utils.json_to_sheet([data.metadata]);
    XLSX.utils.book_append_sheet(workbook, metadataSheet, 'Metadata');

    // Generate Excel file
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    return new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  /**
   * Generate Excel template
   */
  async generateTemplate(): Promise<Blob> {
    const templateData: IExcelTemplateStructure = {
      projects: [
        {
          'Project Name': 'Example Project 1',
          'Status': 'Green',
          'Trend': '↑',
          'Project Manager': 'John Smith',
          'Next Milestone': 'Phase 1 Completion',
        },
        {
          'Project Name': 'Example Project 2',
          'Status': 'Amber',
          'Trend': '→',
          'Project Manager': 'Jane Doe',
          'Next Milestone': 'UAT Testing',
        },
      ],
      highlights: [
        {
          'Project': 'Example Project 1',
          'Description': 'Successfully completed milestone ahead of schedule',
          'Category': 'Achievement',
        },
      ],
      lowlights: [
        {
          'Project': 'Example Project 2',
          'Description': 'Resource constraints impacting timeline',
          'Severity': 'Medium',
        },
      ],
      milestones: [
        {
          'Project': 'Example Project 1',
          'Milestone': 'Database Migration',
          'Owner': 'Tech Lead',
          'Due Date': new Date().toISOString().split('T')[0],
          'Status': 'In Progress',
          'Workstream Update': 'On track for completion',
        },
      ],
      metadata: {
        'Report Period Start': this.getWeekStart().toISOString().split('T')[0],
        'Report Period End': this.getWeekEnd().toISOString().split('T')[0],
        'Week Number': this.getCurrentWeekNumber(),
        'Report Date': new Date().toISOString().split('T')[0],
        'Update Number': 1,
      },
    };

    return this.exportToExcel(templateData);
  }

  /**
   * Helper: Format date
   */
  private formatDate(date: any): string {
    if (!date) return '';
    if (date instanceof Date) {
      return date.toISOString().split('T')[0];
    }
    if (typeof date === 'string') {
      return date.split('T')[0];
    }
    return '';
  }

  /**
   * Helper: Get current week number
   */
  private getCurrentWeekNumber(): number {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 1);
    const diff = now.getTime() - start.getTime();
    const oneWeek = 1000 * 60 * 60 * 24 * 7;
    return Math.ceil(diff / oneWeek);
  }

  /**
   * Helper: Get week start date
   */
  private getWeekStart(): Date {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(now.setDate(diff));
  }

  /**
   * Helper: Get week end date
   */
  private getWeekEnd(): Date {
    const start = this.getWeekStart();
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return end;
  }
}