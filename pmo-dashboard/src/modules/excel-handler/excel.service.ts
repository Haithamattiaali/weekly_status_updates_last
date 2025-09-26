/**
 * Excel Service
 * Handles Excel file parsing and generation
 */

import * as XLSX from 'xlsx';
import { IExcelData, IProjectData, IMilestoneData } from './contracts';
import { IPortfolioData, IProjectStatus, IHighlight, ILowlight, IMilestone } from '../../core/contracts/IPortfolioData';

export class ExcelService {
  /**
   * Parse Excel file to portfolio data
   */
  static async parseExcelFile(file: File): Promise<IPortfolioData> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'binary' });

          // Parse each sheet
          const projectsSheet = workbook.Sheets['Projects'];
          const highlightsSheet = workbook.Sheets['Highlights'];
          const lowlightsSheet = workbook.Sheets['Lowlights'];
          const milestonesSheet = workbook.Sheets['Milestones'];

          const projects = this.parseProjectsSheet(projectsSheet);
          const highlights = this.parseHighlightsSheet(highlightsSheet);
          const lowlights = this.parseLowlightsSheet(lowlightsSheet);
          const milestones = this.parseMilestonesSheet(milestonesSheet);

          // Convert to portfolio data format
          const portfolioData = this.convertToPortfolioData({
            projects,
            highlights,
            lowlights,
            milestones,
          });

          resolve(portfolioData);
        } catch (error) {
          reject(new Error(`Failed to parse Excel file: ${error}`));
        }
      };

      reader.onerror = () => {
        reject(new Error('Failed to read file'));
      };

      reader.readAsBinaryString(file);
    });
  }

  /**
   * Generate Excel template
   */
  static generateTemplate(): Blob {
    const wb = XLSX.utils.book_new();

    // Projects sheet
    const projectsData = [
      ['Project Name', 'Status', 'Project Manager', 'Next Milestone', 'Trend'],
      ['FarEye B2B Transportation', 'Amber', 'Syed Zeeshan Mustafa', 'UAT Completion (Sept 30)', '↓'],
      ['Warehouse Automation Ph2', 'Green', 'Ahmed Al-Rahman', 'Integration Testing (Sept 25)', '↑'],
    ];
    const projectsSheet = XLSX.utils.aoa_to_sheet(projectsData);
    XLSX.utils.book_append_sheet(wb, projectsSheet, 'Projects');

    // Highlights sheet
    const highlightsData = [
      ['Project', 'Description'],
      ['FarEye', 'Sprint 1 demo completed successfully with core B2B functionalities'],
      ['Warehouse', 'Ahead of schedule by 5% with 8% cost savings achieved'],
    ];
    const highlightsSheet = XLSX.utils.aoa_to_sheet(highlightsData);
    XLSX.utils.book_append_sheet(wb, highlightsSheet, 'Highlights');

    // Lowlights sheet
    const lowlightsData = [
      ['Project', 'Description'],
      ['FarEye', '30+ UAT issues pending classification, impacting timeline'],
      ['Digital', 'Critical path slipped 15%, escalation required'],
    ];
    const lowlightsSheet = XLSX.utils.aoa_to_sheet(lowlightsData);
    XLSX.utils.book_append_sheet(wb, lowlightsSheet, 'Lowlights');

    // Milestones sheet
    const milestonesData = [
      ['Project', 'Milestone', 'Owner', 'Due Date', 'Status', 'Workstream Update'],
      ['FarEye B2B Transportation', 'UAT Completion', 'Zeeshan Mustafa', '2025-09-30', 'In Progress', 'Testing 60% complete, 30 issues identified'],
      ['Warehouse Automation', 'Integration Testing', 'Ahmed Al-Rahman', '2025-09-25', 'On Track', 'Environment setup complete, testing to begin'],
    ];
    const milestonesSheet = XLSX.utils.aoa_to_sheet(milestonesData);
    XLSX.utils.book_append_sheet(wb, milestonesSheet, 'Milestones');

    // Generate blob
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    return new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  /**
   * Export portfolio data to Excel
   */
  static exportToExcel(data: IPortfolioData): Blob {
    const wb = XLSX.utils.book_new();

    // Projects sheet
    const projectsData = [
      ['Project Name', 'Status', 'Project Manager', 'Next Milestone', 'Trend'],
      ...data.projectStatuses.map(p => [
        p.project_name,
        p.status,
        p.project_manager || 'TBD',
        p.next_milestone || 'TBD',
        p.trend || '→'
      ])
    ];
    const projectsSheet = XLSX.utils.aoa_to_sheet(projectsData);
    XLSX.utils.book_append_sheet(wb, projectsSheet, 'Projects');

    // Highlights sheet
    const highlightsData = [
      ['Project', 'Description'],
      ...data.highlights.map(h => [
        h.project_name || 'General',
        h.description
      ])
    ];
    const highlightsSheet = XLSX.utils.aoa_to_sheet(highlightsData);
    XLSX.utils.book_append_sheet(wb, highlightsSheet, 'Highlights');

    // Lowlights sheet
    const lowlightsData = [
      ['Project', 'Description'],
      ...data.lowlights.map(l => [
        l.project_name || 'General',
        l.description
      ])
    ];
    const lowlightsSheet = XLSX.utils.aoa_to_sheet(lowlightsData);
    XLSX.utils.book_append_sheet(wb, lowlightsSheet, 'Lowlights');

    // Milestones sheet
    const milestonesData = [
      ['Project', 'Milestone', 'Owner', 'Due Date', 'Status', 'Workstream Update'],
      ...data.milestones.map(m => [
        m.project_name,
        m.milestone_name,
        m.owner || 'TBD',
        m.due_date ? new Date(m.due_date).toLocaleDateString() : 'TBD',
        m.status || 'Pending',
        m.workstream_update || m.dependencies || 'No update'
      ])
    ];
    const milestonesSheet = XLSX.utils.aoa_to_sheet(milestonesData);
    XLSX.utils.book_append_sheet(wb, milestonesSheet, 'Milestones');

    // Generate blob
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    return new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  // Private helper methods
  private static parseProjectsSheet(sheet: XLSX.WorkSheet): IProjectData[] {
    if (!sheet) return [];

    const data = XLSX.utils.sheet_to_json<any>(sheet, { header: 1 });
    const headers = data[0] as string[];
    const projects: IProjectData[] = [];

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row && row.length > 0) {
        projects.push({
          name: row[0] || '',
          status: row[1] || 'Amber',
          manager: row[2] || 'TBD',
          nextMilestone: row[3] || 'TBD',
          trend: row[4] || '→',
        });
      }
    }

    return projects;
  }

  private static parseHighlightsSheet(sheet: XLSX.WorkSheet): string[] {
    if (!sheet) return [];

    const data = XLSX.utils.sheet_to_json<any>(sheet, { header: 1 });
    const highlights: string[] = [];

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row && row.length >= 2) {
        const project = row[0] || '';
        const description = row[1] || '';
        highlights.push(`${project}: ${description}`);
      }
    }

    return highlights;
  }

  private static parseLowlightsSheet(sheet: XLSX.WorkSheet): string[] {
    if (!sheet) return [];

    const data = XLSX.utils.sheet_to_json<any>(sheet, { header: 1 });
    const lowlights: string[] = [];

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row && row.length >= 2) {
        const project = row[0] || '';
        const description = row[1] || '';
        lowlights.push(`${project}: ${description}`);
      }
    }

    return lowlights;
  }

  private static parseMilestonesSheet(sheet: XLSX.WorkSheet): IMilestoneData[] {
    if (!sheet) return [];

    const data = XLSX.utils.sheet_to_json<any>(sheet, { header: 1 });
    const milestones: IMilestoneData[] = [];

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row && row.length > 0) {
        milestones.push({
          project: row[0] || '',
          milestone: row[1] || '',
          owner: row[2] || 'TBD',
          dueDate: row[3] || '',
          status: row[4] || 'Pending',
          workstreamUpdate: row[5] || '',
        });
      }
    }

    return milestones;
  }

  private static convertToPortfolioData(excelData: IExcelData): IPortfolioData {
    const currentDate = new Date().toISOString();

    // Convert projects to status
    const projectStatuses: IProjectStatus[] = excelData.projects.map((project, index) => ({
      id: `project-${index}`,
      version_id: 'import',
      project_name: project.name,
      status: project.status,
      project_manager: project.manager,
      next_milestone: project.nextMilestone,
      trend: project.trend || '→',
      created_at: currentDate,
      updated_at: currentDate,
    }));

    // Convert highlights
    const highlights: IHighlight[] = excelData.highlights.map((highlight, index) => {
      const parts = highlight.split(':');
      return {
        id: `highlight-${index}`,
        version_id: 'import',
        project_name: parts[0]?.trim() || 'General',
        description: parts[1]?.trim() || highlight,
        created_at: currentDate,
        updated_at: currentDate,
      };
    });

    // Convert lowlights
    const lowlights: ILowlight[] = excelData.lowlights.map((lowlight, index) => {
      const parts = lowlight.split(':');
      return {
        id: `lowlight-${index}`,
        version_id: 'import',
        project_name: parts[0]?.trim() || 'General',
        description: parts[1]?.trim() || lowlight,
        created_at: currentDate,
        updated_at: currentDate,
      };
    });

    // Convert milestones
    const milestones: IMilestone[] = excelData.milestones.map((milestone, index) => ({
      id: `milestone-${index}`,
      version_id: 'import',
      project_name: milestone.project,
      milestone_name: milestone.milestone,
      owner: milestone.owner,
      due_date: milestone.dueDate ? new Date(milestone.dueDate).toISOString() : undefined,
      status: milestone.status,
      workstream_update: milestone.workstreamUpdate,
      dependencies: '',
      created_at: currentDate,
      updated_at: currentDate,
    }));

    return {
      version: {
        id: 'import',
        week_number: new Date().getWeek(),
        year: new Date().getFullYear(),
        period_start: currentDate,
        period_end: currentDate,
        created_at: currentDate,
        updated_at: currentDate,
        created_by: 'Excel Import',
        notes: 'Imported from Excel',
      },
      projectStatuses,
      highlights,
      lowlights,
      milestones,
    };
  }
}

// Add getWeek method to Date prototype
declare global {
  interface Date {
    getWeek(): number;
  }
}

Date.prototype.getWeek = function(): number {
  const d = new Date(Date.UTC(this.getFullYear(), this.getMonth(), this.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
};