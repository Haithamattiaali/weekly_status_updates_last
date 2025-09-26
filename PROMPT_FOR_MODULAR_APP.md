# PMO Dashboard Modular Application - Complete Build Specification

## Project Overview
Transform a monolithic HTML dashboard into a production-ready, modular full-stack application with React frontend (Netlify) and Supabase backend. The application must maintain 100% visual fidelity while implementing enterprise-grade architecture.

## Current State Analysis
- **Original Dashboard**: `fareye-b2b-project-update-enhanced.html` (1971 lines)
- **Data Model**: Excel template with portfolio project tracking
- **Core Features**: Weekly status reports, RAG indicators, milestone tracking, Excel import/export
- **Visual Design**: PROCEED PMO branding with specific color scheme (#9e1f63, #721548, #e05e3d)

## Architecture Requirements

### 1. Frontend Module Structure (React + TypeScript)
```
src/
├── core/
│   ├── orchestrators/
│   │   ├── DashboardOrchestrator.ts     # Central state management
│   │   ├── NavigationOrchestrator.ts    # Week navigation control
│   │   └── DataSyncOrchestrator.ts      # Backend synchronization
│   ├── contracts/
│   │   ├── IPortfolioData.ts            # Data interfaces
│   │   ├── IProjectStatus.ts            # Status contracts
│   │   └── IMilestone.ts                # Milestone interfaces
│   └── state/
│       └── PortfolioStore.ts            # Global state management
│
├── modules/
│   ├── pmo-header/
│   │   ├── index.tsx                    # Module export
│   │   ├── PMOHeader.tsx                # Main component
│   │   ├── PMOBadge.tsx                 # Badge components
│   │   ├── contracts.ts                 # Module interfaces
│   │   └── styles.module.css            # Scoped styles
│   │
│   ├── dashboard-header/
│   │   ├── index.tsx
│   │   ├── DashboardHeader.tsx          # Title and metadata
│   │   ├── PeriodDisplay.tsx            # Week period display
│   │   ├── ReportMetadata.tsx           # Report generation info
│   │   └── styles.module.css
│   │
│   ├── status-table/
│   │   ├── index.tsx
│   │   ├── StatusTable.tsx              # Project status grid
│   │   ├── StatusIndicator.tsx          # RAG indicators
│   │   ├── TrendArrow.tsx               # Trend visualization
│   │   └── styles.module.css
│   │
│   ├── highlights-lowlights/
│   │   ├── index.tsx
│   │   ├── HighlightsGrid.tsx           # Two-column layout
│   │   ├── HighlightItem.tsx            # Individual items
│   │   └── styles.module.css
│   │
│   ├── milestones-table/
│   │   ├── index.tsx
│   │   ├── MilestonesTable.tsx          # Milestone grid
│   │   ├── MilestoneRow.tsx             # Row component
│   │   ├── StatusBadge.tsx              # Status badges
│   │   └── styles.module.css
│   │
│   ├── navigation/
│   │   ├── index.tsx
│   │   ├── FloatingNavPanel.tsx         # Side navigation
│   │   ├── WeekNavigator.tsx            # Previous/Next/Latest
│   │   ├── WeekIndicator.tsx            # Current week display
│   │   └── styles.module.css
│   │
│   └── excel-handler/
│       ├── index.tsx
│       ├── ExcelUploader.tsx            # Upload component
│       ├── ExcelDownloader.tsx          # Download component
│       ├── TemplateGenerator.ts         # Excel template creation
│       └── ExcelParser.ts               # XLSX parsing logic
│
└── services/
    ├── portfolio.service.ts              # Portfolio CRUD operations
    ├── excel.service.ts                  # Excel processing
    ├── navigation.service.ts             # Version management
    ├── rag-evaluator.service.ts         # Status calculations
    └── supabase.client.ts               # Supabase initialization
```

### 2. Backend Structure (Supabase)

#### Database Schema
```sql
-- Portfolio versions table
CREATE TABLE portfolio_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    week_number INTEGER NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    report_date DATE NOT NULL,
    update_number INTEGER,
    portfolio_name TEXT DEFAULT 'Enterprise Projects Portfolio',
    notes TEXT
);

-- Project status tracking
CREATE TABLE project_status (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    version_id UUID REFERENCES portfolio_versions(id) ON DELETE CASCADE,
    project_name TEXT NOT NULL,
    status TEXT CHECK (status IN ('Green', 'Amber', 'Red')),
    trend TEXT CHECK (trend IN ('↑', '→', '↓')),
    manager TEXT,
    next_milestone TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Highlights tracking
CREATE TABLE highlights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    version_id UUID REFERENCES portfolio_versions(id) ON DELETE CASCADE,
    project TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Lowlights tracking
CREATE TABLE lowlights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    version_id UUID REFERENCES portfolio_versions(id) ON DELETE CASCADE,
    project TEXT NOT NULL,
    description TEXT NOT NULL,
    severity TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Milestones tracking
CREATE TABLE milestones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    version_id UUID REFERENCES portfolio_versions(id) ON DELETE CASCADE,
    project TEXT NOT NULL,
    milestone TEXT NOT NULL,
    owner TEXT,
    due_date DATE,
    status TEXT,
    workstream_update TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX idx_version_created ON portfolio_versions(created_at DESC);
CREATE INDEX idx_status_version ON project_status(version_id);
CREATE INDEX idx_highlights_version ON highlights(version_id);
CREATE INDEX idx_lowlights_version ON lowlights(version_id);
CREATE INDEX idx_milestones_version ON milestones(version_id);
```

#### Edge Functions
```typescript
// supabase/functions/excel-upload/index.ts
export async function processExcelUpload(file: File): Promise<PortfolioData> {
    // Parse Excel file
    // Validate data structure
    // Transform to domain model
    // Insert into database
    // Return processed data
}

// supabase/functions/excel-template/index.ts
export async function generateExcelTemplate(): Promise<Blob> {
    // Create Excel workbook
    // Add sheets for each data type
    // Add validation rules
    // Return Excel file
}

// supabase/functions/rag-evaluator/index.ts
export async function evaluateProjectStatus(metrics: ProjectMetrics): Promise<RAGStatus> {
    // Calculate SPI/CPI
    // Evaluate against thresholds
    // Return RAG status with trend
}
```

### 3. Visual Specifications (CRITICAL - Must be 100% identical)

#### Color Palette
```css
:root {
    --pmo-primary: #9e1f63;           /* Primary brand color */
    --pmo-dark: #721548;              /* Dark brand variant */
    --pmo-accent: #e05e3d;            /* Accent orange */
    --pmo-bg-light: #f2f2f4;          /* Light background */
    --pmo-bg-dark: #424046;           /* Dark sections */
    --pmo-text-dark: #2d2d2d;         /* Primary text */
    --pmo-text-light: #e2e1e6;        /* Light text on dark */
    --pmo-border: #e2e1e6;            /* Border color */
}
```

#### Typography
```css
/* Import fonts */
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700&family=Open+Sans:wght@400;600&display=swap');

/* Font assignments */
.heading { font-family: 'Montserrat', sans-serif; }
.body-text { font-family: 'Open Sans', sans-serif; }
```

#### Key Gradients
```css
/* PMO Header gradient */
background: linear-gradient(135deg, #9e1f63 0%, #721548 100%);

/* Body background */
background: linear-gradient(135deg, #f2f2f4 0%, #e2e1e6 100%);

/* Dark header sections */
background: linear-gradient(135deg, #424046 0%, #2d2d2d 100%);
```

#### Critical Measurements
- Container max-width: 1200px
- Border radius: 12px (container), 8px (cards), 4px (badges)
- Box shadow: 0 10px 30px rgba(66, 64, 70, 0.15)
- Transition duration: 300ms (all animations)
- Header height: 260px minimum
- Section margins: 35px
- Table padding: 12px (header), 10px (cells)

### 4. Service Layer Implementations

#### Portfolio Service
```typescript
class PortfolioService {
    async getCurrentVersion(): Promise<PortfolioVersion>
    async getVersionHistory(limit: number): Promise<PortfolioVersion[]>
    async createVersion(data: PortfolioData): Promise<PortfolioVersion>
    async updateVersion(id: string, data: Partial<PortfolioData>): Promise<void>
}
```

#### Excel Service
```typescript
class ExcelService {
    async parseExcel(file: File): Promise<ParsedData>
    async validateData(data: ParsedData): Promise<ValidationResult>
    async generateTemplate(): Promise<Blob>
    async exportToExcel(data: PortfolioData): Promise<Blob>
}
```

#### Navigation Service
```typescript
class NavigationService {
    async loadVersion(versionId: string): Promise<VersionData>
    async navigateToPrevious(): Promise<VersionData>
    async navigateToNext(): Promise<VersionData>
    async navigateToLatest(): Promise<VersionData>
}
```

### 5. Implementation Steps

1. **Initialize Project Structure**
   - Create React app with TypeScript
   - Configure Netlify deployment
   - Setup Supabase project
   - Install dependencies (react, typescript, @supabase/supabase-js, xlsx, d3)

2. **Build Core Infrastructure**
   - Implement Supabase client configuration
   - Create database schema and RLS policies
   - Setup Edge Functions for Excel processing
   - Implement core orchestrators and state management

3. **Develop UI Modules**
   - Build each module in isolation with Storybook
   - Ensure pixel-perfect styling matches original
   - Implement responsive behavior
   - Add keyboard navigation (Arrow keys, Ctrl+Shift+E)

4. **Integrate Services**
   - Connect frontend to Supabase
   - Implement Excel upload/download flows
   - Setup real-time subscriptions for data updates
   - Add error handling and loading states

5. **Testing & Validation**
   - Visual regression testing against original
   - Excel import/export validation
   - Performance testing (< 200ms response times)
   - Accessibility compliance

### 6. Data Flow Architecture

```mermaid
graph TD
    A[User Upload Excel] --> B[Excel Service Parser]
    B --> C[Validation Layer]
    C --> D[Transform to Domain Model]
    D --> E[Supabase Edge Function]
    E --> F[Database Insert]
    F --> G[Real-time Update]
    G --> H[Frontend Orchestrator]
    H --> I[Update UI Modules]

    J[User Navigate Week] --> K[Navigation Service]
    K --> L[Load Version from DB]
    L --> H
```

### 7. Deployment Configuration

#### Netlify (netlify.toml)
```toml
[build]
  command = "npm run build"
  publish = "build"

[build.environment]
  REACT_APP_SUPABASE_URL = "YOUR_SUPABASE_URL"
  REACT_APP_SUPABASE_ANON_KEY = "YOUR_ANON_KEY"

[[redirects]]
  from = "/api/*"
  to = "https://YOUR_PROJECT.supabase.co/functions/v1/:splat"
  status = 200
```

#### Environment Variables
```env
# .env.local
REACT_APP_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
REACT_APP_SUPABASE_ANON_KEY=YOUR_ANON_KEY
REACT_APP_ENABLE_EXCEL_CONTROLS=false
```

### 8. Critical Success Criteria

- [ ] Visual output is 100% identical to original (verified by pixel comparison)
- [ ] All Excel upload/download functionality works correctly
- [ ] Week navigation loads historical versions smoothly (< 300ms)
- [ ] RAG status calculations match original algorithm
- [ ] No hardcoded data - everything from database
- [ ] Keyboard shortcuts functional (Ctrl+Shift+E, Arrow keys)
- [ ] Module cohesion > 0.8, coupling < 0.3
- [ ] Zero console errors or warnings
- [ ] Responsive design maintained
- [ ] Accessibility standards met (WCAG 2.1 AA)

## Development Notes

1. **Start with visual fidelity** - Use the original HTML as the absolute reference
2. **Preserve ALL animations** - 300ms transitions are critical for UX
3. **Maintain exact spacing** - Use developer tools to measure original padding/margins
4. **Test Excel processing thoroughly** - Include edge cases and malformed data
5. **Implement proper error handling** - User should never see raw errors
6. **Use TypeScript strictly** - No 'any' types, full type coverage
7. **Follow React best practices** - Hooks, functional components, proper state management
8. **Optimize for performance** - Lazy loading, code splitting, memoization where needed

## Excel Data Model Structure

Based on the template file, the Excel should have these sheets:
1. **Projects** - Project name, status, manager, current milestone
2. **Highlights** - Project, description, week number
3. **Lowlights** - Project, description, severity, week number
4. **Milestones** - Project, milestone, owner, due date, status, workstream update
5. **Metadata** - Report period, week number, generated date

## Final Implementation Checklist

- [ ] Database schema created in Supabase
- [ ] All UI modules built and styled
- [ ] Excel upload/download functional
- [ ] Week navigation implemented
- [ ] RAG evaluation algorithm working
- [ ] Visual comparison shows 0% difference
- [ ] Deployed to Netlify successfully
- [ ] Performance metrics met
- [ ] Documentation complete
- [ ] Error handling comprehensive

**IMPORTANT**: The visual output must be EXACTLY identical to the original HTML. Not even a single pixel or color shade can differ. Use browser developer tools to extract exact measurements and compare side-by-side during development.