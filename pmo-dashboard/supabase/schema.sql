/**
 * Supabase Database Schema for PMO Dashboard
 * Run this script in your Supabase SQL editor to set up the database
 */

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Portfolio versions table
CREATE TABLE IF NOT EXISTS portfolio_versions (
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
CREATE TABLE IF NOT EXISTS project_status (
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
CREATE TABLE IF NOT EXISTS highlights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    version_id UUID REFERENCES portfolio_versions(id) ON DELETE CASCADE,
    project TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Lowlights tracking
CREATE TABLE IF NOT EXISTS lowlights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    version_id UUID REFERENCES portfolio_versions(id) ON DELETE CASCADE,
    project TEXT NOT NULL,
    description TEXT NOT NULL,
    severity TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Milestones tracking
CREATE TABLE IF NOT EXISTS milestones (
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
CREATE INDEX IF NOT EXISTS idx_version_created ON portfolio_versions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_status_version ON project_status(version_id);
CREATE INDEX IF NOT EXISTS idx_highlights_version ON highlights(version_id);
CREATE INDEX IF NOT EXISTS idx_lowlights_version ON lowlights(version_id);
CREATE INDEX IF NOT EXISTS idx_milestones_version ON milestones(version_id);

-- Row Level Security (RLS) Policies
ALTER TABLE portfolio_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE highlights ENABLE ROW LEVEL SECURITY;
ALTER TABLE lowlights ENABLE ROW LEVEL SECURITY;
ALTER TABLE milestones ENABLE ROW LEVEL SECURITY;

-- Create policies (allowing public read access for now - adjust as needed)
CREATE POLICY "Enable read access for all users" ON portfolio_versions
    FOR SELECT USING (true);

CREATE POLICY "Enable read access for all users" ON project_status
    FOR SELECT USING (true);

CREATE POLICY "Enable read access for all users" ON highlights
    FOR SELECT USING (true);

CREATE POLICY "Enable read access for all users" ON lowlights
    FOR SELECT USING (true);

CREATE POLICY "Enable read access for all users" ON milestones
    FOR SELECT USING (true);

-- Insert sample data for initial testing
INSERT INTO portfolio_versions (
    week_number,
    period_start,
    period_end,
    report_date,
    update_number,
    portfolio_name
) VALUES (
    37,
    '2025-09-11',
    '2025-09-17',
    '2025-09-17',
    3,
    'Enterprise Projects Portfolio'
) RETURNING id;

-- Note: After running this, you'll need to:
-- 1. Copy the returned ID from above
-- 2. Replace 'YOUR_VERSION_ID' in the following inserts with that ID

/*
-- Sample project statuses (uncomment and replace YOUR_VERSION_ID)
INSERT INTO project_status (version_id, project_name, status, trend, manager, next_milestone) VALUES
('YOUR_VERSION_ID', 'FarEye B2B Transportation', 'Amber', '↓', 'Syed Zeeshan Mustafa', 'UAT Completion (Sept 30)'),
('YOUR_VERSION_ID', 'FarEye B2C Mobility', 'Green', '↑', 'Ahmed Hassan', 'Phase 2 Deployment (Oct 15)'),
('YOUR_VERSION_ID', 'Al-Dawaa Integration Platform', 'Red', '→', 'Sarah Mitchell', 'Critical Bug Fixes (Sept 20)'),
('YOUR_VERSION_ID', 'Supply Chain Optimization', 'Green', '↑', 'Rajesh Kumar', 'Go-Live Preparation (Oct 1)');

-- Sample highlights (uncomment and replace YOUR_VERSION_ID)
INSERT INTO highlights (version_id, project, description, category) VALUES
('YOUR_VERSION_ID', 'FarEye B2C', 'Successfully completed performance testing with 99.9% uptime achieved', 'Technical Achievement'),
('YOUR_VERSION_ID', 'Supply Chain', 'Secured executive approval for Phase 3 expansion budget', 'Business Milestone');

-- Sample lowlights (uncomment and replace YOUR_VERSION_ID)
INSERT INTO lowlights (version_id, project, description, severity) VALUES
('YOUR_VERSION_ID', 'Al-Dawaa Integration', 'Critical API integration issues causing 48-hour delay', 'High'),
('YOUR_VERSION_ID', 'FarEye B2B', 'UAT feedback requires significant UI redesign', 'Medium');

-- Sample milestones (uncomment and replace YOUR_VERSION_ID)
INSERT INTO milestones (version_id, project, milestone, owner, due_date, status, workstream_update) VALUES
('YOUR_VERSION_ID', 'FarEye B2B Transportation', 'UAT Environment Setup', 'Technical Team Lead', '2025-09-25', 'In Progress', 'Environment configured, awaiting data migration'),
('YOUR_VERSION_ID', 'FarEye B2C Mobility', 'Performance Optimization', 'DevOps Team', '2025-10-05', 'Completed', 'All performance benchmarks exceeded');
*/