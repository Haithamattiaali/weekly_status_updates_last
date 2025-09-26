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
      {/* Excel controls (hidden by default) */}
      <div className={`${styles.excelControls} ${showExcelControls ? styles.visible : ''}`}>
        <button className={styles.excelBtn} onClick={onTemplateDownload}>
          📥 Excel Template
        </button>
        <button className={styles.excelBtn} onClick={onExcelDownload}>
          📤 Export Data
        </button>
        <label className={styles.excelBtn}>
          📤 Upload Excel
          <input
            type="file"
            className={styles.excelUploadInput}
            accept=".xlsx,.xlsm"
            onChange={handleFileUpload}
          />
        </label>
      </div>

      <div className={styles.headerTop}>
        <h1>Weekly Project Portfolio Status Report</h1>
        <div className={styles.headerSubtitle}>
          {version?.portfolio_name || 'Enterprise Projects Portfolio'} - PMO Governance
        </div>
      </div>

      <PeriodDisplay
        periodStart={version?.period_start}
        periodEnd={version?.period_end}
        weekNumber={version?.week_number}
        isHistorical={navigationState.isHistorical}
      />

      <ReportMetadata
        reportDate={version?.report_date}
        updateNumber={version?.update_number}
        isLatest={!navigationState.isHistorical}
      />
    </div>
  );
};