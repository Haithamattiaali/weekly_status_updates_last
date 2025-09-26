/**
 * Mock Data Service
 * Realistic production-like data for development and testing
 */

import { IPortfolioData } from '../core/contracts/IPortfolioData';

// Generate realistic dates
const now = new Date();
const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

export const mockPortfolioData: IPortfolioData = {
  version: {
    id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
    created_at: weekAgo.toISOString(),
    week_number: 37,
    year: 2025,
    period_start: '2025-09-11',
    period_end: '2025-09-17',
    report_date: '2025-09-17',
    update_number: 3,
    portfolio_name: 'Enterprise Projects Portfolio',
    notes: 'Mid-September portfolio status update',
    created_by: 'System',
    updated_at: weekAgo.toISOString(),
  },
  projectStatuses: [
    {
      id: 'b5e3c9f7-2a1d-4e6f-9g8b-4d3c2f1e0a9b',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'FarEye B2B Transportation',
      status: 'Amber',
      trend: '↓',
      project_manager: 'Syed Zeeshan Mustafa',
      next_milestone: 'UAT Completion (Sept 30)',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'c6f4da08-3b2e-5f7g-ah9c-5e4d3g2f1b0c',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'FarEye B2C Mobility',
      status: 'Green',
      trend: '↑',
      project_manager: 'Ahmed Hassan',
      next_milestone: 'Phase 2 Deployment (Oct 15)',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'd7g5eb19-4c3f-6g8h-bi0d-6f5e4h3g2c1d',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'Al-Dawaa Integration Platform',
      status: 'Red',
      trend: '→',
      project_manager: 'Sarah Mitchell',
      next_milestone: 'Critical Bug Fixes (Sept 20)',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'e8h6fc20-5d4g-7h9i-cj1e-7g6f5i4h3d2e',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'Supply Chain Optimization',
      status: 'Green',
      trend: '↑',
      project_manager: 'Rajesh Kumar',
      next_milestone: 'Go-Live Preparation (Oct 1)',
      created_at: weekAgo.toISOString(),
    },
  ],
  highlights: [
    {
      id: 'f9i7gd31-6e5h-8i0j-dk2f-8h7g6j5i4e3f',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'FarEye B2C',
      description: 'Successfully completed performance testing with 99.9% uptime achieved',
      category: 'Technical Achievement',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'g0j8he42-7f6i-9j1k-el3g-9i8h7k6j5f4g',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'Supply Chain',
      description: 'Secured executive approval for Phase 3 expansion budget',
      category: 'Business Milestone',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'h1k9if53-8g7j-0k2l-fm4h-0j9i8l7k6g5h',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'FarEye B2B',
      description: 'Onboarded 3 new enterprise clients ahead of schedule',
      category: 'Customer Success',
      created_at: weekAgo.toISOString(),
    },
  ],
  lowlights: [
    {
      id: 'i2l0jg64-9h8k-1l3m-gn5i-1k0j9m8l7h6i',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'Al-Dawaa Integration',
      description: 'Critical API integration issues causing 48-hour delay',
      severity: 'High',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'j3m1kh75-0i9l-2m4n-ho6j-2l1k0n9m8i7j',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'FarEye B2B',
      description: 'UAT feedback requires significant UI redesign',
      severity: 'Medium',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'k4n2li86-1j0m-3n5o-ip7k-3m2l1o0n9j8k',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'Supply Chain',
      description: 'Key resource reallocation impacting timeline',
      severity: 'Low',
      created_at: weekAgo.toISOString(),
    },
  ],
  milestones: [
    {
      id: 'l5o3mj97-2k1n-4o6p-jq8l-4n3m2p1o0k9l',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'FarEye B2B Transportation',
      milestone_name: 'UAT Environment Setup',
      owner: 'Technical Team Lead',
      due_date: '2025-09-25',
      status: 'In Progress',
      workstream_update: 'Environment configured, awaiting data migration',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'm6p4nk08-3l2o-5p7q-kr9m-5o4n3q2p1l0m',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'FarEye B2B Transportation',
      milestone_name: 'User Training Completion',
      owner: 'Business Analyst',
      due_date: '2025-09-30',
      status: 'Pending',
      workstream_update: 'Training materials under review',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'n7q5ol19-4m3p-6q8r-ls0n-6p5o4r3q2m1n',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'FarEye B2C Mobility',
      milestone_name: 'Performance Optimization',
      owner: 'DevOps Team',
      due_date: '2025-10-05',
      status: 'Completed',
      workstream_update: 'All performance benchmarks exceeded',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'o8r6pm20-5n4q-7r9s-mt1o-7q6p5s4r3n2o',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'Al-Dawaa Integration Platform',
      milestone_name: 'API Security Audit',
      owner: 'Security Team',
      due_date: '2025-09-20',
      status: 'Blocked',
      workstream_update: 'Pending vendor documentation',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'p9s7qn31-6o5r-8s0t-nu2p-8r7q6t5s4o3p',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'Supply Chain Optimization',
      milestone_name: 'Data Migration Phase 1',
      owner: 'Data Engineering',
      due_date: '2025-10-01',
      status: 'In Progress',
      workstream_update: '60% of historical data migrated successfully',
      created_at: weekAgo.toISOString(),
    },
  ],
};

// Generate multiple versions for navigation testing
export const generateMockVersionHistory = (count: number = 5): IPortfolioData[] => {
  const versions: IPortfolioData[] = [];

  for (let i = 0; i < count; i++) {
    const weekOffset = i * 7;
    const versionDate = new Date(now.getTime() - weekOffset * 24 * 60 * 60 * 1000);
    const weekNumber = 37 - i;

    versions.push({
      ...mockPortfolioData,
      version: {
        ...mockPortfolioData.version,
        id: `version-${i}-${Date.now()}`,
        created_at: versionDate.toISOString(),
        week_number: weekNumber,
        period_start: new Date(versionDate.getTime() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        period_end: versionDate.toISOString(),
        report_date: versionDate.toISOString(),
        update_number: 3 - (i % 3),
        updated_at: versionDate.toISOString(),
      },
    });
  }

  return versions;
};