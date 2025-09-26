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
    portfolio_name: 'Enterprise Projects',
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
      project_name: 'Warehouse Automation Ph2',
      status: 'Green',
      trend: '↑',
      project_manager: 'Ahmed Al-Rahman',
      next_milestone: 'Integration Testing (Sept 25)',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'd7g5eb19-4c3f-6g8h-bi0d-6f5e4h3g2c1d',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'Digital Transformation',
      status: 'Red',
      trend: '↓',
      project_manager: 'Sarah Mitchell',
      next_milestone: 'Platform Selection (Delayed)',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'e8h6fc20-5d4g-7h9i-cj1e-7g6f5i4h3d2e',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'Customer Portal Upgrade',
      status: 'Amber',
      trend: '→',
      project_manager: 'John Davies',
      next_milestone: 'Beta Release (Oct 5)',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'f9i7gd31-6e5h-8i0j-dk2f-8h7g6j5i4e3g',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'Supply Chain Optimization',
      status: 'Green',
      trend: '→',
      project_manager: 'Maria Rodriguez',
      next_milestone: 'Pilot Launch (Oct 1)',
      created_at: weekAgo.toISOString(),
    },
  ],
  highlights: [
    {
      id: 'g0j8he42-7f6i-9j1k-el3g-9i8h7k6j5f4g',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'FarEye',
      description: 'Sprint 1 demo completed successfully with core B2B functionalities',
      category: 'Technical Achievement',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'h1k9if53-8g7j-0k2l-fm4h-0j9i8l7k6g5h',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'Warehouse',
      description: 'Ahead of schedule by 5% with 8% cost savings achieved',
      category: 'Business Milestone',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'i2l0jg64-9h8k-1l3m-gn5i-1k0j9m8l7h6i',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'Supply Chain',
      description: 'Risk mitigation completed, all high risks retired',
      category: 'Risk Management',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'j3m1kh75-0i9l-2m4n-ho6j-2l1k0n9m8i7j',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'Digital',
      description: 'Vendor contract renegotiated saving 12% on licensing',
      category: 'Cost Savings',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'k4n2li86-1j0m-3n5o-ip7k-3m2l1o0n9j8k',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'Portal',
      description: 'User acceptance testing achieved 85% positive feedback',
      category: 'Customer Success',
      created_at: weekAgo.toISOString(),
    },
  ],
  lowlights: [
    {
      id: 'l5o3mj97-2k1n-4o6p-jq8l-4n3m2p1o0k9l',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'FarEye',
      description: '30+ UAT issues pending classification, impacting timeline',
      severity: 'High',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'm6p4nk08-3l2o-5p7q-kr9m-5o4n3q2p1l0m',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'Digital',
      description: 'Critical path slipped 15%, escalation required',
      severity: 'High',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'n7q5ol19-4m3p-6q8r-ls0n-6p5o4r3q2m1n',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'Digital',
      description: '3 key positions unfilled, creating resource gap',
      severity: 'Medium',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'o8r6pm20-5n4q-7r9s-mt1o-7q6p5s4r3n2o',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'Portal',
      description: 'Security vulnerability identified, patch required',
      severity: 'Medium',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'p9s7qn31-6o5r-8s0t-nu2p-8r7q6t5s4o3p',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'FarEye',
      description: 'API bulk processing limitation impacting integration',
      severity: 'Low',
      created_at: weekAgo.toISOString(),
    },
  ],
  milestones: [
    {
      id: 'q0t8ro42-7p6s-9t1u-ov3q-9s8r7u6t5p4q',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'Digital Trans',
      milestone_name: 'Requirements',
      owner: 'Business Team',
      due_date: '2025-08-15',
      status: 'Completed',
      workstream_update: 'All business requirements documented and signed off',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'r1u9sp53-8q7t-0u2v-pw4r-0t9s8v7u6q5r',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'Digital Trans',
      milestone_name: 'Platform Selection',
      owner: 'Architecture',
      due_date: '2025-09-01',
      status: 'At Risk',
      workstream_update: 'Vendor delivery issues. Executive escalation required',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 's2v0tq64-9r8u-1v3w-qx5s-1u0t9w8v7r6s',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'Digital Trans',
      milestone_name: 'Pilot Implementation',
      owner: 'Tech Team',
      due_date: '2025-09-20',
      status: 'At Risk',
      workstream_update: 'Blocked by platform selection. Recovery plan being developed',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 't3w1ur75-0s9v-2w4x-ry6t-2v1u0x9w8s7t',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'Digital Trans',
      milestone_name: 'User Training',
      owner: 'HR Team',
      due_date: '2025-10-15',
      status: 'Pending',
      workstream_update: 'Training materials in preparation, schedule being finalized',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'u4x2vs86-1t0w-3x5y-sz7u-3w2v1y0x9t8u',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'FarEye B2B',
      milestone_name: 'Sprint 1 Demo',
      owner: 'Nischal/Ismail',
      due_date: '2025-09-02',
      status: 'Completed',
      workstream_update: 'Successfully demonstrated core B2B functionalities with order management',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'v5y3wt97-2u1x-4y6z-ta8v-4x3w2z1y0u9v',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'FarEye B2B',
      milestone_name: 'Sprint 2 Demo',
      owner: 'Dev Team',
      due_date: '2025-09-16',
      status: 'Completed',
      workstream_update: 'New features demonstrated including invoice management',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'w6z4xu08-3v2y-5z7a-ub9w-5y4x3a2z1v0w',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'FarEye B2B',
      milestone_name: 'UAT Start',
      owner: 'QA Team',
      due_date: '2025-09-23',
      status: 'Pending',
      workstream_update: 'Environment prepared, test cases finalized',
      created_at: weekAgo.toISOString(),
    },
    {
      id: 'x7a5yv19-4w3z-6a8b-vc0x-6z5y4b3a2w1x',
      version_id: 'a4f2d8e6-9b1c-4d5e-8f7a-3c2b1e0d9f8a',
      project_name: 'FarEye B2B',
      milestone_name: 'Go Live',
      owner: 'Project Manager',
      due_date: '2025-10-07',
      status: 'Pending',
      workstream_update: 'Pre-production checks scheduled for final week of September',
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