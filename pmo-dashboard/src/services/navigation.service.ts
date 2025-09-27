/**
 * Navigation Service
 * Handles version navigation and history
 */

import { supabase, isSupabaseConfigured } from './supabase.client';
import { IPortfolioData, IPortfolioVersion } from '../core/contracts/IPortfolioData';
import { portfolioStore } from '../core/state/PortfolioStore';
import { mockPortfolioData } from './mock.data';
import { offlineStorage } from './offline-storage.service';

export class NavigationService {

  /**
   * Load specific version
   */
  async loadVersion(versionId: string): Promise<IPortfolioData> {
    // Use mock data if Supabase not configured
    if (!isSupabaseConfigured()) {
      // Load from offline storage for consistency with availableVersions
      const versions = offlineStorage.getVersions();
      const version = versions.find(v => v.id === versionId) || versions[versions.length - 1];
      if (!version) return mockPortfolioData;
      return {
        version,
        projectStatuses: offlineStorage.getProjectStatuses(version.id),
        highlights: offlineStorage.getHighlights(version.id),
        lowlights: offlineStorage.getLowlights(version.id),
        milestones: offlineStorage.getMilestones(version.id),
      };
    }

    try {
      // Get version
      const { data: version, error: versionError } = await supabase!
        .from('portfolio_versions')
        .select('*')
        .eq('id', versionId)
        .single();

      if (versionError || !version) {
        throw new Error('Version not found');
      }

      // Get related data
      const [statuses, highlights, lowlights, milestones] = await Promise.all([
        supabase!.from('project_status').select('*').eq('version_id', versionId),
        supabase!.from('highlights').select('*').eq('version_id', versionId),
        supabase!.from('lowlights').select('*').eq('version_id', versionId),
        supabase!.from('milestones').select('*').eq('version_id', versionId),
      ]);

      return {
        version,
        projectStatuses: statuses.data || [],
        highlights: highlights.data || [],
        lowlights: lowlights.data || [],
        milestones: milestones.data || [],
      };
    } catch (error) {
      console.error('Error loading version:', error);
      throw error;
    }
  }

  /**
   * Navigate to previous week
   */
  async navigateToPrevious(): Promise<IPortfolioData> {
    const state = portfolioStore.getState();
    const versions = state.navigationState.availableVersions;
    const currentIndex = versions.findIndex(v => v.id === state.navigationState.currentVersionId);

    if (currentIndex < versions.length - 1) {
      const previousVersion = versions[currentIndex + 1];
      return this.loadVersion(previousVersion.id);
    }

    throw new Error('No previous version available');
  }

  /**
   * Navigate to next week
   */
  async navigateToNext(): Promise<IPortfolioData> {
    const state = portfolioStore.getState();
    const versions = state.navigationState.availableVersions;
    const currentIndex = versions.findIndex(v => v.id === state.navigationState.currentVersionId);

    if (currentIndex > 0) {
      const nextVersion = versions[currentIndex - 1];
      return this.loadVersion(nextVersion.id);
    }

    throw new Error('No next version available');
  }

  /**
   * Navigate to latest version
   */
  async navigateToLatest(): Promise<IPortfolioData> {
    if (!isSupabaseConfigured()) {
      const versions = offlineStorage.getVersions();
      const hasUser = versions.some(v => (v.created_by || '').toLowerCase() !== 'system');
      const filtered = hasUser ? versions.filter(v => (v.created_by || '').toLowerCase() !== 'system') : versions;
      // Latest is the most recently added (last) among filtered
      const latest = filtered[filtered.length - 1];
      if (!latest) return mockPortfolioData;
      return this.loadVersion(latest.id);
    }

    try {
      const { data: latestVersion, error } = await supabase!
        .from('portfolio_versions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error || !latestVersion) {
        throw new Error('No versions available');
      }

      return this.loadVersion(latestVersion.id);
    } catch (error) {
      console.error('Error navigating to latest:', error);
      throw error;
    }
  }

  /**
   * Get available periods for navigation
   */
  async getAvailablePeriods(): Promise<string[]> {
    if (!isSupabaseConfigured()) {
      const versions = offlineStorage.getVersions();
      return versions
        .slice()
        .reverse()
        .map(v => `${v.period_start} - ${v.period_end}`);
    }

    try {
      const { data, error } = await supabase!
        .from('portfolio_versions')
        .select('period_start, period_end')
        .order('period_start', { ascending: false });

      if (error) {
        throw error;
      }

      return data?.map(v => `${v.period_start} - ${v.period_end}`) || [];
    } catch (error) {
      console.error('Error getting available periods:', error);
      return [];
    }
  }

  /**
   * Check if current version is the latest
   */
  isLatestVersion(): boolean {
    const state = portfolioStore.getState();
    const versions = state.navigationState.availableVersions;

    if (versions.length === 0) return true;

    return versions[0].id === state.navigationState.currentVersionId;
  }


  /**
   * Preload adjacent versions for smooth navigation
   */
  async preloadAdjacentVersions(currentVersionId: string): Promise<void> {
    const state = portfolioStore.getState();
    const versions = state.navigationState.availableVersions;
    const currentIndex = versions.findIndex(v => v.id === currentVersionId);

    // Preload previous and next versions
    const toPreload: string[] = [];

    if (currentIndex > 0) {
      toPreload.push(versions[currentIndex - 1].id);
    }

    if (currentIndex < versions.length - 1) {
      toPreload.push(versions[currentIndex + 1].id);
    }

    // Load versions in parallel but don't wait
    Promise.all(toPreload.map(id => this.loadVersion(id))).catch(error => {
      console.warn('Failed to preload versions:', error);
    });
  }
}

// Export singleton instance
export const navigationService = new NavigationService();
