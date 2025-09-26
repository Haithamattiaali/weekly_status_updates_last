/**
 * Main Application Component
 * PMO Dashboard with modular architecture
 */

import React, { useEffect, useState } from 'react';
import './App.css';

// Import modules
import { PMOHeader } from './modules/pmo-header';
import { DashboardHeader } from './modules/dashboard-header';
import { StatusTable } from './modules/status-table';
import { HighlightsLowlights } from './modules/highlights-lowlights';
import { MilestonesTable } from './modules/milestones-table';
import { Navigation } from './modules/navigation';
import { ExcelHandler } from './modules/excel-handler';

// Import orchestrator and store
import { dashboardOrchestrator } from './core/orchestrators/DashboardOrchestrator';
import { portfolioStore, IPortfolioStore } from './core/state/PortfolioStore';
import { navigationService } from './services/navigation.service';

function App() {
  const [state, setState] = useState<IPortfolioStore>(portfolioStore.getState());
  const [isInitialized, setIsInitialized] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);

  useEffect(() => {
    // Subscribe to store updates
    const unsubscribe = portfolioStore.subscribe(setState);

    // Initialize dashboard
    const initDashboard = async () => {
      try {
        await dashboardOrchestrator.initializeDashboard();
        setIsInitialized(true);
      } catch (error) {
        console.error('Failed to initialize dashboard:', error);
      }
    };

    initDashboard();

    // Cleanup
    return () => {
      unsubscribe();
    };
  }, []);

  const handleExcelUpload = async (file: File) => {
    try {
      await dashboardOrchestrator.handleFileUpload(file);
    } catch (error) {
      console.error('Failed to upload file:', error);
    }
  };

  const handleExcelDownload = async () => {
    try {
      const blob = await dashboardOrchestrator.exportToExcel();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `portfolio_report_week_${state.currentData?.version.week_number}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export to Excel:', error);
    }
  };

  const handleTemplateDownload = async () => {
    try {
      const blob = await dashboardOrchestrator.generateTemplate();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'pmo_portfolio_template.xlsx';
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to generate template:', error);
    }
  };

  // Navigation handlers
  const handleNavigatePrevious = async () => {
    setIsNavigating(true);
    try {
      const data = await navigationService.navigateToPrevious();
      portfolioStore.setPortfolioData(data);
    } catch (error) {
      console.error('Navigation error:', error);
    } finally {
      setIsNavigating(false);
    }
  };

  const handleNavigateNext = async () => {
    setIsNavigating(true);
    try {
      const data = await navigationService.navigateToNext();
      portfolioStore.setPortfolioData(data);
    } catch (error) {
      console.error('Navigation error:', error);
    } finally {
      setIsNavigating(false);
    }
  };

  const handleNavigateLatest = async () => {
    setIsNavigating(true);
    try {
      const data = await navigationService.navigateToLatest();
      portfolioStore.setPortfolioData(data);
    } catch (error) {
      console.error('Navigation error:', error);
    } finally {
      setIsNavigating(false);
    }
  };

  const handleDataImport = (data: any) => {
    portfolioStore.setPortfolioData(data);
  };

  // Show loading overlay while initializing
  if (!isInitialized && state.isLoading) {
    return (
      <div className="loading-overlay">
        <div className="loading-content">
          <div className="loading-spinner"></div>
          <div className="loading-text">Loading PMO Dashboard...</div>
        </div>
      </div>
    );
  }

  // Get navigation state
  const currentWeek = state.currentData?.version.week_number || 1;
  const currentPeriod = state.currentData ?
    `${new Date(state.currentData.version.period_start).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} - ${new Date(state.currentData.version.period_end).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}` :
    'Loading...';

  const canNavigatePrevious = state.navigationState.availableVersions.findIndex(v => v.id === state.navigationState.currentVersionId) < state.navigationState.availableVersions.length - 1;
  const canNavigateNext = state.navigationState.availableVersions.findIndex(v => v.id === state.navigationState.currentVersionId) > 0;
  const isLatest = state.navigationState.availableVersions[0]?.id === state.navigationState.currentVersionId;

  return (
    <>
      {/* Navigation Panel */}
      <Navigation
        currentWeek={currentWeek}
        currentPeriod={currentPeriod}
        onNavigatePrevious={handleNavigatePrevious}
        onNavigateNext={handleNavigateNext}
        onNavigateLatest={handleNavigateLatest}
        canNavigatePrevious={canNavigatePrevious}
        canNavigateNext={canNavigateNext}
        isLatest={isLatest}
        isLoading={isNavigating}
      />

      <div className="container">
        <PMOHeader />

        {/* Excel Handler positioned in header */}
        <div style={{ position: 'relative' }}>
          <ExcelHandler
            onDataImport={handleDataImport}
            currentData={state.currentData!}
            isVisible={false}
          />

          <DashboardHeader
            onExcelUpload={handleExcelUpload}
            onExcelDownload={handleExcelDownload}
            onTemplateDownload={handleTemplateDownload}
          />
        </div>

        <div className="content">
          <section className="section">
            <h2 className="section-title">Portfolio Projects Status</h2>
            <StatusTable />
          </section>

          <section className="section">
            <h2 className="section-title">Consolidated Highlights & Lowlights (All Projects)</h2>
            <HighlightsLowlights
              highlights={state.currentData?.highlights || []}
              lowlights={state.currentData?.lowlights || []}
              isLoading={state.isLoading}
            />
          </section>

          <section className="section">
            <h2 className="section-title">Key Milestones by Project</h2>
            <MilestonesTable
              milestones={state.currentData?.milestones || []}
              isLoading={state.isLoading}
            />
          </section>
        </div>

        <div className="footer">
          <p>
            <span className="brand-mark">PROCEED®</span>
            Portfolio Management Office | Weekly Status Update | {currentPeriod}
          </p>
          <p style={{ marginTop: '10px', fontSize: '11px', opacity: 0.8 }}>
            Version 1.0.0 | Generated with precision and governance excellence
          </p>
        </div>
      </div>
    </>
  );
}

export default App;
