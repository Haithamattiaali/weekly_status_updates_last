/**
 * Navigation Module Contracts
 */

export interface INavigationProps {
  currentWeek: number;
  currentPeriod: string;
  onNavigatePrevious: () => void;
  onNavigateNext: () => void;
  onNavigateLatest: () => void;
  canNavigatePrevious: boolean;
  canNavigateNext: boolean;
  isLatest: boolean;
  isLoading?: boolean;
}

export interface INavigationState {
  isExpanded: boolean;
  transitionDirection: 'left' | 'right' | null;
}