/**
 * Report Metadata Component
 * Shows report generation date in ISO format, update number, and status
 */

import React from 'react';
import { formatDate } from '../../utils/dateHelpers';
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
          {reportDate ? formatDate(reportDate) : 'Loading...'}
        </span>
      </div>
      <div className={styles.metaItem}>
        <span className={styles.metaLabel}>Update Number:</span>
        <span className={styles.metaValue}>
          {typeof updateNumber === 'number' && updateNumber > 0 ? `Update #${updateNumber}` : 'N/A'}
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
