/**
 * Test script to debug Excel parsing directly in the browser
 * Import this in App.tsx temporarily to test
 */

import { ExcelService } from './services/excel.service';

export async function testExcelParsing() {
  console.log('==================== Excel Parse Test ====================');

  // Create a test file
  const testFilePath = '/Volumes/H SSD/my_apps/weekly_reports/proceed_portfolio_template_2025-09-22-2.xlsx';

  try {
    // Fetch the file
    const response = await fetch(testFilePath);
    const blob = await response.blob();
    const file = new File([blob], 'test.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });

    console.log('Test file created:', file.name, file.size, 'bytes');

    // Test the parser
    const excelService = new ExcelService();
    console.log('Starting parseExcel...');

    const result = await excelService.parseExcel(file);

    console.log('✅ SUCCESS! File parsed without errors');
    console.log('Result:', result);
    console.log('Projects:', result.projects.length);
    console.log('Metadata:', result.metadata);

    return result;
  } catch (error) {
    console.error('❌ FAILED! Error during parsing:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Stack trace:', error.stack);
    }
    throw error;
  }
}

// Auto-run on import for testing
if (typeof window !== 'undefined') {
  (window as any).testExcelParsing = testExcelParsing;
  console.log('Test function available: window.testExcelParsing()');
}