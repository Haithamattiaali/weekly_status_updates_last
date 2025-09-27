/**
 * Dashboard Header Component
 * Main dashboard header with period display and metadata
 */

import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import styles from './styles.module.css';
import { PeriodDisplay } from './PeriodDisplay';
import { ReportMetadata } from './ReportMetadata';
import { portfolioStore, IPortfolioStore } from '../../core/state/PortfolioStore';
import { offlineStorage } from '../../services/offline-storage.service';
import { dashboardOrchestrator } from '../../core/orchestrators/DashboardOrchestrator';

interface DashboardHeaderProps {
  onExcelUpload?: (file: File) => void;
  onExcelDownload?: () => void;
  onTemplateDownload?: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  onExcelUpload,
  onExcelDownload,
  onTemplateDownload,
}) => {
  const [state, setState] = useState<IPortfolioStore>(portfolioStore.getState());
  const [showExcelControls, setShowExcelControls] = useState(false);

  useEffect(() => {
    const unsubscribe = portfolioStore.subscribe(setState);

    // Keyboard shortcut for Excel controls (Ctrl+Shift+E)
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'E') {
        setShowExcelControls(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      unsubscribe();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && onExcelUpload) {
      onExcelUpload(file);
    }
    event.target.value = ''; // Reset input
  };

  const { currentData, navigationState } = state;
  const version = currentData?.version;

  return (
    <div className={styles.header}>
      {/* Excel controls (hidden by default, toggled with Ctrl+Shift+E) */}
      <div className={`${styles.excelControls} ${showExcelControls ? styles.visible : ''}`}>
        <label className={styles.excelBtn} title="Upload Excel (.xlsx)">
          📤 Upload Excel
          <input
            type="file"
            className={styles.excelUploadInput}
            accept=".xlsx,.xlsm"
            onChange={handleFileUpload}
          />
        </label>
        <button className={styles.excelBtn} onClick={onExcelDownload} title="Export current data as Excel">
          📤 Export Data
        </button>
        <button className={styles.excelBtn} onClick={onTemplateDownload} title="Download Excel Template">
          📥 Excel Template
        </button>
        <button
          className={styles.excelBtn}
          onClick={() => {
            if (window.confirm('Clear all local uploads and cached data? This cannot be undone.')) {
              try {
                offlineStorage.clearAll();
                // Reinitialize dashboard cleanly
                dashboardOrchestrator.initializeDashboard();
              } catch (e) {
                console.error('Failed to clear local data', e);
              }
            }
          }}
          title="Clear local cache/uploads"
        >
          🗑️ Clear Local Data
        </button>
        <button
          className={styles.excelBtn}
          onClick={async () => {
            try {
              await dashboardOrchestrator.initializeDashboard();
              console.log('Reindexed uploads from storage');
            } catch (e) {
              console.error('Failed to reindex uploads', e);
            }
          }}
          title="Rebuild navigation from storage"
        >
          ♻️ Reindex Uploads
        </button>
      </div>

      <div className={styles.headerTop}>
        <h1>Weekly Project Portfolio Status Report</h1>
        <div className={styles.headerSubtitle}>
          {(version?.portfolio_name || 'Enterprise Projects')} - PMO
        </div>
      </div>

      <PeriodDisplay
        periodStart={version?.period_start}
        periodEnd={version?.period_end}
        isHistorical={navigationState.isHistorical}
      />

      <ReportMetadata
        reportDate={version?.created_at}
        updateNumber={version?.update_number}
        isLatest={!navigationState.isHistorical}
      />

      {/* End Excel controls */}
    </div>
  );
};
