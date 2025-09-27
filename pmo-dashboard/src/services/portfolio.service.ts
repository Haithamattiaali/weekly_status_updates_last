/**
 * Portfolio Service
 * Handles all portfolio data operations
 */

import { supabase, isSupabaseConfigured } from './supabase.client';
import { IPortfolioData, IPortfolioVersion, IExcelTemplateStructure } from '../core/contracts/IPortfolioData';
import { ExcelService } from './excel.service';
import { mockPortfolioData } from './mock.data';
import { offlineStorage } from './offline-storage.service';

export class PortfolioService {
  private excelService: ExcelService;

  constructor() {
    this.excelService = new ExcelService();
    // Initialize offline storage
    offlineStorage.initialize();
  }

  /**
   * Get current portfolio version
   */
  async getCurrentVersion(): Promise<IPortfolioData> {
    // Use offline storage if Supabase is not configured
    if (!isSupabaseConfigured()) {
      // Prefer the latest user-uploaded version if available
      const versions = offlineStorage.getVersions();
      const userVersions = versions.filter(v => (v.created_by || '').toLowerCase() !== 'system');
      const latest = (userVersions.length > 0 ? userVersions : versions).slice(-1)[0];
      if (latest) {
        return {
          version: latest,
          projectStatuses: offlineStorage.getProjectStatuses(latest.id),
          highlights: offlineStorage.getHighlights(latest.id),
          lowlights: offlineStorage.getLowlights(latest.id),
          milestones: offlineStorage.getMilestones(latest.id),
        };
      }
      // As a final fallback, return mock data to avoid app breakage on first run
      return mockPortfolioData;
    }

    try {
      // Get latest version from Supabase
      const { data: version, error: versionError } = await supabase!
        .from('portfolio_versions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (versionError || !version) {
        throw new Error('No portfolio versions found');
      }

      // Get related data
      const [statuses, highlights, lowlights, milestones] = await Promise.all([
        supabase!.from('project_status').select('*').eq('version_id', version.id),
        supabase!.from('highlights').select('*').eq('version_id', version.id),
        supabase!.from('lowlights').select('*').eq('version_id', version.id),
        supabase!.from('milestones').select('*').eq('version_id', version.id),
      ]);

      return {
        version,
        projectStatuses: statuses.data || [],
        highlights: highlights.data || [],
        lowlights: lowlights.data || [],
        milestones: milestones.data || [],
      };
    } catch (error) {
      console.error('Error fetching current version:', error);
      // Fallback to offline storage
      const offlineData = offlineStorage.getCurrentPortfolio();
      return offlineData || mockPortfolioData;
    }
  }

  /**
   * Get version history
   */
  async getVersionHistory(limit: number = 10): Promise<IPortfolioVersion[]> {
    if (!isSupabaseConfigured()) {
      const versions = offlineStorage.getVersions();
      // Hide system-seeded default if user uploads exist
      const hasUser = versions.some(v => (v.created_by || '').toLowerCase() !== 'system');
      const filtered = hasUser ? versions.filter(v => (v.created_by || '').toLowerCase() !== 'system') : versions;
      // Ensure latest first; offline storage appends new versions
      const ordered = filtered.slice().reverse();
      return ordered.slice(0, limit);
    }

    try {
      const { data, error } = await supabase!
        .from('portfolio_versions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching version history:', error);
      const versions = offlineStorage.getVersions();
      return versions.slice(0, limit);
    }
  }

  /**
   * Create new version from Excel
   */
  async createVersionFromExcel(file: File): Promise<IPortfolioData> {
    try {
      // Parse Excel file
      const parsedData = await this.excelService.parseExcel(file);

      // Validate data
      const validation = await this.excelService.validateData(parsedData);
      if (!validation.isValid) {
        throw new Error(`Invalid data: ${validation.errors.join(', ')}`);
      }

      if (!isSupabaseConfigured()) {
        // Use offline storage
        return this.createVersionFromExcelOffline(parsedData);
      }

      // Create new version in Supabase
      const { data: newVersion, error: versionError } = await supabase!
        .from('portfolio_versions')
        .insert({
          period_start: parsedData.metadata['Period Start'],
          period_end: parsedData.metadata['Period End'],
          update_number: parsedData.metadata['Update Number'],
          portfolio_name: 'Enterprise Projects',
        })
        .select()
        .single();

      if (versionError || !newVersion) {
        throw versionError;
      }

      // Insert related data
      const versionId = newVersion.id;

      // Insert project statuses
      if (parsedData.projects.length > 0) {
        await supabase!.from('project_status').insert(
          parsedData.projects.map(p => ({
            version_id: versionId,
            project_name: p['Project Name'],
            status: p['Status'] as any,
            trend: p['Trend'] as any,
            manager: p['Project Manager'],
            next_milestone: p['Next Milestone'],
          }))
        );
      }

      // Insert highlights
      if (parsedData.highlights.length > 0) {
        await supabase!.from('highlights').insert(
          parsedData.highlights.map(h => ({
            version_id: versionId,
            project: h['Project'],
            description: h['Description'],
            category: h['Category'],
          }))
        );
      }

      // Insert lowlights
      if (parsedData.lowlights.length > 0) {
        await supabase!.from('lowlights').insert(
          parsedData.lowlights.map(l => ({
            version_id: versionId,
            project: l['Project'],
            description: l['Description'],
            severity: l['Severity'],
          }))
        );
      }

      // Insert milestones
      if (parsedData.milestones.length > 0) {
        await supabase!.from('milestones').insert(
          parsedData.milestones.map(m => ({
            version_id: versionId,
            project: m['Project'],
            milestone: m['Milestone'],
            owner: m['Owner'],
            due_date: m['Due Date'],
            status: m['Status'] as any,
            workstream_update: m['Workstream Update'],
          }))
        );
      }

      // Return complete data
      return this.getCurrentVersion();
    } catch (error) {
      console.error('Error creating version from Excel:', error);
      // Fallback to offline storage on error
      if (error instanceof Error && error.message.includes('Invalid data')) {
        throw error;
      }
      throw new Error(`Failed to create version from Excel: ${error}`);
    }
  }

