/**
 * Core Portfolio Data Contracts
 * Central interfaces for all portfolio data structures
 */

export interface IPortfolioVersion {
  id: string;
  created_at: string;
  week_number: number;
  year: number;
  period_start: string;
  period_end: string;
  report_date?: string;
  update_number?: number;
  portfolio_name?: string;
  notes?: string;
  created_by?: string;
  updated_at?: string;
}

export interface IProjectStatus {
  id: string;
  version_id: string;
  project_name: string;
  status: string;
  trend?: string;
  project_manager?: string;
  next_milestone?: string;
  created_at: string;
  updated_at?: string;
}

export interface IHighlight {
  id: string;
  version_id: string;
  project_name?: string;
  description: string;
  category?: string;
  created_at: string;
  updated_at?: string;
}

export interface ILowlight {
  id: string;
  version_id: string;
  project_name?: string;
  description: string;
  severity?: string;
  created_at: string;
  updated_at?: string;
}

export interface IMilestone {
  id: string;
  version_id: string;
  project_name: string;
  milestone_name: string;
  owner?: string;
  due_date?: string;
  status?: string;
  workstream_update?: string;
  dependencies?: string;
  created_at: string;
  updated_at?: string;
}

export interface IPortfolioData {
  version: IPortfolioVersion;
  projectStatuses: IProjectStatus[];
  highlights: IHighlight[];
  lowlights: ILowlight[];
  milestones: IMilestone[];
}

export interface INavigationState {
  currentVersionId: string;
  currentWeek: number;
  isHistorical: boolean;
  availableVersions: IPortfolioVersion[];
  hasPrevious: boolean;
  hasNext: boolean;
}

export interface IExcelTemplateStructure {
  projects: {
    'Project Name': string;
    'Status': string;
    'Trend': string;
    'Project Manager': string;
    'Next Milestone': string;
  }[];
  highlights: {
    'Project': string;
    'Description': string;
    'Category': string;
  }[];
  lowlights: {
    'Project': string;
    'Description': string;
    'Severity': string;
  }[];
  milestones: {
    'Project': string;
    'Milestone': string;
    'Owner': string;
    'Due Date': string;
    'Status': string;
    'Workstream Update': string;
  }[];
  metadata: {
    'Report Period Start': string;
    'Report Period End': string;
    'Week Number': number;
    'Report Date': string;
    'Update Number': number;
  };
}