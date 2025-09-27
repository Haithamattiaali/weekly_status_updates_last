/**
 * Navigation Module Contracts
 */

import { IPortfolioVersion } from '../../core/contracts/IPortfolioData';

export interface INavigationProps {
  currentPeriod: string;
  onNavigatePrevious: () => void;
  onNavigateNext: () => void;
  onNavigateLatest: () => void;
  onSelectVersion: (id: string) => void;
  canNavigatePrevious: boolean;
  canNavigateNext: boolean;
  isLatest: boolean;
  isLoading?: boolean;
  versions: IPortfolioVersion[];
}

export interface INavigationState {
  isExpanded: boolean;
  transitionDirection: 'left' | 'right' | null;
}
