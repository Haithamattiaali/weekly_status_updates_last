/**
 * Period Display Component
 * Shows the report period dates in ISO format
 */

import React from 'react';
import { formatDateRange } from '../../utils/dateHelpers';
import styles from './styles.module.css';

interface PeriodDisplayProps {
  periodStart?: string | Date;
  periodEnd?: string | Date;
  isHistorical?: boolean;
}

export const PeriodDisplay: React.FC<PeriodDisplayProps> = ({
  periodStart,
  periodEnd,
  isHistorical,
}) => {
  const formatDateRangeDisplay = () => {
    return formatDateRange(periodStart, periodEnd);
  };


  return (
    <div className={styles.periodDisplay}>
      <div className={styles.periodMain}>
        <div className={styles.periodIcon}>
          <svg viewBox="0 0 24 24">
            <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z" />
          </svg>
        </div>
        <div className={styles.periodText}>
          <div className={styles.periodLabel}>
            {isHistorical ? 'Historical Period' : 'Currently Viewing'}
          </div>
          <div className={styles.periodDates}>{formatDateRangeDisplay()}</div>
        </div>
      </div>
    </div>
  );
};