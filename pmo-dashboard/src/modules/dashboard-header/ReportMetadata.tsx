/**
 * Report Metadata Component
 * Shows report generation date, update number, and status
 */

import React from 'react';
import { format } from 'date-fns';
import styles from './styles.module.css';

interface ReportMetadataProps {
  reportDate?: string | Date;
  updateNumber?: number;
  isLatest?: boolean;
}

export const ReportMetadata: React.FC<ReportMetadataProps> = ({
  reportDate,
  updateNumber,
  isLatest,
}) => {
  return (
    <div className={styles.periodMeta}>
      <div className={styles.metaItem}>
        <span className={styles.metaLabel}>Report Generated:</span>
        <span className={styles.metaValue}>
          {reportDate ? format(typeof reportDate === 'string' ? new Date(reportDate) : reportDate, 'MMMM d, yyyy') : 'Loading...'}
        </span>
      </div>
      <div className={styles.metaItem}>
        <span className={styles.metaLabel}>Update Number:</span>
        <span className={styles.metaValue}>
          Update #{updateNumber || 1} of 5
        </span>
      </div>
      <div className={styles.metaItem}>
        <span className={styles.metaLabel}>Status:</span>
        <span className={styles.metaValue}>
          {isLatest ? 'Latest Update' : 'Historical Version'}
        </span>
      </div>
    </div>
  );
};