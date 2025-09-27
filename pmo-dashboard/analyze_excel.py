#!/usr/bin/env python3
"""
Analyze the Excel file structure to understand all sheets and columns
"""

import pandas as pd
import json
from datetime import datetime

def analyze_excel(filepath):
    """Analyze Excel file structure and content"""

    print("=" * 80)
    print(f"ANALYZING EXCEL FILE: {filepath}")
    print("=" * 80)

    # Read all sheets
    excel_file = pd.ExcelFile(filepath)

    analysis = {
        "file": filepath,
        "sheets": {},
        "summary": {
            "total_sheets": len(excel_file.sheet_names),
            "sheet_names": excel_file.sheet_names
        }
    }

    print(f"\nFound {len(excel_file.sheet_names)} sheets: {excel_file.sheet_names}")
    print("\n" + "=" * 80)

    # Analyze each sheet
    for sheet_name in excel_file.sheet_names:
        print(f"\nSHEET: '{sheet_name}'")
        print("-" * 40)

        # Read the sheet
        df = pd.read_excel(filepath, sheet_name=sheet_name)

        sheet_info = {
            "name": sheet_name,
            "rows": len(df),
            "columns": list(df.columns),
            "column_types": {},
            "sample_data": {},
            "null_counts": {},
            "unique_values": {}
        }

        print(f"  Dimensions: {len(df)} rows × {len(df.columns)} columns")
        print(f"  Columns: {list(df.columns)}")

        # Analyze each column
        for col in df.columns:
            # Get column info
            sheet_info["column_types"][col] = str(df[col].dtype)
            sheet_info["null_counts"][col] = int(df[col].isna().sum())

            # Get unique values (for small sets)
            unique_vals = df[col].dropna().unique()
            if len(unique_vals) <= 10:
                # Convert to JSON-serializable format
                if pd.api.types.is_datetime64_any_dtype(df[col]):
                    sheet_info["unique_values"][col] = [str(v) for v in unique_vals]
                else:
                    sheet_info["unique_values"][col] = [str(v) for v in unique_vals]
            else:
                sheet_info["unique_values"][col] = f"{len(unique_vals)} unique values"

            # Get sample data
            non_null = df[col].dropna()
            if len(non_null) > 0:
                sample = non_null.iloc[0]
                if pd.api.types.is_datetime64_any_dtype(df[col]):
                    sheet_info["sample_data"][col] = str(sample)
                else:
                    sheet_info["sample_data"][col] = str(sample)
            else:
                sheet_info["sample_data"][col] = None

        # Show sample rows
        print("\n  Sample Data (first 3 rows):")
        if len(df) > 0:
            print(df.head(3).to_string(index=False))
        else:
            print("    (No data)")

        # Special analysis for specific sheets
        if sheet_name.upper() in ['HEADERS', 'METADATA', 'HEADER']:
            print("\n  METADATA/HEADERS Analysis:")
            for idx, row in df.iterrows():
                print(f"    {row.to_dict()}")

        if sheet_name.upper() in ['STATUS', 'PROJECTS']:
            print("\n  PROJECT STATUS Fields:")
            for col in df.columns:
                print(f"    - {col}: {sheet_info['column_types'][col]} (nulls: {sheet_info['null_counts'][col]})")

        if sheet_name.upper() in ['MILESTONES', 'MILESTONE']:
            print("\n  MILESTONES Fields:")
            for col in df.columns:
                print(f"    - {col}: {sheet_info['column_types'][col]} (nulls: {sheet_info['null_counts'][col]})")
                if 'date' in col.lower() or 'due' in col.lower():
                    print(f"      Sample dates: {sheet_info['sample_data'].get(col, 'N/A')}")

        analysis["sheets"][sheet_name] = sheet_info

    # Generate mapping recommendations
    print("\n" + "=" * 80)
    print("RECOMMENDED FIELD MAPPINGS")
    print("=" * 80)

    mappings = generate_mappings(analysis)

    for sheet, mapping in mappings.items():
        print(f"\n{sheet}:")
        for app_field, excel_field in mapping.items():
            print(f"  {app_field} → {excel_field}")

    # Save analysis to JSON
    output_file = filepath.replace('.xlsx', '_analysis.json')
    with open(output_file, 'w') as f:
        json.dump(analysis, f, indent=2, default=str)

    print(f"\n✓ Full analysis saved to: {output_file}")

    return analysis, mappings

def generate_mappings(analysis):
    """Generate field mappings based on analysis"""
    mappings = {}

    for sheet_name, sheet_info in analysis["sheets"].items():
        sheet_upper = sheet_name.upper()
        columns = sheet_info["columns"]

        if sheet_upper in ['STATUS', 'PROJECTS']:
            mappings["Projects"] = {
                "Project Name": find_column(columns, ['project', 'name', 'project name']),
                "Status": find_column(columns, ['status', 'rag', 'color']),
                "Trend": find_column(columns, ['trend', 'direction', 'arrow']),
                "Project Manager": find_column(columns, ['manager', 'pm', 'lead', 'owner']),
                "Next Milestone": find_column(columns, ['next', 'milestone', 'upcoming'])
            }

        elif sheet_upper in ['HIGHLIGHTS', 'HIGHLIGHT']:
            mappings["Highlights"] = {
                "Project": find_column(columns, ['project', 'name']),
                "Highlight": find_column(columns, ['highlight', 'description', 'text'])
            }

        elif sheet_upper in ['LOWLIGHTS', 'LOWLIGHT', 'ISSUES']:
            mappings["Lowlights"] = {
                "Project": find_column(columns, ['project', 'name']),
                "Issue": find_column(columns, ['issue', 'lowlight', 'risk', 'description']),
                "Impact": find_column(columns, ['impact', 'severity', 'level'])
            }

        elif sheet_upper in ['MILESTONES', 'MILESTONE']:
            mappings["Milestones"] = {
                "Project": find_column(columns, ['project', 'name']),
                "Milestone": find_column(columns, ['milestone', 'description', 'deliverable']),
                "Owner": find_column(columns, ['owner', 'responsible', 'lead']),
                "Due Date": find_column(columns, ['due', 'date', 'target', 'deadline']),
                "Status": find_column(columns, ['status', 'state', 'progress']),
                "Workstream Update": find_column(columns, ['update', 'notes', 'comment', 'workstream'])
            }

        elif sheet_upper in ['HEADERS', 'METADATA', 'HEADER']:
            # This is a key-value sheet
            mappings["Metadata"] = {
                "Period Start": "from Key-Value pairs",
                "Period End": "from Key-Value pairs",
                "Update Number": "from Key-Value pairs"
            }

    return mappings

def find_column(columns, keywords):
    """Find the best matching column for given keywords"""
    columns_lower = [col.lower() for col in columns]

    # First try exact match
    for keyword in keywords:
        for i, col in enumerate(columns_lower):
            if keyword.lower() == col:
                return columns[i]

    # Then try contains
    for keyword in keywords:
        for i, col in enumerate(columns_lower):
            if keyword.lower() in col:
                return columns[i]

    # Return first column if no match
    return columns[0] if columns else None

if __name__ == "__main__":
    filepath = "/Volumes/H SSD/my_apps/weekly_reports/proceed_portfolio_template_2025-09-22-2.xlsx"

    try:
        analysis, mappings = analyze_excel(filepath)

        print("\n" + "=" * 80)
        print("ANALYSIS COMPLETE")
        print("=" * 80)

    except Exception as e:
        print(f"\n❌ Error analyzing file: {e}")
        import traceback
        traceback.print_exc()