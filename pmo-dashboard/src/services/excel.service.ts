/**
 * Excel Service
 * Handles Excel file processing and generation
 */

import * as XLSX from 'xlsx';
import { IExcelTemplateStructure } from '../core/contracts/IPortfolioData';
// Date helpers removed - dates come in ISO format from Excel

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export class ExcelService {
  /**
   * Helper: Normalize status colors to standard format
   */
  private normalizeStatus(status: string): 'Green' | 'Amber' | 'Red' {
    const normalized = status?.toLowerCase() || '';
    if (normalized.includes('green')) return 'Green';
    if (normalized.includes('amber') || normalized.includes('yellow')) return 'Amber';
    if (normalized.includes('red')) return 'Red';
    return 'Green';
  }

  /**
   * Helper: Normalize milestone status badges to standard format
   */
  private normalizeMilestoneStatus(status: string): string {
    const normalized = status?.toLowerCase() || '';
    if (normalized.includes('complete')) return 'Completed';
    if (normalized.includes('progress')) return 'In Progress';
    if (normalized.includes('risk')) return 'At Risk';
    if (normalized.includes('block')) return 'Blocked';
    if (normalized.includes('pending')) return 'Pending';
    return status || 'Pending';
  }

  /**
   * Helper: Normalize trend to standard format
   */
  private normalizeTrend(trend: string): '↑' | '→' | '↓' {
    const normalized = trend?.toLowerCase() || '';
    if (normalized.includes('up') || normalized === '↑') return '↑';
    if (normalized.includes('down') || normalized === '↓') return '↓';
    if (normalized.includes('flat') || normalized === '→') return '→';
    return '→';
  }

  /**
   * Parse Excel file into structured data
   */
  async parseExcel(file: File): Promise<IExcelTemplateStructure> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        let errorLocation = 'start';
        console.log('==================== Excel Parse Debug Start ====================');

        try {
          // Safe logging
          try {
            console.log('Starting Excel file parsing...');
            console.log('File name:', file?.name || 'unknown');
            console.log('File size:', file?.size || 0, 'bytes');
          } catch (logError) {
            console.error('Error in logging:', logError);
          }

          errorLocation = 'reading file data';

          const data = e.target?.result;
          if (!data) {
            throw new Error('No data read from file');
          }

          console.log('About to read Excel workbook...');

          let workbook;
          errorLocation = 'XLSX.read call';
          try {
            // COMPLETELY bypass ALL date parsing
            workbook = XLSX.read(data, {
              type: 'binary',
              raw: true,        // Get raw values without any conversion
              cellDates: false, // Disable date parsing completely
              cellText: false   // Don't generate text representation (might cause date issues)
              // Intentionally omit dateNF to avoid TS type mismatch and any date coercion
            });
          } catch (xlsxError) {
            console.error('Error in XLSX.read:', xlsxError);
            const errorMessage = xlsxError instanceof Error ? xlsxError.message : String(xlsxError);
            throw new Error('Failed to read Excel file: ' + errorMessage);
          }

          console.log('Workbook sheets found:', Object.keys(workbook.Sheets));

          errorLocation = 'initializing result structure';
          const result: IExcelTemplateStructure = {
            projects: [],
            highlights: [],
            lowlights: [],
            milestones: [],
            metadata: {
              'Period Start': '',
              'Period End': '',
              'Update Number': 0,
            },
          };

          // Parse STATUS sheet (Projects)
          errorLocation = 'getting STATUS sheet';
          const statusSheet = workbook.Sheets['STATUS'] || workbook.Sheets['Projects'];
          if (statusSheet) {
            errorLocation = 'parsing STATUS sheet';
            console.log('Parsing STATUS sheet...');
            const statusData = XLSX.utils.sheet_to_json(statusSheet, {
              raw: true,  // Get raw values without date conversion
              defval: ''   // Default value for missing cells
            }) as any[];
            console.log(`Found ${statusData.length} project rows`);

            result.projects = statusData.map((row, index) => {
              try {
                console.log(`Processing project row ${index}:`, JSON.stringify(row).substring(0, 200));
                return {
                  'Project Name': row['project'] || row['Project'] || row['Project Name'] || '',
                  'Status': this.normalizeStatus(row['statusColor'] || row['Status'] || 'Green'),
                  'Trend': this.normalizeTrend(row['trend'] || row['Trend'] || '→'),
                  'Project Manager': row['manager'] || row['Project Manager'] || '',
                  'Next Milestone': row['nextMilestone'] || row['Next Milestone'] || '',
                };
              } catch (err) {
                console.warn(`Error parsing project row ${index}:`, err);
                return {
                  'Project Name': `Error at row ${index}`,
                  'Status': 'Green',
                  'Trend': '→',
                  'Project Manager': '',
                  'Next Milestone': '',
                };
              }
            });
          }

          // Parse Highlights sheet - handle both 'Highlights' and 'HIGHLIGHTS' sheet names
          errorLocation = 'getting highlights sheet';
          const highlightsSheet = workbook.Sheets['Highlights'] || workbook.Sheets['HIGHLIGHTS'];
          if (highlightsSheet) {
            errorLocation = 'parsing highlights sheet';
            console.log('Parsing Highlights sheet...');
            const highlightsData = XLSX.utils.sheet_to_json(highlightsSheet, {
              raw: true,  // Get raw values without date conversion
              defval: ''
            }) as any[];
            console.log(`Found ${highlightsData.length} highlight rows`);
            result.highlights = highlightsData.map((row, index) => {
              try {
                return {
                  'Project': row['project'] || row['Project'] || '',
                  'Description': row['description'] || row['Description'] || '',
                  'Category': row['Category'] || row['category'] || '',
                };
              } catch (err) {
                console.warn(`Error parsing highlight row ${index}:`, err);
                return {
                  'Project': '',
                  'Description': '',
                  'Category': '',
                };
              }
            });
          }

          // Parse Lowlights sheet - handle both 'Lowlights' and 'LOWLIGHTS' sheet names
          errorLocation = 'getting lowlights sheet';
          const lowlightsSheet = workbook.Sheets['Lowlights'] || workbook.Sheets['LOWLIGHTS'];
          if (lowlightsSheet) {
            errorLocation = 'parsing lowlights sheet';
            console.log('Parsing Lowlights sheet...');
            const lowlightsData = XLSX.utils.sheet_to_json(lowlightsSheet, {
              raw: true,  // Get raw values without date conversion
              defval: ''
            }) as any[];
            console.log(`Found ${lowlightsData.length} lowlight rows`);
            result.lowlights = lowlightsData.map((row, index) => {
              try {
                return {
                  'Project': row['project'] || row['Project'] || '',
                  'Description': row['description'] || row['Description'] || '',
                  'Severity': row['Severity'] || row['severity'] || 'Medium',
                };
              } catch (err) {
                console.warn(`Error parsing lowlight row ${index}:`, err);
                return {
                  'Project': '',
                  'Description': '',
                  'Severity': 'Medium',
                };
              }
            });
          }

          // Parse Milestones sheet - handle both 'Milestones' and 'MILESTONES' sheet names
          errorLocation = 'getting milestones sheet';
          const milestonesSheet = workbook.Sheets['Milestones'] || workbook.Sheets['MILESTONES'];
          if (milestonesSheet) {
            errorLocation = 'parsing milestones sheet';
            console.log('Parsing Milestones sheet...');
            const milestonesData = XLSX.utils.sheet_to_json(milestonesSheet, {
              raw: true,  // Get raw values without date conversion
              defval: ''
            }) as any[];
            console.log(`Found ${milestonesData.length} milestone rows`);

            result.milestones = milestonesData.map((row, index) => {
              try {
                console.log(`Processing milestone row ${index}, Due Date value:`, row['dueDate'] || row['Due Date']);
                // The dueDate from Excel is already in YYYY-MM-DD format
                let dueDate = row['dueDate'] || row['Due Date'] || '2025-01-01';

                // Validate date format
                if (typeof dueDate === 'string' && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
                  console.warn(`Invalid date format for milestone ${index}: ${dueDate}`);
                  dueDate = '2025-01-01';
                }

                return {
                  'Project': row['project'] || row['Project'] || '',
                  'Milestone': row['milestone'] || row['Milestone'] || '',
                  'Owner': row['owner'] || row['Owner'] || '',
                  'Due Date': dueDate,
                  'Status': this.normalizeMilestoneStatus(row['statusBadge'] || row['Status'] || 'Pending'),
                  'Workstream Update': row['workstreamUpdate'] || row['Workstream Update'] || '',
                };
              } catch (err) {
                console.warn(`Error parsing milestone row ${index}:`, err);
                return {
                  'Project': row['Project'] || row['project'] || '',
                  'Milestone': row['Milestone'] || row['milestone'] || '',
                  'Owner': row['Owner'] || row['owner'] || '',
                  'Due Date': '2025-01-01',
                  'Status': this.normalizeMilestoneStatus(row['Status'] || row['statusBadge'] || 'Pending'),
                  'Workstream Update': row['Workstream Update'] || row['workstreamUpdate'] || '',
                };
              }
            });
          }

          // Parse Metadata sheet - handle various sheet names
          errorLocation = 'getting metadata sheet';
          const metadataSheet = workbook.Sheets['Metadata'] || workbook.Sheets['HEADERS'] || workbook.Sheets['Header'];
          if (metadataSheet) {
            errorLocation = 'parsing metadata sheet';
            console.log('Parsing Metadata/HEADERS sheet...');
            const metadataData = XLSX.utils.sheet_to_json(metadataSheet, {
              raw: true,  // Get raw values without date conversion
              defval: ''
            }) as any[];
            console.log('Metadata data:', JSON.stringify(metadataData).substring(0, 500));

            // Try to extract metadata from HEADERS format (key-value pairs)
            if (metadataData.length > 0 && metadataData[0].Key) {
              console.log('Processing metadata in Key-Value format...');
              const metaMap: any = {};
              metadataData.forEach(row => {
                if (row.Key && row.Value) {
                  console.log(`Metadata: ${row.Key} = ${row.Value}`);
                  metaMap[row.Key] = row.Value;
                }
              });

              // Parse dates from the HEADERS sheet - handle various formats
              errorLocation = 'parsing metadata dates';
              console.log('Parsing metadata dates...');
              const startValue = metaMap['currentPeriodStart'] || metaMap['periodStart'] || metaMap['Period Start'] || metaMap['Report Period Start'];
              const endValue = metaMap['currentPeriodEnd'] || metaMap['periodEnd'] || metaMap['Period End'] || metaMap['Report Period End'];

              console.log('Period start raw value:', startValue);
              console.log('Period end raw value:', endValue);

              // Dates are already in YYYY-MM-DD format from Excel
              let periodStart = startValue || '2025-01-01';
              let periodEnd = endValue || '2025-01-07';

              // Validate date formats
              if (typeof periodStart !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(periodStart)) {
                console.warn(`Invalid period start format: ${periodStart}`);
                periodStart = '2025-01-01';
              }

              if (typeof periodEnd !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(periodEnd)) {
                console.warn(`Invalid period end format: ${periodEnd}`);
                periodEnd = '2025-01-07';
              }

              errorLocation = 'assigning metadata';
              result.metadata = {
                'Period Start': periodStart,
                'Period End': periodEnd,
                'Update Number': parseInt(metaMap['updateNumber'] || metaMap['Update Number']) || 1,
              };
            } else if (metadataData.length > 0) {
              // Standard metadata format (not used in current Excel)
              errorLocation = 'standard metadata format';
              console.log('Processing metadata in standard format...');
              const meta = metadataData[0];
              console.log('Metadata row:', JSON.stringify(meta).substring(0, 500));

              // Use direct values or defaults
              const stdStart = meta['Period Start'] || meta['Report Period Start'] || '2025-01-01';
              const stdEnd = meta['Period End'] || meta['Report Period End'] || '2025-01-07';

              result.metadata = {
                'Period Start': stdStart,
                'Period End': stdEnd,
                'Update Number': parseInt(meta['Update Number']) || 1,
              };
            }
          } else {
            console.log('No metadata sheet found, using defaults');
          }

          // If no metadata found, use defaults
          if (!result.metadata['Period Start']) {
            errorLocation = 'fallback metadata creation';
            // Use safe default dates without Date constructor
            result.metadata = {
              'Period Start': '2025-01-01',
              'Period End': '2025-01-07',
              'Update Number': 1,
            };
          }

          console.log('Excel file parsed successfully', {
            projects: result.projects.length,
            highlights: result.highlights.length,
            lowlights: result.lowlights.length,
            milestones: result.milestones.length,
            metadata: result.metadata,
          });

          resolve(result);
        } catch (error: any) {
          console.error('==================== Excel Parse Error ====================');
          console.error('Critical error parsing Excel file:', error);
          console.error('Error occurred at location:', errorLocation);
          console.error('Error stack:', error.stack);
          console.error('Error type:', error.constructor.name);
          console.error('Error message:', error.message);

          // More detailed error message
          let errorMessage = 'Failed to parse Excel file: ';
          if (error instanceof RangeError && error.message === 'Invalid Date') {
            errorMessage += `Invalid date error at: ${errorLocation}. `;
            errorMessage += 'Please check date formats in your Excel file.';
            console.error('This is a date parsing error. Location:', errorLocation);
            console.error('Check the console logs above to identify which date value caused the issue.');
          } else {
            errorMessage += `Error at ${errorLocation}: ${error.message || error.toString()}`;
          }

          reject(new Error(errorMessage));
        }
      };

      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsBinaryString(file);
    });
  }

  /**
   * Validate parsed data
   */
  async validateData(data: IExcelTemplateStructure): Promise<ValidationResult> {
    const errors: string[] = [];

    // Validate projects
    if (!data.projects || data.projects.length === 0) {
      errors.push('No projects found in the Excel file');
    } else {
      data.projects.forEach((project, index) => {
        if (!project['Project Name']) {
          errors.push(`Project at row ${index + 1} is missing a name`);
        }
        if (!['Green', 'Amber', 'Red'].includes(project['Status'])) {
          errors.push(`Invalid status for project ${project['Project Name']}`);
        }
        if (!['↑', '→', '↓'].includes(project['Trend'])) {
          errors.push(`Invalid trend for project ${project['Project Name']}`);
        }
      });
    }

    // Validate metadata
    if (!data.metadata['Period Start'] || !data.metadata['Period End']) {
      errors.push('Missing period dates in metadata');
    }

    // Validate milestones
    data.milestones.forEach((milestone, index) => {
      if (!milestone['Project'] || !milestone['Milestone']) {
        errors.push(`Milestone at row ${index + 1} is incomplete`);
      }

      // Status is flexible: accept canonical, percentages, numeric, or any non-empty text
      const statusValue = milestone['Status'] as any;
      const rawStatus = (statusValue ?? '').toString().trim();
      if (!rawStatus) {
        // Allow missing by treating as Pending later
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Export data to Excel
   */
  async exportToExcel(data: IExcelTemplateStructure): Promise<Blob> {
    // Create workbook aligned to template: HEADERS/STATUS/HIGHLIGHTS/LOWLIGHTS/MILESTONES
    const wb = XLSX.utils.book_new();

    // HEADERS from metadata
    const headers = [
      ['Key', 'Value'],
      ['currentPeriodStart', data.metadata['Period Start'] || '2025-01-01'],
      ['currentPeriodEnd', data.metadata['Period End'] || '2025-01-07'],
      ['updateNumber', data.metadata['Update Number'] || 1],
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(headers), 'HEADERS');

    // STATUS from projects
    const statusRows = [
      ['project', 'statusColor', 'trend', 'manager', 'nextMilestone', 'order'],
      ...data.projects.map((p, idx) => [
        p['Project Name'],
        (p['Status'] || 'Amber').toLowerCase(),
        p['Trend'] === '↑' ? 'up' : p['Trend'] === '↓' ? 'down' : 'stable',
        p['Project Manager'] || 'TBD',
        p['Next Milestone'] || 'TBD',
        idx + 1,
      ]),
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(statusRows), 'STATUS');

    // HIGHLIGHTS
    const highlightsRows = [
      ['project', 'description', 'order'],
      ...data.highlights.map((h, idx) => [h['Project'] || 'General', h['Description'] || '', idx + 1]),
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(highlightsRows), 'HIGHLIGHTS');

    // LOWLIGHTS
    const lowlightsRows = [
      ['project', 'description', 'order'],
      ...data.lowlights.map((l, idx) => [l['Project'] || 'General', l['Description'] || '', idx + 1]),
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(lowlightsRows), 'LOWLIGHTS');

    // MILESTONES
    const milestonesRows = [
      ['project', 'milestone', 'owner', 'dueDate', 'statusBadge', 'workstreamUpdate', 'order'],
      ...data.milestones.map((m, idx) => [
        m['Project'] || 'General',
        m['Milestone'] || '',
        m['Owner'] || 'TBD',
        m['Due Date'] || '2025-01-01',
        m['Status'] || 'Pending',
        m['Workstream Update'] || '',
        idx + 1,
      ]),
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(milestonesRows), 'MILESTONES');

    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    return new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  /**
   * Generate Excel template
   */
  async generateTemplate(): Promise<Blob> {
    const wb = XLSX.utils.book_new();

    // HEADERS sheet (key-value with ISO dates)
    const headers = [
      ['Key', 'Value'],
      ['portfolio', 'Enterprise Projects'],
      ['currentPeriodStart', '2025-10-01'],
      ['currentPeriodEnd', '2025-10-07'],
      ['updateNumber', 1],
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(headers), 'HEADERS');

    // STATUS sheet (parser expects these exact keys)
    const status = [
      ['project', 'statusColor', 'trend', 'manager', 'nextMilestone', 'order'],
      ['Example Project 1', 'green', 'up', 'John Smith', 'Phase 1 Completion', 1],
      ['Example Project 2', 'amber', 'stable', 'Jane Doe', 'UAT Testing', 2],
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(status), 'STATUS');

    // HIGHLIGHTS sheet
    const highlights = [
      ['project', 'description', 'order'],
      ['Example Project 1', 'Successfully completed milestone ahead of schedule', 1],
      ['Example Project 2', 'Stakeholder alignment achieved', 2],
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(highlights), 'HIGHLIGHTS');

    // LOWLIGHTS sheet
    const lowlights = [
      ['project', 'description', 'order'],
      ['Example Project 2', 'Resource constraints impacting timeline', 1],
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(lowlights), 'LOWLIGHTS');

    // MILESTONES sheet (ISO dueDate)
    const milestones = [
      ['project', 'milestone', 'owner', 'dueDate', 'statusBadge', 'workstreamUpdate', 'order'],
      ['Example Project 1', 'Database Migration', 'Tech Lead', '2025-10-03', 'In Progress', 'On track for completion', 1],
      ['Example Project 2', 'UAT Start', 'QA Team', '2025-10-05', 'Pending', 'Test plan ready', 2],
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(milestones), 'MILESTONES');

    // METRICS sheet
    const metrics = [
      ['project', 'spi', 'cpi', 'sev1Defects', 'sev2Defects', 'issues', 'riskScore', 'milestoneCompletion'],
      ['Example Project 1', 1.0, 1.0, 0, 0, 0, 0.2, 0.5],
      ['Example Project 2', 0.9, 1.1, 0, 2, 5, 0.5, 0.3],
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(metrics), 'METRICS');

    // LOOKUPS sheet
    const lookups = [
      ['key', 'value'],
      ['statusColor', 'green'],
      ['statusColor', 'amber'],
      ['statusColor', 'red'],
      ['trend', 'up'],
      ['trend', 'down'],
      ['trend', 'stable'],
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(lookups), 'LOOKUPS');

    const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    return new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  /**
   * [REMOVED - Now using parseExcelDate from dateHelpers]
   * Old parseExcelDate method removed to avoid duplication
   */

  /**
   * Helper: Format date - uses ISO format
   */
  private formatDate(date: any): string {
    // Return date as-is if it's already a string, otherwise return default
    if (typeof date === 'string') {
      return date;
    }
    return '2025-01-01';
  }

  /**
   * [REMOVED - Now using getCurrentWeekNumber from dateHelpers]
   */

  /**
   * [REMOVED - Now using getWeekStart from dateHelpers]
   */

  /**
   * [REMOVED - Now using getWeekEnd from dateHelpers]
   */
}
