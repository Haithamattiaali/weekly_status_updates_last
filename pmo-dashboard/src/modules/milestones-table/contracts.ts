/**
 * Milestones Table Module Contracts
 */

import { IMilestone } from '../../core/contracts/IPortfolioData';

export interface IMilestonesTableProps {
  milestones: IMilestone[];
  isLoading?: boolean;
}

export interface IMilestoneRowProps {
  milestone: IMilestone;
  isFirstInProject?: boolean;
  projectRowCount?: number;
}

export type MilestoneStatus = 'completed' | 'in-progress' | 'pending' | 'blocked';

export interface IStatusBadgeProps {
  status: MilestoneStatus;
  text: string;
}