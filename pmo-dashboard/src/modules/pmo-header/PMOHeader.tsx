/**
 * PMO Header Component
 * Main branding header with official badges
 */

import React from 'react';
import styles from './styles.module.css';
import { PMOBadge } from './PMOBadge';

export const PMOHeader: React.FC = () => {
  return (
    <div
      className={styles.pmoHeader}
      style={{
        backgroundColor: '#9e1f63',
        backgroundImage: 'linear-gradient(135deg, #9e1f63 0%, #721548 100%)',
      }}
    >
      <div className={styles.pmoContent}>
        <div className={styles.pmoBrand}>
          <div className={styles.pmoLogo}>
            <span>PMO</span>
          </div>
          <div className={styles.pmoTitles}>
            <div className={styles.pmoMainTitle}>PROCEED Project Management Office</div>
            <div className={styles.pmoSubTitle}>Enterprise Project Report</div>
          </div>
        </div>
        <div className={styles.pmoMeta}>
          <PMOBadge
            icon={
              <svg className={styles.pmoBadgeIcon} viewBox="0 0 24 24">
                <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" />
              </svg>
            }
            text="Official PMO Report"
          />
          <PMOBadge
            icon={
              <svg className={styles.pmoBadgeIcon} viewBox="0 0 24 24">
                <path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm2 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
              </svg>
            }
            text="Portfolio Reporting"
          />
        </div>
      </div>
    </div>
  );
};
