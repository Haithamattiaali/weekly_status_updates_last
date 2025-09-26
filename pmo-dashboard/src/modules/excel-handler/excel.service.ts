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

          // Check for sheet names - support both formats
          const sheetNames = workbook.SheetNames;
          console.log('Available sheets:', sheetNames);

          // Parse each sheet - try new format first, fallback to old format
          const statusSheet = workbook.Sheets['STATUS'] || workbook.Sheets['Projects'];
          const highlightsSheet = workbook.Sheets['HIGHLIGHTS'] || workbook.Sheets['Highlights'];
          const lowlightsSheet = workbook.Sheets['LOWLIGHTS'] || workbook.Sheets['Lowlights'];
          const milestonesSheet = workbook.Sheets['MILESTONES'] || workbook.Sheets['Milestones'];
          const headersSheet = workbook.Sheets['HEADERS'];
          const metricsSheet = workbook.Sheets['METRICS'];

          // Parse headers if available
          const headers = headersSheet ? this.parseHeadersSheet(headersSheet) : {};

          // Parse status/projects
          const projects = statusSheet ? this.parseStatusSheet(statusSheet) : [];

          // Parse highlights and lowlights
          const highlights = highlightsSheet ? this.parseHighlightsSheetV2(highlightsSheet) : [];
          const lowlights = lowlightsSheet ? this.parseLowlightsSheetV2(lowlightsSheet) : [];

          // Parse milestones
          const milestones = milestonesSheet ? this.parseMilestonesSheetV2(milestonesSheet) : [];

          // Parse metrics if available
          const metrics = metricsSheet ? this.parseMetricsSheet(metricsSheet) : null;

          // Convert to portfolio data format
          const portfolioData = this.convertToPortfolioDataV2({
            projects,
            highlights,
            lowlights,
            milestones,
            headers,
            metrics,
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

    // HEADERS sheet
    const headersData = [
      ['Key', 'Value'],
      ['portfolio', 'Enterprise Projects'],
      ['currentPeriodStart', 'Sept 11'],
      ['currentPeriodEnd', 'Sept 17, 2025'],
    ];
    const headersSheet = XLSX.utils.aoa_to_sheet(headersData);
    XLSX.utils.book_append_sheet(wb, headersSheet, 'HEADERS');

    // STATUS sheet
    const statusData = [
      ['project', 'statusColor', 'trend', 'manager', 'nextMilestone', 'order'],
      ['FarEye B2B Transportation', 'amber', 'down', 'Syed Zeeshan Mustafa', 'UAT Completion (Sept 30)', 1],
      ['Warehouse Automation Ph2', 'green', 'up', 'Ahmed Al-Rahman', 'Integration Testing (Sept 25)', 2],
      ['Digital Transformation', 'red', 'down', 'Sarah Mitchell', 'Platform Selection (Delayed)', 3],
    ];
    const statusSheet = XLSX.utils.aoa_to_sheet(statusData);
    XLSX.utils.book_append_sheet(wb, statusSheet, 'STATUS');

    // HIGHLIGHTS sheet
    const highlightsData = [
      ['project', 'description', 'order'],
      ['FarEye', 'Sprint 1 demo completed successfully with core B2B functionalities', 1],
      ['Warehouse', 'Ahead of schedule by 5% with 8% cost savings achieved', 2],
      ['Supply Chain', 'Risk mitigation completed, all high risks retired', 3],
    ];
    const highlightsSheet = XLSX.utils.aoa_to_sheet(highlightsData);
    XLSX.utils.book_append_sheet(wb, highlightsSheet, 'HIGHLIGHTS');

    // LOWLIGHTS sheet
    const lowlightsData = [
      ['project', 'description', 'order'],
      ['FarEye', '30+ UAT issues pending classification, impacting timeline', 1],
      ['Digital', 'Critical path slipped 15%, escalation required', 2],
      ['Digital', '3 key positions unfilled, creating resource gap', 3],
    ];
    const lowlightsSheet = XLSX.utils.aoa_to_sheet(lowlightsData);
    XLSX.utils.book_append_sheet(wb, lowlightsSheet, 'LOWLIGHTS');

    // MILESTONES sheet
    const milestonesData = [
      ['project', 'milestone', 'owner', 'dueDate', 'statusBadge', 'workstreamUpdate', 'order'],
      ['Digital Trans', 'Requirements', 'Business Team', '15-Aug', 'Completed', 'All business requirements documented and signed off', 1],
      ['Digital Trans', 'Platform Selection', 'Architecture', '01-Sep', 'At Risk', 'Vendor delivery issues. Executive escalation required', 2],
      ['FarEye B2B', 'UAT Completion', 'Zeeshan Mustafa', '30-Sep', 'In Progress', 'Testing 60% complete, 30 issues identified', 3],
      ['Warehouse', 'Integration Testing', 'Ahmed Al-Rahman', '25-Sep', 'On Track', 'Environment setup complete, testing to begin', 4],
    ];
    const milestonesSheet = XLSX.utils.aoa_to_sheet(milestonesData);
    XLSX.utils.book_append_sheet(wb, milestonesSheet, 'MILESTONES');

    // METRICS sheet
    const metricsData = [
      ['project', 'spi', 'cpi', 'sev1Defects', 'sev2Defects', 'issues', 'riskScore', 'milestoneCompletion'],
      ['FarEye B2B Transportation', 0.95, 0.98, 0, 3, 30, 0.6, 0.40],
      ['Warehouse Automation Ph2', 1.05, 1.08, 0, 0, 2, 0.1, 0.75],
      ['Digital Transformation', 0.85, 0.88, 0, 5, 45, 0.8, 0.25],
    ];
    const metricsSheet = XLSX.utils.aoa_to_sheet(metricsData);
    XLSX.utils.book_append_sheet(wb, metricsSheet, 'METRICS');

    // LOOKUPS sheet
    const lookupsData = [
      ['key', 'value'],
      ['statusColor', 'green'],
      ['statusColor', 'amber'],
      ['statusColor', 'red'],
      ['trend', 'up'],
      ['trend', 'down'],
      ['trend', 'stable'],
    ];
    const lookupsSheet = XLSX.utils.aoa_to_sheet(lookupsData);
    XLSX.utils.book_append_sheet(wb, lookupsSheet, 'LOOKUPS');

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

  // New parsing methods for actual Excel format
  private static parseHeadersSheet(sheet: XLSX.WorkSheet): any {
    if (!sheet) return {};

    const data = XLSX.utils.sheet_to_json<any>(sheet, { header: 1 });
    const headers: any = {};

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      if (row && row.length >= 2) {
        const key = row[0];
        const value = row[1];
        if (key && value) {
          headers[key] = value;
        }
      }
    }

    return headers;
  }

  private static parseStatusSheet(sheet: XLSX.WorkSheet): IProjectData[] {
    if (!sheet) return [];

    const data = XLSX.utils.sheet_to_json<any>(sheet);
    const projects: IProjectData[] = [];

    data.forEach((row: any) => {
      if (row.project) {
        projects.push({
          name: row.project,
          status: this.normalizeStatus(row.statusColor || row.status || 'Amber'),
          manager: row.manager || 'TBD',
          nextMilestone: row.nextMilestone || 'TBD',
          trend: this.normalizeTrend(row.trend),
        });
      }
    });

    return projects;
  }

  private static parseHighlightsSheetV2(sheet: XLSX.WorkSheet): any[] {
    if (!sheet) return [];

    const data = XLSX.utils.sheet_to_json<any>(sheet);
    return data.map((row: any) => ({
      project: row.project || 'General',
      description: row.description || '',
      order: row.order || 0,
    }));
  }

  private static parseLowlightsSheetV2(sheet: XLSX.WorkSheet): any[] {
    if (!sheet) return [];

    const data = XLSX.utils.sheet_to_json<any>(sheet);
    return data.map((row: any) => ({
      project: row.project || 'General',
      description: row.description || '',
      order: row.order || 0,
    }));
  }

  private static parseMilestonesSheetV2(sheet: XLSX.WorkSheet): IMilestoneData[] {
    if (!sheet) return [];

    const data = XLSX.utils.sheet_to_json<any>(sheet);
    const milestones: IMilestoneData[] = [];

    data.forEach((row: any) => {
      if (row.project && row.milestone) {
        milestones.push({
          project: row.project,
          milestone: row.milestone,
          owner: row.owner || 'TBD',
          dueDate: row.dueDate || '',
          status: this.normalizeMilestoneStatus(row.statusBadge || row.status),
          workstreamUpdate: row.workstreamUpdate || '',
        });
      }
    });

    return milestones;
  }

  private static parseMetricsSheet(sheet: XLSX.WorkSheet): any {
    if (!sheet) return null;

    const data = XLSX.utils.sheet_to_json<any>(sheet);
    const metrics: any = {};

    data.forEach((row: any) => {
      if (row.project) {
        metrics[row.project] = {
          spi: row.spi || 1.0,
          cpi: row.cpi || 1.0,
          sev1Defects: row.sev1Defects || 0,
          sev2Defects: row.sev2Defects || 0,
          issues: row.issues || 0,
          riskScore: row.riskScore || 0,
          milestoneCompletion: row.milestoneCompletion || 0,
        };
      }
    });

    return metrics;
  }

  private static normalizeStatus(status: string): string {
    const normalized = status.toLowerCase().trim();
    if (normalized.includes('green')) return 'Green';
    if (normalized.includes('amber') || normalized.includes('yellow')) return 'Amber';
    if (normalized.includes('red')) return 'Red';
    return 'Amber';
  }

  private static normalizeTrend(trend: string): string {
    if (!trend) return '→';
    const normalized = trend.toLowerCase().trim();
    if (normalized === 'up' || normalized === '↑') return '↑';
    if (normalized === 'down' || normalized === '↓') return '↓';
    return '→';
  }

  private static normalizeMilestoneStatus(status: string): string {
    if (!status) return 'Pending';
    const normalized = status.toLowerCase().trim();
    if (normalized.includes('complete')) return 'Completed';
    if (normalized.includes('progress')) return 'In Progress';
    if (normalized.includes('track')) return 'On Track';
    if (normalized.includes('risk')) return 'At Risk';
    if (normalized.includes('delay')) return 'Delayed';
    return status;
  }

  private static convertToPortfolioDataV2(excelData: any): IPortfolioData {
    const currentDate = new Date().toISOString();
    const headers = excelData.headers || {};

    // Convert projects to status
    const projectStatuses: IProjectStatus[] = excelData.projects.map((project: IProjectData, index: number) => ({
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
    const highlights: IHighlight[] = excelData.highlights.map((item: any, index: number) => ({
      id: `highlight-${index}`,
      version_id: 'import',
      project_name: item.project || 'General',
      description: item.description || '',
      created_at: currentDate,
      updated_at: currentDate,
    }));

    // Convert lowlights
    const lowlights: ILowlight[] = excelData.lowlights.map((item: any, index: number) => ({
      id: `lowlight-${index}`,
      version_id: 'import',
      project_name: item.project || 'General',
      description: item.description || '',
      created_at: currentDate,
      updated_at: currentDate,
    }));

    // Convert milestones
    const milestones: IMilestone[] = excelData.milestones.map((milestone: IMilestoneData, index: number) => ({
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

    // Extract period information from headers
    const periodStart = headers.currentPeriodStart ?
      new Date(headers.currentPeriodStart + ', ' + new Date().getFullYear()).toISOString() :
      currentDate;
    const periodEnd = headers.currentPeriodEnd ?
      new Date(headers.currentPeriodEnd).toISOString() :
      currentDate;

    return {
      version: {
        id: 'import',
        week_number: new Date().getWeek(),
        year: new Date().getFullYear(),
        period_start: periodStart,
        period_end: periodEnd,
        created_at: currentDate,
        updated_at: currentDate,
        created_by: 'Excel Import',
        notes: headers.portfolio ? `Portfolio: ${headers.portfolio}` : 'Imported from Excel',
      },
      projectStatuses,
      highlights,
      lowlights,
      milestones,
    };
  }

  // Keep original method for backward compatibility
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