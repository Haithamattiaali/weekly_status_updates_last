/**
 * Offline Storage Service
 * Provides localStorage-based persistence for portfolio data
 * Acts as a fallback when Supabase is not configured
 */

import { IPortfolioData, IPortfolioVersion, IProjectStatus, IHighlight, ILowlight, IMilestone } from '../core/contracts/IPortfolioData';

export class OfflineStorageService {
  private readonly STORAGE_KEYS = {
    PORTFOLIO_VERSIONS: 'pmo_portfolio_versions',
    PROJECT_STATUSES: 'pmo_project_statuses',
    HIGHLIGHTS: 'pmo_highlights',
    LOWLIGHTS: 'pmo_lowlights',
    MILESTONES: 'pmo_milestones',
    CURRENT_VERSION_ID: 'pmo_current_version_id',
  };

  /**
   * Initialize storage with default data if empty
   */
  initialize(): void {
    if (!this.hasData()) {
      this.setDefaultData();
    }
  }

  /**
   * Check if storage has any data
   */
  private hasData(): boolean {
    return localStorage.getItem(this.STORAGE_KEYS.PORTFOLIO_VERSIONS) !== null;
  }

  /**
   * Set default data structure
   */
  private setDefaultData(): void {
    const defaultVersion: IPortfolioVersion = {
      id: this.generateId(),
      portfolio_name: 'Enterprise Projects',
      period_start: new Date().toISOString().split('T')[0],
      period_end: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      update_number: 1,
      created_at: new Date().toISOString(),
      created_by: 'System',
    };

    this.saveVersions([defaultVersion]);
    this.saveCurrentVersionId(defaultVersion.id);
    this.saveProjectStatuses([]);
    this.saveHighlights([]);
    this.saveLowlights([]);
    this.saveMilestones([]);
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get all portfolio versions
   */
  getVersions(): IPortfolioVersion[] {
    const data = localStorage.getItem(this.STORAGE_KEYS.PORTFOLIO_VERSIONS);
    return data ? JSON.parse(data) : [];
  }

  /**
   * Save portfolio versions
   */
  saveVersions(versions: IPortfolioVersion[]): void {
    localStorage.setItem(this.STORAGE_KEYS.PORTFOLIO_VERSIONS, JSON.stringify(versions));
  }

  /**
   * Get current version ID
   */
  getCurrentVersionId(): string | null {
    return localStorage.getItem(this.STORAGE_KEYS.CURRENT_VERSION_ID);
  }

  /**
   * Save current version ID
   */
  saveCurrentVersionId(id: string): void {
    localStorage.setItem(this.STORAGE_KEYS.CURRENT_VERSION_ID, id);
  }

  /**
   * Get project statuses
   */
  getProjectStatuses(versionId?: string): IProjectStatus[] {
    const data = localStorage.getItem(this.STORAGE_KEYS.PROJECT_STATUSES);
    const statuses = data ? JSON.parse(data) : [];

    if (versionId) {
      return statuses.filter((s: IProjectStatus) => s.version_id === versionId);
    }

    return statuses;
  }

  /**
   * Save project statuses
   */
  saveProjectStatuses(statuses: IProjectStatus[]): void {
    localStorage.setItem(this.STORAGE_KEYS.PROJECT_STATUSES, JSON.stringify(statuses));
  }

  /**
   * Get highlights
   */
  getHighlights(versionId?: string): IHighlight[] {
    const data = localStorage.getItem(this.STORAGE_KEYS.HIGHLIGHTS);
    const highlights = data ? JSON.parse(data) : [];

    if (versionId) {
      return highlights.filter((h: IHighlight) => h.version_id === versionId);
    }

    return highlights;
  }

  /**
   * Save highlights
   */
  saveHighlights(highlights: IHighlight[]): void {
    localStorage.setItem(this.STORAGE_KEYS.HIGHLIGHTS, JSON.stringify(highlights));
  }

  /**
   * Get lowlights
   */
  getLowlights(versionId?: string): ILowlight[] {
    const data = localStorage.getItem(this.STORAGE_KEYS.LOWLIGHTS);
    const lowlights = data ? JSON.parse(data) : [];

    if (versionId) {
      return lowlights.filter((l: ILowlight) => l.version_id === versionId);
    }

    return lowlights;
  }

  /**
   * Save lowlights
   */
  saveLowlights(lowlights: ILowlight[]): void {
    localStorage.setItem(this.STORAGE_KEYS.LOWLIGHTS, JSON.stringify(lowlights));
  }

  /**
   * Get milestones
   */
  getMilestones(versionId?: string): IMilestone[] {
    const data = localStorage.getItem(this.STORAGE_KEYS.MILESTONES);
    const milestones = data ? JSON.parse(data) : [];

    if (versionId) {
      return milestones.filter((m: IMilestone) => m.version_id === versionId);
    }

    return milestones;
  }

  /**
   * Save milestones
   */
  saveMilestones(milestones: IMilestone[]): void {
    localStorage.setItem(this.STORAGE_KEYS.MILESTONES, JSON.stringify(milestones));
  }

  /**
   * Get current portfolio data
   */
  getCurrentPortfolio(): IPortfolioData | null {
    const currentVersionId = this.getCurrentVersionId();
    if (!currentVersionId) return null;

    const versions = this.getVersions();
    const currentVersion = versions.find(v => v.id === currentVersionId);

    if (!currentVersion) return null;

    return {
      version: currentVersion,
      projectStatuses: this.getProjectStatuses(currentVersionId),
      highlights: this.getHighlights(currentVersionId),
      lowlights: this.getLowlights(currentVersionId),
      milestones: this.getMilestones(currentVersionId),
    };
  }

  /**
   * Save complete portfolio data
   */
  savePortfolioData(data: IPortfolioData): void {
    // Update or add version
    const versions = this.getVersions();
    const existingIndex = versions.findIndex(v => v.id === data.version.id);

    if (existingIndex >= 0) {
      versions[existingIndex] = data.version;
    } else {
      versions.push(data.version);
    }

    this.saveVersions(versions);
    this.saveCurrentVersionId(data.version.id);

    // Save related data (merge with existing data from other versions)
    const allStatuses = this.getProjectStatuses().filter(s => s.version_id !== data.version.id);
    const allHighlights = this.getHighlights().filter(h => h.version_id !== data.version.id);
    const allLowlights = this.getLowlights().filter(l => l.version_id !== data.version.id);
    const allMilestones = this.getMilestones().filter(m => m.version_id !== data.version.id);

    this.saveProjectStatuses([...allStatuses, ...data.projectStatuses]);
    this.saveHighlights([...allHighlights, ...data.highlights]);
    this.saveLowlights([...allLowlights, ...data.lowlights]);
    this.saveMilestones([...allMilestones, ...data.milestones]);
  }

  /**
   * Create new version
   */
  createNewVersion(baseData?: Partial<IPortfolioVersion>): IPortfolioVersion {
    const newVersion: IPortfolioVersion = {
      id: this.generateId(),
      portfolio_name: baseData?.portfolio_name || 'Enterprise Projects',
      period_start: baseData?.period_start || new Date().toISOString().split('T')[0],
      period_end: baseData?.period_end || new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      update_number: baseData?.update_number || 1,
      created_at: new Date().toISOString(),
      created_by: baseData?.created_by || 'User',
    };

    const versions = this.getVersions();
    versions.push(newVersion);
    this.saveVersions(versions);
    this.saveCurrentVersionId(newVersion.id);

    return newVersion;
  }

  /**
   * Clear all storage
   */
  clearAll(): void {
    Object.values(this.STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  }

  /**
   * Export all data
   */
  exportData(): string {
    const data = {
      versions: this.getVersions(),
      currentVersionId: this.getCurrentVersionId(),
      projectStatuses: this.getProjectStatuses(),
      highlights: this.getHighlights(),
      lowlights: this.getLowlights(),
      milestones: this.getMilestones(),
    };
    return JSON.stringify(data, null, 2);
  }

  /**
   * Import data
   */
  importData(jsonData: string): void {
    try {
      const data = JSON.parse(jsonData);

      if (data.versions) this.saveVersions(data.versions);
      if (data.currentVersionId) this.saveCurrentVersionId(data.currentVersionId);
      if (data.projectStatuses) this.saveProjectStatuses(data.projectStatuses);
      if (data.highlights) this.saveHighlights(data.highlights);
      if (data.lowlights) this.saveLowlights(data.lowlights);
      if (data.milestones) this.saveMilestones(data.milestones);
    } catch (error) {
      throw new Error(`Failed to import data: ${error}`);
    }
  }

}

// Export singleton instance
export const offlineStorage = new OfflineStorageService();
