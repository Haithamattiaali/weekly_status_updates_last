/**
 * Highlights & Lowlights Module Contracts
 */

import { IHighlight, ILowlight } from '../../core/contracts/IPortfolioData';

export interface IHighlightsLowlightsProps {
  highlights: IHighlight[];
  lowlights: ILowlight[];
  isLoading?: boolean;
}

export interface IHighlightItemProps {
  item: IHighlight | ILowlight;
  type: 'highlight' | 'lowlight';
}