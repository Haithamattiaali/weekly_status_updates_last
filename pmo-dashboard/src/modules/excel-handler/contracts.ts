/**
 * Excel Handler Module Contracts
 */

import { IPortfolioData } from '../../core/contracts/IPortfolioData';

export interface IExcelHandlerProps {
  onDataImport: (data: IPortfolioData) => void;
  currentData: IPortfolioData;
  isVisible?: boolean;
}

export interface IExcelData {
  projects: IProjectData[];
  highlights: string[];
  lowlights: string[];
  milestones: IMilestoneData[];
}

export interface IProjectData {
  name: string;
  status: string;
  manager: string;
  nextMilestone: string;
  trend?: string;
}

export interface IMilestoneData {
  project: string;
  milestone: string;
  owner: string;
  dueDate: string;
  status: string;
  workstreamUpdate: string;
}