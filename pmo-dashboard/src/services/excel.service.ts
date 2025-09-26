/**
 * Excel Service
 * Handles Excel file processing and generation
 */

import * as XLSX from 'xlsx';
import { IExcelTemplateStructure } from '../core/contracts/IPortfolioData';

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
        try {
          console.log('==================== Excel Parse Debug Start ====================');
          console.log('Starting Excel file parsing...');
          console.log('File name:', file.name);
          console.log('File size:', file.size, 'bytes');
          errorLocation = 'reading file data';

          const data = e.target?.result;
          if (!data) {
            throw new Error('No data read from file');
          }

          // CRITICAL FIX: Disable automatic date parsing which causes Invalid Date errors
          // We'll handle all date parsing manually with our bulletproof parseExcelDate function
          console.log('Reading Excel workbook with manual date handling...');

          let workbook;
          try {
            // Use raw: true to completely bypass all date parsing
            workbook = XLSX.read(data, {
              type: 'binary',
              raw: true,        // Get raw values without any conversion
              cellDates: false, // Also disable date parsing
              cellText: true,   // Generate text representation
              dateNF: 'mm/dd/yyyy'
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
              'Report Period Start': '',
              'Report Period End': '',
              'Week Number': 0,
              'Report Date': '',
              'Update Number': 0,
            },
          };

          // Parse Projects sheet - handle both 'Projects' and 'STATUS' sheet names
          errorLocation = 'getting projects sheet';
          const projectsSheet = workbook.Sheets['Projects'] || workbook.Sheets['STATUS'];
          if (projectsSheet) {
            errorLocation = 'parsing projects sheet';
            console.log('Parsing Projects/STATUS sheet...');
            const projectsData = XLSX.utils.sheet_to_json(projectsSheet, {
              raw: true,  // Get raw values without date conversion
              defval: ''   // Default value for missing cells
            }) as any[];
            console.log(`Found ${projectsData.length} project rows`);

            result.projects = projectsData.map((row, index) => {
              try {
                console.log(`Processing project row ${index}:`, JSON.stringify(row).substring(0, 200));
                return {
                  'Project Name': row['Project Name'] || row['project'] || '',
                  'Status': this.normalizeStatus(row['Status'] || row['statusColor'] || 'Green'),
                  'Trend': this.normalizeTrend(row['Trend'] || row['trend'] || '→'),
                  'Project Manager': row['Project Manager'] || row['manager'] || '',
                  'Next Milestone': row['Next Milestone'] || row['nextMilestone'] || '',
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
                  'Project': row['Project'] || row['project'] || '',
                  'Description': row['Description'] || row['description'] || '',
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
                  'Project': row['Project'] || row['project'] || '',
                  'Description': row['Description'] || row['description'] || '',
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
                console.log(`Processing milestone row ${index}, Due Date value:`, row['Due Date'] || row['dueDate']);
                const dueDate = this.parseExcelDate(row['Due Date'] || row['dueDate'], `milestone row ${index}`);
                return {
                  'Project': row['Project'] || row['project'] || '',
                  'Milestone': row['Milestone'] || row['milestone'] || '',
                  'Owner': row['Owner'] || row['owner'] || '',
                  'Due Date': dueDate,
                  'Status': this.normalizeMilestoneStatus(row['Status'] || row['statusBadge'] || 'Pending'),
                  'Workstream Update': row['Workstream Update'] || row['workstreamUpdate'] || '',
                };
              } catch (err) {
                console.warn(`Error parsing milestone row ${index}:`, err);
                const safeDate = (() => {
                  try {
                    return new Date().toISOString().split('T')[0];
                  } catch {
                    return '2025-01-01';
                  }
                })();
                return {
                  'Project': row['Project'] || row['project'] || '',
                  'Milestone': row['Milestone'] || row['milestone'] || '',
                  'Owner': row['Owner'] || row['owner'] || '',
                  'Due Date': safeDate,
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
              const startValue = metaMap['currentPeriodStart'] || metaMap['periodStart'] || metaMap['Report Period Start'];
              const endValue = metaMap['currentPeriodEnd'] || metaMap['periodEnd'] || metaMap['Report Period End'];
              const dateValue = metaMap['reportDate'] || metaMap['Report Date'];

              console.log('Period start raw value:', startValue);
              console.log('Period end raw value:', endValue);
              console.log('Report date raw value:', dateValue);

              errorLocation = 'parseExcelDate for periodStart';
              const periodStart = this.parseExcelDate(startValue, 'metadata periodStart');
              errorLocation = 'parseExcelDate for periodEnd';
              const periodEnd = this.parseExcelDate(endValue, 'metadata periodEnd');
              errorLocation = 'parseExcelDate for reportDate';
              const reportDate = this.parseExcelDate(dateValue, 'metadata reportDate');

              errorLocation = 'creating metadata object with defaults';
              let defaultStart = '', defaultEnd = '', defaultWeek = 0, defaultDate = '';
              try {
                errorLocation = 'getWeekStart for default';
                defaultStart = this.getWeekStart().toISOString().split('T')[0];
                errorLocation = 'getWeekEnd for default';
                defaultEnd = this.getWeekEnd().toISOString().split('T')[0];
                errorLocation = 'getCurrentWeekNumber for default';
                defaultWeek = this.getCurrentWeekNumber();
                errorLocation = 'new Date for default';
                defaultDate = new Date().toISOString().split('T')[0];
              } catch (dateErr) {
                console.error(`Error getting default date at ${errorLocation}:`, dateErr);
                // Use safe fallbacks
                const now = new Date();
                defaultStart = defaultDate = now.toISOString().split('T')[0];
                defaultEnd = new Date(now.getTime() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
                defaultWeek = 1;
              }

              errorLocation = 'assigning metadata';
              result.metadata = {
                'Report Period Start': periodStart || defaultStart,
                'Report Period End': periodEnd || defaultEnd,
                'Week Number': parseInt(metaMap['weekNumber'] || metaMap['Week Number']) || defaultWeek,
                'Report Date': reportDate || defaultDate,
                'Update Number': parseInt(metaMap['updateNumber'] || metaMap['Update Number']) || 1,
              };
            } else if (metadataData.length > 0) {
              // Standard metadata format
              errorLocation = 'standard metadata format';
              console.log('Processing metadata in standard format...');
              const meta = metadataData[0];
              console.log('Metadata row:', JSON.stringify(meta).substring(0, 500));

              errorLocation = 'standard metadata - parseExcelDate Start';
              const stdStart = this.parseExcelDate(meta['Report Period Start'], 'metadata Start');
              errorLocation = 'standard metadata - parseExcelDate End';
              const stdEnd = this.parseExcelDate(meta['Report Period End'], 'metadata End');
              errorLocation = 'standard metadata - parseExcelDate Date';
              const stdDate = this.parseExcelDate(meta['Report Date'], 'metadata Date');
              errorLocation = 'standard metadata - getCurrentWeekNumber';
              const stdWeek = this.getCurrentWeekNumber();

              errorLocation = 'standard metadata - assignment';
              result.metadata = {
                'Report Period Start': stdStart,
                'Report Period End': stdEnd,
                'Week Number': parseInt(meta['Week Number']) || stdWeek,
                'Report Date': stdDate,
                'Update Number': parseInt(meta['Update Number']) || 1,
              };
            }
          } else {
            console.log('No metadata sheet found, using defaults');
          }

          // If no metadata found, use defaults
          if (!result.metadata['Week Number']) {
            errorLocation = 'fallback metadata creation';
            try {
              errorLocation = 'fallback getWeekStart';
              const fallbackStart = this.getWeekStart().toISOString().split('T')[0];
              errorLocation = 'fallback getWeekEnd';
              const fallbackEnd = this.getWeekEnd().toISOString().split('T')[0];
              errorLocation = 'fallback getCurrentWeekNumber';
              const fallbackWeek = this.getCurrentWeekNumber();
              errorLocation = 'fallback new Date';
              const fallbackDate = new Date().toISOString().split('T')[0];

              result.metadata = {
                'Report Period Start': fallbackStart,
                'Report Period End': fallbackEnd,
                'Week Number': fallbackWeek,
                'Report Date': fallbackDate,
                'Update Number': 1,
              };
            } catch (fallbackErr) {
              console.error(`Error in fallback metadata at ${errorLocation}:`, fallbackErr);
              // Use ultimate fallback
              const now = new Date();
              result.metadata = {
                'Report Period Start': now.toISOString().split('T')[0],
                'Report Period End': new Date(now.getTime() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                'Week Number': 1,
                'Report Date': now.toISOString().split('T')[0],
                'Update Number': 1,
              };
            }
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
    if (!data.metadata['Report Period Start'] || !data.metadata['Report Period End']) {
      errors.push('Missing report period dates in metadata');
    }
    if (!data.metadata['Week Number'] || data.metadata['Week Number'] < 1 || data.metadata['Week Number'] > 53) {
      errors.push('Invalid week number');
    }

    // Validate milestones
    data.milestones.forEach((milestone, index) => {
      if (!milestone['Project'] || !milestone['Milestone']) {
        errors.push(`Milestone at row ${index + 1} is incomplete`);
      }
      if (!['Completed', 'In Progress', 'Pending', 'Blocked', 'At Risk'].includes(milestone['Status'])) {
        errors.push(`Invalid status for milestone ${milestone['Milestone']}`);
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
    // Create workbook
    const workbook = XLSX.utils.book_new();

    // Add Projects sheet
    const projectsSheet = XLSX.utils.json_to_sheet(data.projects);
    XLSX.utils.book_append_sheet(workbook, projectsSheet, 'Projects');

    // Add Highlights sheet
    const highlightsSheet = XLSX.utils.json_to_sheet(data.highlights);
    XLSX.utils.book_append_sheet(workbook, highlightsSheet, 'Highlights');

    // Add Lowlights sheet
    const lowlightsSheet = XLSX.utils.json_to_sheet(data.lowlights);
    XLSX.utils.book_append_sheet(workbook, lowlightsSheet, 'Lowlights');

    // Add Milestones sheet
    const milestonesSheet = XLSX.utils.json_to_sheet(data.milestones);
    XLSX.utils.book_append_sheet(workbook, milestonesSheet, 'Milestones');

    // Add Metadata sheet
    const metadataSheet = XLSX.utils.json_to_sheet([data.metadata]);
    XLSX.utils.book_append_sheet(workbook, metadataSheet, 'Metadata');

    // Generate Excel file
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    return new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  /**
   * Generate Excel template
   */
  async generateTemplate(): Promise<Blob> {
    const templateData: IExcelTemplateStructure = {
      projects: [
        {
          'Project Name': 'Example Project 1',
          'Status': 'Green',
          'Trend': '↑',
          'Project Manager': 'John Smith',
          'Next Milestone': 'Phase 1 Completion',
        },
        {
          'Project Name': 'Example Project 2',
          'Status': 'Amber',
          'Trend': '→',
          'Project Manager': 'Jane Doe',
          'Next Milestone': 'UAT Testing',
        },
      ],
      highlights: [
        {
          'Project': 'Example Project 1',
          'Description': 'Successfully completed milestone ahead of schedule',
          'Category': 'Achievement',
        },
      ],
      lowlights: [
        {
          'Project': 'Example Project 2',
          'Description': 'Resource constraints impacting timeline',
          'Severity': 'Medium',
        },
      ],
      milestones: [
        {
          'Project': 'Example Project 1',
          'Milestone': 'Database Migration',
          'Owner': 'Tech Lead',
          'Due Date': new Date().toISOString().split('T')[0],
          'Status': 'In Progress',
          'Workstream Update': 'On track for completion',
        },
      ],
      metadata: {
        'Report Period Start': this.getWeekStart().toISOString().split('T')[0],
        'Report Period End': this.getWeekEnd().toISOString().split('T')[0],
        'Week Number': this.getCurrentWeekNumber(),
        'Report Date': new Date().toISOString().split('T')[0],
        'Update Number': 1,
      },
    };

    return this.exportToExcel(templateData);
  }

  /**
   * Bulletproof Excel date parser - NEVER throws errors
   * Handles all possible date formats from Excel files
   */
  private parseExcelDate(dateValue: any, context: string = ''): string {
    try {
      // Handle null/undefined/empty values
      if (!dateValue || dateValue === '' || dateValue === null || dateValue === undefined) {
        console.log(`Date is empty/null for ${context}, using current date`);
        return new Date().toISOString().split('T')[0];
      }

      // If it's already a Date object
      if (dateValue instanceof Date) {
        if (!isNaN(dateValue.getTime())) {
          return dateValue.toISOString().split('T')[0];
        } else {
          console.warn(`Invalid Date object for ${context}, using current date`);
          return new Date().toISOString().split('T')[0];
        }
      }

      // If it's a number (Excel serial date)
      if (typeof dateValue === 'number') {
        // Excel dates start from 1900-01-01 (serial number 1)
        // Excel incorrectly treats 1900 as a leap year
        // Serial number 1 = January 1, 1900
        // Serial number 44196 = January 1, 2021

        // Check if it's a reasonable Excel date serial (1 to 100000)
        if (dateValue >= 1 && dateValue <= 100000) {
          // Excel epoch is December 30, 1899
          const excelEpoch = new Date(1899, 11, 30);
          const msPerDay = 24 * 60 * 60 * 1000;

          // Adjust for Excel's leap year bug (1900 was not a leap year)
          let adjustedSerial = dateValue;
          if (dateValue >= 60) {
            adjustedSerial = dateValue - 1; // Adjust for Feb 29, 1900
          }

          const jsDate = new Date(excelEpoch.getTime() + adjustedSerial * msPerDay);

          if (!isNaN(jsDate.getTime())) {
            const result = jsDate.toISOString().split('T')[0];
            console.log(`Parsed Excel serial ${dateValue} to ${result} for ${context}`);
            return result;
          }
        }

        // If it's not a valid serial, log and use current date
        console.warn(`Invalid Excel serial number ${dateValue} for ${context}, using current date`);
        return new Date().toISOString().split('T')[0];
      }

      // If it's a string, try various format parsers
      if (typeof dateValue === 'string') {
        const trimmedDate = dateValue.toString().trim();

        // Handle empty strings
        if (trimmedDate === '') {
          console.log(`Empty string date for ${context}, using current date`);
          return new Date().toISOString().split('T')[0];
        }

        // Remove any time component if present
        const dateOnly = trimmedDate.split('T')[0].split(' ')[0];

        // Collection of date parsers to try in order
        const parsers = [
          // Parser 1: DD-Mon format (e.g., "15-Aug", "1-Sep", "02-Sep")
          () => {
            const monthMap: { [key: string]: number } = {
              'jan': 0, 'january': 0,
              'feb': 1, 'february': 1,
              'mar': 2, 'march': 2,
              'apr': 3, 'april': 3,
              'may': 4,
              'jun': 5, 'june': 5,
              'jul': 6, 'july': 6,
              'aug': 7, 'august': 7,
              'sep': 8, 'sept': 8, 'september': 8,
              'oct': 9, 'october': 9,
              'nov': 10, 'november': 10,
              'dec': 11, 'december': 11
            };

            const match = dateOnly.match(/^(\d{1,2})[-\s]([a-zA-Z]{3,})$/i);
            if (match) {
              const day = parseInt(match[1]);
              const monthStr = match[2].toLowerCase();

              // Find month
              let monthIndex = -1;
              for (const [key, value] of Object.entries(monthMap)) {
                if (monthStr === key || monthStr.startsWith(key.substring(0, 3))) {
                  monthIndex = value;
                  break;
                }
              }

              if (monthIndex >= 0 && day >= 1 && day <= 31) {
                const currentYear = new Date().getFullYear();
                const resultDate = new Date(currentYear, monthIndex, day);
                console.log(`Parsed DD-Mon format '${dateOnly}' to ${resultDate.toISOString().split('T')[0]} for ${context}`);
                return resultDate.toISOString().split('T')[0];
              }
            }
            return null;
          },

          // Parser 2: Mon DD or Mon DD, YYYY format (e.g., "Sept 11", "Sept 17, 2025")
          () => {
            const monthMap: { [key: string]: number } = {
              'jan': 0, 'feb': 1, 'mar': 2, 'apr': 3, 'may': 4, 'jun': 5,
              'jul': 6, 'aug': 7, 'sep': 8, 'sept': 8, 'oct': 9, 'nov': 10, 'dec': 11
            };

            // Try with year
            let match = dateOnly.match(/^([a-zA-Z]{3,})\s+(\d{1,2}),?\s+(\d{4})$/i);
            if (match) {
              const monthStr = match[1].toLowerCase();
              const day = parseInt(match[2]);
              const year = parseInt(match[3]);

              let monthIndex = -1;
              for (const [key, value] of Object.entries(monthMap)) {
                if (monthStr === key || monthStr.startsWith(key.substring(0, 3))) {
                  monthIndex = value;
                  break;
                }
              }

              if (monthIndex >= 0 && day >= 1 && day <= 31 && year >= 1900 && year <= 2100) {
                const resultDate = new Date(year, monthIndex, day);
                console.log(`Parsed Month DD, YYYY format '${dateOnly}' to ${resultDate.toISOString().split('T')[0]} for ${context}`);
                return resultDate.toISOString().split('T')[0];
              }
            }

            // Try without year (e.g., "Sept 11")
            match = dateOnly.match(/^([a-zA-Z]{3,})\s+(\d{1,2})$/i);
            if (match) {
              const monthStr = match[1].toLowerCase();
              const day = parseInt(match[2]);

              let monthIndex = -1;
              for (const [key, value] of Object.entries(monthMap)) {
                if (monthStr === key || monthStr.startsWith(key.substring(0, 3))) {
                  monthIndex = value;
                  break;
                }
              }

              if (monthIndex >= 0 && day >= 1 && day <= 31) {
                const currentYear = new Date().getFullYear();
                const resultDate = new Date(currentYear, monthIndex, day);
                console.log(`Parsed Month DD format '${dateOnly}' to ${resultDate.toISOString().split('T')[0]} for ${context}`);
                return resultDate.toISOString().split('T')[0];
              }
            }
            return null;
          },

          // Parser 3: Full month name formats (e.g., "September 17, 2025", "17 September 2025")
          () => {
            const months = ['january', 'february', 'march', 'april', 'may', 'june',
                          'july', 'august', 'september', 'october', 'november', 'december'];

            // Try "Month DD, YYYY"
            let match = dateOnly.match(/^([a-zA-Z]+)\s+(\d{1,2}),?\s+(\d{4})$/i);
            if (match) {
              const monthStr = match[1].toLowerCase();
              const day = parseInt(match[2]);
              const year = parseInt(match[3]);
              const monthIndex = months.findIndex(m => monthStr.startsWith(m.substring(0, 3)));

              if (monthIndex >= 0 && day >= 1 && day <= 31) {
                const resultDate = new Date(year, monthIndex, day);
                return resultDate.toISOString().split('T')[0];
              }
            }

            // Try "DD Month YYYY"
            match = dateOnly.match(/^(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})$/i);
            if (match) {
              const day = parseInt(match[1]);
              const monthStr = match[2].toLowerCase();
              const year = parseInt(match[3]);
              const monthIndex = months.findIndex(m => monthStr.startsWith(m.substring(0, 3)));

              if (monthIndex >= 0 && day >= 1 && day <= 31) {
                const resultDate = new Date(year, monthIndex, day);
                return resultDate.toISOString().split('T')[0];
              }
            }
            return null;
          },

          // Parser 4: ISO format (YYYY-MM-DD)
          () => {
            const match = dateOnly.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
            if (match) {
              const year = parseInt(match[1]);
              const month = parseInt(match[2]);
              const day = parseInt(match[3]);

              if (year >= 1900 && year <= 2100 && month >= 1 && month <= 12 && day >= 1 && day <= 31) {
                const resultDate = new Date(year, month - 1, day);
                return resultDate.toISOString().split('T')[0];
              }
            }
            return null;
          },

          // Parser 5: US format (MM/DD/YYYY or M/D/YYYY)
          () => {
            const match = dateOnly.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
            if (match) {
              const month = parseInt(match[1]);
              const day = parseInt(match[2]);
              let year = parseInt(match[3]);

              // Handle 2-digit years
              if (year < 100) {
                year = year < 50 ? 2000 + year : 1900 + year;
              }

              if (month >= 1 && month <= 12 && day >= 1 && day <= 31 && year >= 1900 && year <= 2100) {
                const resultDate = new Date(year, month - 1, day);
                return resultDate.toISOString().split('T')[0];
              }
            }
            return null;
          },

          // Parser 6: European format (DD/MM/YYYY or D/M/YYYY)
          () => {
            const match = dateOnly.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
            if (match) {
              const day = parseInt(match[1]);
              const month = parseInt(match[2]);
              let year = parseInt(match[3]);

              // Handle 2-digit years
              if (year < 100) {
                year = year < 50 ? 2000 + year : 1900 + year;
              }

              // Use heuristic: if day > 12, it's likely DD/MM/YYYY
              if (day > 12 && month >= 1 && month <= 12 && year >= 1900 && year <= 2100) {
                const resultDate = new Date(year, month - 1, day);
                return resultDate.toISOString().split('T')[0];
              }
            }
            return null;
          },

          // Parser 7: Alternative dash formats (MM-DD-YYYY, DD-MM-YYYY, YYYY-MM-DD)
          () => {
            const match = dateOnly.match(/^(\d{1,4})-(\d{1,2})-(\d{1,4})$/);
            if (match) {
              const part1 = parseInt(match[1]);
              const part2 = parseInt(match[2]);
              const part3 = parseInt(match[3]);

              // Try YYYY-MM-DD
              if (part1 >= 1900 && part1 <= 2100) {
                if (part2 >= 1 && part2 <= 12 && part3 >= 1 && part3 <= 31) {
                  const resultDate = new Date(part1, part2 - 1, part3);
                  return resultDate.toISOString().split('T')[0];
                }
              }

              // Try MM-DD-YYYY
              if (part1 >= 1 && part1 <= 12 && part2 >= 1 && part2 <= 31 && part3 >= 1900 && part3 <= 2100) {
                const resultDate = new Date(part3, part1 - 1, part2);
                return resultDate.toISOString().split('T')[0];
              }

              // Try DD-MM-YYYY
              if (part1 >= 1 && part1 <= 31 && part2 >= 1 && part2 <= 12 && part3 >= 1900 && part3 <= 2100) {
                const resultDate = new Date(part3, part2 - 1, part1);
                return resultDate.toISOString().split('T')[0];
              }
            }
            return null;
          },

          // Parser 8: Native JavaScript Date parser (last resort)
          () => {
            try {
              const parsed = new Date(dateOnly);
              if (!isNaN(parsed.getTime())) {
                // Check if the date is reasonable (between 1900 and 2100)
                const year = parsed.getFullYear();
                if (year >= 1900 && year <= 2100) {
                  return parsed.toISOString().split('T')[0];
                }
              }
            } catch (e) {
              // Ignore parsing errors
            }
            return null;
          }
        ];

        // Try each parser in order
        for (const parser of parsers) {
          const result = parser();
          if (result) {
            return result;
          }
        }

        // If no parser worked, log warning and return current date
        console.warn(`Could not parse date string '${dateValue}' for ${context}, using current date as fallback`);
        return new Date().toISOString().split('T')[0];
      }

      // For any other type, log and return current date
      console.warn(`Unexpected date type ${typeof dateValue} with value '${dateValue}' for ${context}, using current date`);
      return new Date().toISOString().split('T')[0];

    } catch (error) {
      // Ultimate fallback - catch any error and return current date
      console.error(`Critical error parsing date for ${context}:`, error);
      console.error(`Date value was:`, dateValue);
      return new Date().toISOString().split('T')[0];
    }
  }

  /**
   * Helper: Format date - handles multiple date formats
   * Legacy function kept for backward compatibility
   */
  private formatDate(date: any): string {
    // Use the new bulletproof parser
    return this.parseExcelDate(date, 'formatDate');
  }

  /**
   * Helper: Get current week number - SAFE version that never throws
   */
  private getCurrentWeekNumber(): number {
    try {
      const now = new Date();
      const start = new Date(now.getFullYear(), 0, 1);
      const diff = now.getTime() - start.getTime();
      const oneWeek = 1000 * 60 * 60 * 24 * 7;
      const weekNum = Math.ceil(diff / oneWeek);

      // Validate result
      if (isNaN(weekNum) || weekNum < 1 || weekNum > 53) {
        console.warn(`Invalid week number calculated: ${weekNum}, using 1`);
        return 1;
      }

      return weekNum;
    } catch (error) {
      console.error('Error calculating week number:', error);
      return 1; // Safe fallback
    }
  }

  /**
   * Helper: Get week start date - SAFE version that never throws
   */
  private getWeekStart(): Date {
    try {
      const now = new Date();

      // Validate the date first
      if (isNaN(now.getTime())) {
        console.warn('Invalid current date, using fallback');
        return new Date(Date.now());
      }

      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1);
      const result = new Date(now.getFullYear(), now.getMonth(), diff);

      // Validate result
      if (isNaN(result.getTime())) {
        console.warn('Invalid week start calculated, using current date');
        return new Date();
      }

      return result;
    } catch (error) {
      console.error('Error calculating week start:', error);
      // Ultimate fallback - return a valid date no matter what
      try {
        return new Date();
      } catch {
        return new Date(Date.now());
      }
    }
  }

  /**
   * Helper: Get week end date - SAFE version that never throws
   */
  private getWeekEnd(): Date {
    try {
      const start = this.getWeekStart();

      // Validate start date
      if (isNaN(start.getTime())) {
        console.warn('Invalid week start for calculating end, using fallback');
        const now = new Date();
        return new Date(now.getTime() + 6 * 24 * 60 * 60 * 1000);
      }

      const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);

      // Validate result
      if (isNaN(end.getTime())) {
        console.warn('Invalid week end calculated, using current date + 6');
        const now = new Date();
        return new Date(now.getTime() + 6 * 24 * 60 * 60 * 1000);
      }

      return end;
    } catch (error) {
      console.error('Error calculating week end:', error);
      // Ultimate fallback - return a valid date no matter what
      try {
        const now = new Date();
        return new Date(now.getTime() + 6 * 24 * 60 * 60 * 1000);
      } catch {
        return new Date(Date.now() + 6 * 24 * 60 * 60 * 1000);
      }
    }
  }
}