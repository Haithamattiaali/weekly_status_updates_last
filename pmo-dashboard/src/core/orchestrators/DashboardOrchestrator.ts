/**
 * Dashboard Orchestrator
 * Central coordination for dashboard operations
 */

import { portfolioStore } from '../state/PortfolioStore';
import { PortfolioService } from '../../services/portfolio.service';
import { NavigationService } from '../../services/navigation.service';
import { IPortfolioData } from '../contracts/IPortfolioData';

export class DashboardOrchestrator {
  private portfolioService: PortfolioService;
  private navigationService: NavigationService;

  constructor() {
    this.portfolioService = new PortfolioService();
    this.navigationService = new NavigationService();
  }

  /**
   * Initialize dashboard with latest data
   */
  async initializeDashboard(): Promise<void> {
    try {
      portfolioStore.setLoading(true);

      // Load current version
      const currentVersion = await this.portfolioService.getCurrentVersion();
      if (!currentVersion) {
        throw new Error('No portfolio versions available');
      }

      // Load version history for navigation
      const versionHistory = await this.portfolioService.getVersionHistory(10);

      // Update navigation state
      portfolioStore.setNavigationState({
        currentVersionId: currentVersion.version.id,
        currentWeek: currentVersion.version.week_number,
        isHistorical: false,
        availableVersions: versionHistory,
        hasPrevious: versionHistory.length > 1,
        hasNext: false,
      });

      // Set portfolio data
      portfolioStore.setPortfolioData(currentVersion);
      portfolioStore.setLoading(false);
    } catch (error) {
      console.error('Failed to initialize dashboard:', error);
      portfolioStore.setError(error instanceof Error ? error.message : 'Failed to load dashboard');
    }
  }

  /**
   * Refresh current dashboard data
   */
  async refreshDashboard(): Promise<void> {
    const state = portfolioStore.getState();
    if (!state.navigationState.currentVersionId) {
      await this.initializeDashboard();
      return;
    }

    try {
      portfolioStore.setLoading(true);
      const versionData = await this.navigationService.loadVersion(
        state.navigationState.currentVersionId
      );
      portfolioStore.setPortfolioData(versionData);
      portfolioStore.setLoading(false);
    } catch (error) {
      console.error('Failed to refresh dashboard:', error);
      portfolioStore.setError(error instanceof Error ? error.message : 'Failed to refresh');
    }
  }

  /**
   * Navigate to a specific week
   */
  async navigateToWeek(weekNumber: number): Promise<void> {
    try {
      portfolioStore.setLoading(true);

      // Find version for the specified week
      const versions = portfolioStore.getState().navigationState.availableVersions;
      const targetVersion = versions.find(v => v.week_number === weekNumber);

      if (!targetVersion) {
        throw new Error(`No data available for week ${weekNumber}`);
      }

      // Load version data
      const versionData = await this.navigationService.loadVersion(targetVersion.id);

      // Update state
      const currentVersionIndex = versions.findIndex(v => v.id === targetVersion.id);
      portfolioStore.setNavigationState({
        currentVersionId: targetVersion.id,
        currentWeek: targetVersion.week_number,
        isHistorical: currentVersionIndex > 0,
        hasPrevious: currentVersionIndex < versions.length - 1,
        hasNext: currentVersionIndex > 0,
      });

      portfolioStore.setPortfolioData(versionData);
      portfolioStore.setLoading(false);
    } catch (error) {
      console.error('Failed to navigate to week:', error);
      portfolioStore.setError(error instanceof Error ? error.message : 'Navigation failed');
    }
  }

  /**
   * Handle file upload
   */
  async handleFileUpload(file: File): Promise<void> {
    try {
      portfolioStore.setLoading(true);

      // Process file through service
      const newVersion = await this.portfolioService.createVersionFromExcel(file);

      // Refresh dashboard with new data
      await this.initializeDashboard();

      portfolioStore.setLoading(false);
    } catch (error) {
      console.error('Failed to upload file:', error);
      portfolioStore.setError(error instanceof Error ? error.message : 'Upload failed');
    }
  }

  /**
   * Export current data to Excel
   */
  async exportToExcel(): Promise<Blob> {
    const state = portfolioStore.getState();
    if (!state.currentData) {
      throw new Error('No data to export');
    }

    return this.portfolioService.exportToExcel(state.currentData);
  }

  /**
   * Generate Excel template
   */
  async generateTemplate(): Promise<Blob> {
    return this.portfolioService.generateTemplate();
  }

  /**
   * Clean up resources
   */
  dispose(): void {
    portfolioStore.clearData();
  }
}

// Export singleton instance
export const dashboardOrchestrator = new DashboardOrchestrator();