  /**
   * Create version from Excel using offline storage
   */
  private async createVersionFromExcelOffline(parsedData: IExcelTemplateStructure): Promise<IPortfolioData> {
    // Create new version
    const newVersion = offlineStorage.createNewVersion({
      portfolio_name: 'Enterprise Projects',
      period_start: parsedData.metadata['Period Start'],
      period_end: parsedData.metadata['Period End'],
      update_number: parsedData.metadata['Update Number'],
    });

    const versionId = newVersion.id;

    // Create portfolio data structure
    const portfolioData: IPortfolioData = {
      version: newVersion,
      projectStatuses: parsedData.projects.map(p => ({
        id: `${versionId}-ps-${Math.random().toString(36).substr(2, 9)}`,
        version_id: versionId,
        project_name: p['Project Name'],
        status: p['Status'] as 'Green' | 'Amber' | 'Red',
        trend: p['Trend'] as '↑' | '→' | '↓',
        project_manager: p['Project Manager'],
        next_milestone: p['Next Milestone'],
        created_at: new Date().toISOString(),
      })),
      highlights: parsedData.highlights.map(h => ({
        id: `${versionId}-h-${Math.random().toString(36).substr(2, 9)}`,
        version_id: versionId,
        project_name: h['Project'],
        description: h['Description'],
        category: h['Category'],
        created_at: new Date().toISOString(),
      })),
      lowlights: parsedData.lowlights.map(l => ({
        id: `${versionId}-l-${Math.random().toString(36).substr(2, 9)}`,
        version_id: versionId,
        project_name: l['Project'],
        description: l['Description'],
        severity: l['Severity'] as 'High' | 'Medium' | 'Low',
        created_at: new Date().toISOString(),
      })),
      milestones: parsedData.milestones.map(m => ({
        id: `${versionId}-m-${Math.random().toString(36).substr(2, 9)}`,
        version_id: versionId,
        project_name: m['Project'],
        milestone_name: m['Milestone'],
        owner: m['Owner'],
        due_date: m['Due Date'],
        status: m['Status'],
        workstream_update: m['Workstream Update'],
        created_at: new Date().toISOString(),
      })),
    };

    // Save to offline storage
    offlineStorage.savePortfolioData(portfolioData);

    return portfolioData;
  }

  /**
   * Export portfolio data to Excel
   */
  async exportToExcel(data: IPortfolioData): Promise<Blob> {
    const excelData: IExcelTemplateStructure = {
      projects: data.projectStatuses.map(s => ({
        'Project Name': s.project_name,
        'Status': s.status,
        'Trend': s.trend || '→',
        'Project Manager': s.project_manager || 'TBD',
        'Next Milestone': s.next_milestone || 'TBD',
      })),
      highlights: data.highlights.map(h => ({
        'Project': h.project_name || 'General',
        'Description': h.description,
        'Category': h.category || '',
      })),
      lowlights: data.lowlights.map(l => ({
        'Project': l.project_name || 'General',
        'Description': l.description,
        'Severity': l.severity || '',
      })),
      milestones: data.milestones.map(m => ({
        'Project': m.project_name,
        'Milestone': m.milestone_name,
        'Owner': m.owner || 'TBD',
        'Due Date': m.due_date ? (typeof m.due_date === 'string' ? m.due_date : (m.due_date as any).toISOString().split('T')[0]) : 'TBD',
        'Status': m.status || 'Pending',
        'Workstream Update': m.workstream_update || '',
      })),
      metadata: {
        'Period Start': typeof data.version.period_start === 'string' ? data.version.period_start : (data.version.period_start as any).toISOString().split('T')[0],
        'Period End': typeof data.version.period_end === 'string' ? data.version.period_end : (data.version.period_end as any).toISOString().split('T')[0],
        'Update Number': data.version.update_number || 1,
      },
    };

    return this.excelService.exportToExcel(excelData);
  }

  /**
   * Generate Excel template
   */
  async generateTemplate(): Promise<Blob> {
    return this.excelService.generateTemplate();
  }

  /**
   * Update existing version
   */
  async updateVersion(id: string, data: Partial<IPortfolioData>): Promise<void> {
    if (!isSupabaseConfigured()) {
      // Update in offline storage
      if (data.version) {
        const versions = offlineStorage.getVersions();
        const index = versions.findIndex(v => v.id === id);
        if (index >= 0) {
          versions[index] = { ...versions[index], ...data.version };
          offlineStorage.saveVersions(versions);
        }
      }
      return;
    }

    try {
      // Update version metadata if provided
      if (data.version) {
        const { error } = await supabase!
          .from('portfolio_versions')
          .update(data.version)
          .eq('id', id);

        if (error) {
          throw error;
        }
      }

      // Additional update logic for related data would go here
    } catch (error) {
      console.error('Error updating version:', error);
      throw error;
    }
  }
}
