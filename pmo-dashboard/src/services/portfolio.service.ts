/**
 * Portfolio Service
 * Handles all portfolio data operations
 */

import { supabase, isSupabaseConfigured } from './supabase.client';
import { IPortfolioData, IPortfolioVersion, IExcelTemplateStructure } from '../core/contracts/IPortfolioData';
import { ExcelService } from './excel.service';
import { mockPortfolioData } from './mock.data';

export class PortfolioService {
  private excelService: ExcelService;

  constructor() {
    this.excelService = new ExcelService();
  }

  /**
   * Get current portfolio version
   */
  async getCurrentVersion(): Promise<IPortfolioData> {
    // Use mock data if Supabase is not configured
    if (!isSupabaseConfigured()) {
      return mockPortfolioData;
    }

    try {
      // Get latest version
      const { data: version, error: versionError } = await supabase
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
        supabase.from('project_status').select('*').eq('version_id', version.id),
        supabase.from('highlights').select('*').eq('version_id', version.id),
        supabase.from('lowlights').select('*').eq('version_id', version.id),
        supabase.from('milestones').select('*').eq('version_id', version.id),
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
      // Fallback to mock data
      return mockPortfolioData;
    }
  }

  /**
   * Get version history
   */
  async getVersionHistory(limit: number = 10): Promise<IPortfolioVersion[]> {
    if (!isSupabaseConfigured()) {
      return [mockPortfolioData.version];
    }

    try {
      const { data, error } = await supabase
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
      return [mockPortfolioData.version];
    }
  }

  /**
   * Create new version from Excel
   */
  async createVersionFromExcel(file: File): Promise<IPortfolioData> {
    // Parse Excel file
    const parsedData = await this.excelService.parseExcel(file);

    // Validate data
    const validation = await this.excelService.validateData(parsedData);
    if (!validation.isValid) {
      throw new Error(`Invalid data: ${validation.errors.join(', ')}`);
    }

    if (!isSupabaseConfigured()) {
      // Return mock data if Supabase not configured
      return mockPortfolioData;
    }

    try {
      // Create new version
      const { data: newVersion, error: versionError } = await supabase
        .from('portfolio_versions')
        .insert({
          week_number: parsedData.metadata['Week Number'],
          period_start: new Date(parsedData.metadata['Report Period Start']),
          period_end: new Date(parsedData.metadata['Report Period End']),
          report_date: new Date(parsedData.metadata['Report Date']),
          update_number: parsedData.metadata['Update Number'],
          portfolio_name: 'Enterprise Projects Portfolio',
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
        await supabase.from('project_status').insert(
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
        await supabase.from('highlights').insert(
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
        await supabase.from('lowlights').insert(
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
        await supabase.from('milestones').insert(
          parsedData.milestones.map(m => ({
            version_id: versionId,
            project: m['Project'],
            milestone: m['Milestone'],
            owner: m['Owner'],
            due_date: new Date(m['Due Date']),
            status: m['Status'] as any,
            workstream_update: m['Workstream Update'],
          }))
        );
      }

      // Return complete data
      return this.getCurrentVersion();
    } catch (error) {
      console.error('Error creating version from Excel:', error);
      throw error;
    }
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
        'Report Period Start': typeof data.version.period_start === 'string' ? data.version.period_start : (data.version.period_start as any).toISOString().split('T')[0],
        'Report Period End': typeof data.version.period_end === 'string' ? data.version.period_end : (data.version.period_end as any).toISOString().split('T')[0],
        'Week Number': data.version.week_number,
        'Report Date': data.version.report_date ? (typeof data.version.report_date === 'string' ? data.version.report_date : (data.version.report_date as any).toISOString().split('T')[0]) : new Date().toISOString().split('T')[0],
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
      return;
    }

    try {
      // Update version metadata if provided
      if (data.version) {
        const { error } = await supabase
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