# PMO Dashboard - Excel Upload Test Instructions

## Test Objective
Verify that the PMO Dashboard can successfully upload and parse the Excel file with the exact structure from your template.

## Setup Complete ✅
The following fixes have been applied:

### 1. Excel Service Updates
- **Status normalization**: Now handles 'green', 'amber', 'red' values
- **Trend normalization**: Now handles 'up', 'down', 'flat' values
- **Milestone status**: Added support for 'At Risk' status
- **Date parsing**: Enhanced to handle formats like "15-Aug", "Sept 11", "Sept 17, 2025"

### 2. Mock Data Updates
Aligned mock data with actual Excel structure:
- Project names match (FarEye B2B Transportation, Warehouse Automation Ph2, etc.)
- Highlights/Lowlights use short project names (FarEye, Digital, Portal, etc.)
- Milestones match the real data from Excel

### 3. Key Normalizations
The service now handles the Excel's exact column names:
- **STATUS sheet**: `project`, `statusColor`, `trend`, `manager`, `nextMilestone`
- **HIGHLIGHTS/LOWLIGHTS**: `project`, `description` (with `order` field)
- **MILESTONES**: `project`, `milestone`, `owner`, `dueDate`, `statusBadge`, `workstreamUpdate`
- **HEADERS**: Key-Value pairs for metadata

## Manual Test Steps

### Step 1: Access the Dashboard
1. Open your browser
2. Navigate to http://localhost:3000
3. The dashboard should load with mock data

### Step 2: Upload Excel File
1. Click the **"Import Excel"** button in the top navigation
2. Select your Excel file: `/Volumes/H SSD/my_apps/weekly_reports/proceed_portfolio_template_2025-09-22-2.xlsx`
3. Click "Open" or "Choose" to upload

### Step 3: Verify Data Display
Check that the following data appears correctly:

#### Projects Section
✅ Should show 5 projects:
- FarEye B2B Transportation (Amber, ↓)
- Warehouse Automation Ph2 (Green, ↑)
- Digital Transformation (Red, ↓)
- Customer Portal Upgrade (Amber, →)
- Supply Chain Optimization (Green, →)

#### Highlights Section
✅ Should show 5 highlights with projects: FarEye, Warehouse, Supply Chain, Digital, Portal

#### Lowlights Section
✅ Should show 5 lowlights with projects: FarEye, Digital (2x), Portal, FarEye

#### Milestones Section
✅ Should show 16 milestones including:
- Digital Trans milestones (Requirements, Platform Selection, etc.)
- FarEye B2B milestones (Sprint 1 Demo, Sprint 2 Demo, etc.)

#### Dates
✅ Period dates should display correctly:
- Start: Sept 11 → Should parse to 2025-09-11
- End: Sept 17, 2025 → Should parse to 2025-09-17

## Expected Results
- ✅ No errors in console
- ✅ All data displays correctly
- ✅ Status colors render properly (Green/Amber/Red)
- ✅ Trends show correct arrows (↑/→/↓)
- ✅ Dates are formatted correctly
- ✅ Milestone statuses show correctly (Completed, At Risk, Pending, etc.)

## Troubleshooting

### If Upload Fails:
1. Check browser console (F12) for errors
2. Look for "Invalid Date" errors → Date parsing issue
3. Look for "Missing column" errors → Column name mismatch
4. Look for "Failed to parse" → General parsing issue

### Common Issues Fixed:
- ✅ "Invalid Date" errors - Fixed with enhanced date parser
- ✅ Status/Trend not showing - Fixed with normalizers
- ✅ Milestone status "At Risk" - Added to valid statuses
- ✅ Case sensitivity - All normalizers handle case variations

## Files Modified
1. `/src/services/excel.service.ts` - Enhanced parsing and normalization
2. `/src/services/mock.data.ts` - Updated to match real data structure
3. `/src/core/contracts/IPortfolioData.ts` - Interfaces remain compatible

## Next Steps
If everything works:
1. The dashboard is ready for production use
2. You can upload any Excel file following the same structure
3. Export functionality will generate files in the same format

If issues persist:
1. Check the browser console for specific errors
2. Review the `/analyze_excel.py` output for structure details
3. The service logs will show which field caused parsing issues