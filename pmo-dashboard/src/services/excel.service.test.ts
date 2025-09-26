/**
 * Integration test for Excel Service
 * Tests the bulletproof date parser with various date formats
 */

import { ExcelService } from './excel.service';
import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';

describe('ExcelService Date Parser', () => {
  const service = new ExcelService();

  describe('parseExcelDate', () => {
    // Access private method for testing
    const parseDate = (service as any).parseExcelDate.bind(service);

    it('should parse DD-Mon format dates', () => {
      expect(parseDate('15-Aug', 'test')).toMatch(/2025-08-15/);
      expect(parseDate('01-Sep', 'test')).toMatch(/2025-09-01/);
      expect(parseDate('02-Sep', 'test')).toMatch(/2025-09-02/);
      expect(parseDate('20-Sep', 'test')).toMatch(/2025-09-20/);
      expect(parseDate('30-Sep', 'test')).toMatch(/2025-09-30/);
    });

    it('should parse Month DD format dates', () => {
      expect(parseDate('Sept 11', 'test')).toMatch(/2025-09-11/);
      expect(parseDate('Sept 3', 'test')).toMatch(/2025-09-03/);
      expect(parseDate('Sep 15', 'test')).toMatch(/2025-09-15/);
    });

    it('should parse Month DD, YYYY format dates', () => {
      expect(parseDate('Sept 17, 2025', 'test')).toBe('2025-09-17');
      expect(parseDate('Sept 10, 2025', 'test')).toBe('2025-09-10');
      expect(parseDate('September 17, 2025', 'test')).toBe('2025-09-17');
    });

    it('should handle null/undefined/empty values', () => {
      const today = new Date().toISOString().split('T')[0];
      expect(parseDate(null, 'test')).toBe(today);
      expect(parseDate(undefined, 'test')).toBe(today);
      expect(parseDate('', 'test')).toBe(today);
    });

    it('should handle Date objects', () => {
      const date = new Date('2025-09-15');
      expect(parseDate(date, 'test')).toBe('2025-09-15');
    });

    it('should handle Excel serial numbers', () => {
      // Excel serial 44196 = January 1, 2021
      expect(parseDate(44196, 'test')).toMatch(/2021-01-01/);
      // Excel serial 45000 = some date in 2023
      expect(parseDate(45000, 'test')).toMatch(/2023/);
    });

    it('should never throw errors', () => {
      const testCases = [
        'invalid-date',
        'not a date',
        '12345',
        {},
        [],
        NaN,
        Infinity,
        -1,
        'Sept 32, 2025', // Invalid day
        'Foo 15, 2025',  // Invalid month
      ];

      testCases.forEach(testCase => {
        expect(() => parseDate(testCase, 'test')).not.toThrow();
        const result = parseDate(testCase, 'test');
        expect(result).toBeTruthy();
        expect(result).toMatch(/\d{4}-\d{2}-\d{2}/);
      });
    });
  });

  describe('parseExcel - Real Excel File', () => {
    it('should successfully parse the actual Excel file', async () => {
      const filePath = '/Volumes/H SSD/my_apps/weekly_reports/proceed_portfolio_template_2025-09-22-2.xlsx';

      if (!fs.existsSync(filePath)) {
        console.log('Skipping real file test - file not found');
        return;
      }

      const fileBuffer = fs.readFileSync(filePath);
      const file = new File([fileBuffer], 'test.xlsx', {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });

      const result = await service.parseExcel(file);

      // Check that parsing succeeded
      expect(result).toBeDefined();
      expect(result.projects).toBeDefined();
      expect(result.milestones).toBeDefined();
      expect(result.metadata).toBeDefined();

      // Check that dates were parsed
      result.milestones.forEach((milestone, index) => {
        expect(milestone['Due Date']).toBeTruthy();
        expect(milestone['Due Date']).toMatch(/\d{4}-\d{2}-\d{2}/);
        console.log(`Milestone ${index + 1} Due Date: ${milestone['Due Date']}`);
      });

      // Check metadata dates
      expect(result.metadata['Report Period Start']).toBeTruthy();
      expect(result.metadata['Report Period End']).toBeTruthy();
      expect(result.metadata['Report Date']).toBeTruthy();

      console.log('Metadata dates:', {
        start: result.metadata['Report Period Start'],
        end: result.metadata['Report Period End'],
        report: result.metadata['Report Date'],
      });
    });
  });
});

// Run a quick test if executed directly
if (require.main === module) {
  console.log('\n=== Running Excel Service Date Parser Tests ===\n');

  const service = new ExcelService();
  const parseDate = (service as any).parseExcelDate.bind(service);

  const testCases = [
    '15-Aug',
    '01-Sep',
    '02-Sep',
    'Sept 11',
    'Sept 17, 2025',
    'September 17, 2025',
    null,
    '',
    new Date('2025-09-15'),
  ];

  testCases.forEach(testCase => {
    try {
      const result = parseDate(testCase, 'test');
      console.log(`✓ "${testCase}" => "${result}"`);
    } catch (error) {
      console.error(`✗ "${testCase}" => ERROR:`, error instanceof Error ? error.message : error);
    }
  });

  console.log('\n=== Tests Complete ===\n');
}