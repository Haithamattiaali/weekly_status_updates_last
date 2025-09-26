/**
 * Period Display Component
 * Shows the report period dates and week information
 */

import React from 'react';
import { format } from 'date-fns';
import styles from './styles.module.css';

interface PeriodDisplayProps {
  periodStart?: string | Date;
  periodEnd?: string | Date;
  weekNumber?: number;
  isHistorical?: boolean;
}

export const PeriodDisplay: React.FC<PeriodDisplayProps> = ({
  periodStart,
  periodEnd,
  weekNumber,
  isHistorical,
}) => {
  const formatDateRange = () => {
    if (!periodStart || !periodEnd) {
      return 'Loading...';
    }

    const startDate = typeof periodStart === 'string' ? new Date(periodStart) : periodStart;
    const endDate = typeof periodEnd === 'string' ? new Date(periodEnd) : periodEnd;

    const startMonth = format(startDate, 'MMMM');
    const endMonth = format(endDate, 'MMMM');
    const startDay = format(startDate, 'd');
    const endDay = format(endDate, 'd');
    const year = format(endDate, 'yyyy');

    if (startMonth === endMonth) {
      return `${startMonth} ${startDay} - ${endDay}, ${year}`;
    } else {
      return `${startMonth} ${startDay} - ${endMonth} ${endDay}, ${year}`;
    }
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
          <div className={styles.periodDates}>{formatDateRange()}</div>
          <div className={styles.periodWeek}>
            Week {weekNumber || 0} of {periodEnd ? format(typeof periodEnd === 'string' ? new Date(periodEnd) : periodEnd, 'yyyy') : new Date().getFullYear()}
          </div>
        </div>
      </div>
    </div>
  );
};