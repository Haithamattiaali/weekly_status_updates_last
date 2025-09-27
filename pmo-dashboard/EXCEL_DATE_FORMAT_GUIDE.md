# Excel Template Date Format Guide

## Important: All dates MUST use ISO 8601 format (YYYY-MM-DD)

This PMO Dashboard application standardizes on ISO 8601 date format for consistency and to prevent parsing errors. All dates in your Excel files must follow this format.

## Required Date Format: YYYY-MM-DD

### Examples of CORRECT date formats:
- ✅ `2025-09-17` (September 17, 2025)
- ✅ `2025-10-01` (October 1, 2025)
- ✅ `2025-12-25` (December 25, 2025)

### Examples of INCORRECT formats (will cause errors):
- ❌ `17/09/2025` (DD/MM/YYYY)
- ❌ `09/17/2025` (MM/DD/YYYY)
- ❌ `15-Oct` (DD-Mon)
- ❌ `September 17, 2025` (Text format)
- ❌ `Sep 17, 2025` (Abbreviated text)

## Excel Template Structure

### Metadata/Headers Sheet
All dates in the metadata sheet must use ISO format:

```
Key                    | Value
-----------------------|-------------
Report Period Start    | 2025-09-17
Report Period End      | 2025-10-01
Week Number           | 38
Report Date           | 2025-09-27
Update Number         | 1
```

**Note:** The "Report Date" field is optional. If not provided, the system will automatically use today's date (the upload date).

### Milestones Sheet
The "Due Date" column must use ISO format:

```
Project    | Milestone           | Owner    | Due Date    | Status     | Workstream Update
-----------|-------------------|----------|-------------|------------|------------------
FarEye B2C | Phase 1 Launch    | John Doe | 2025-10-15  | On Track   | Development 80% complete
Al-Dawaa   | API Integration   | Jane Doe | 2025-11-01  | At Risk    | Pending vendor approval
```

## Tips for Excel Users

### Setting up Date Cells in Excel
1. Select the date cells
2. Right-click and choose "Format Cells"
3. Choose "Custom" category
4. Enter this format code: `yyyy-mm-dd`
5. Click OK

### Entering Dates
- Type dates as: `2025-09-17`
- Excel may auto-format them, but ensure they save as YYYY-MM-DD
- Always verify the format before saving the file

### Common Issues and Solutions

**Issue:** Excel auto-converts dates to regional format
**Solution:** Use the Custom format (yyyy-mm-dd) as described above

**Issue:** Dates appear as numbers (Excel serial dates)
**Solution:** Format cells as dates with yyyy-mm-dd format

**Issue:** "Invalid Date" error when uploading
**Solution:** Check that all dates follow YYYY-MM-DD format exactly

## Validation Checklist

Before uploading your Excel file, verify:

- [ ] All dates use YYYY-MM-DD format
- [ ] No dates use slashes (/) or text month names
- [ ] Report Period Start is in YYYY-MM-DD format
- [ ] Report Period End is in YYYY-MM-DD format
- [ ] All Milestone Due Dates are in YYYY-MM-DD format
- [ ] Date cells are not formatted as text (should be date type)

## Example Valid Excel Data

### Valid Metadata
```
Report Period Start: 2025-09-17
Report Period End: 2025-10-01
Week Number: 38
Update Number: 1
```

### Valid Milestone Dates
```
Due Date: 2025-10-15
Due Date: 2025-11-01
Due Date: 2025-12-31
```

## Support

If you encounter date parsing errors:
1. First, verify all dates follow YYYY-MM-DD format
2. Check that date cells are not formatted as text
3. Ensure no extra spaces before/after dates
4. Try re-entering dates in the correct format

Remember: ISO 8601 format (YYYY-MM-DD) is the international standard and ensures consistency across all systems and regions.