/**
 * Milestones Table Module
 * Displays project milestones with status badges and workstream updates
 */

import React from 'react';
import styled from 'styled-components';
import { IMilestonesTableProps, IStatusBadgeProps, MilestoneStatus } from './contracts';
import { IMilestone } from '../../core/contracts/IPortfolioData';
import { formatDate } from '../../utils/dateHelpers';

const Table = styled.table`
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  background: #ffffff;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 3px 10px rgba(66, 64, 70, 0.1);
  font-family: 'Open Sans', sans-serif;
`;

const THead = styled.thead`
  background: linear-gradient(135deg, #9e1f63, #721548);
  color: #ffffff;
`;

const TH = styled.th<{ width?: string }>`
  padding: 12px;
  text-align: left;
  font-weight: 600;
  text-transform: uppercase;
  font-size: 11px;
  letter-spacing: 0.5px;
  width: ${props => props.width || 'auto'};
`;

const TBody = styled.tbody`
  tr {
    transition: all 0.3s ease;

    &:hover {
      background: #f2f2f4;
      transform: translateX(2px);
    }

    &:nth-child(even) {
      background: #fafafa;
    }
  }
`;

const TD = styled.td<{ $isProject?: boolean }>`
  padding: 10px 12px;
  border-bottom: 1px solid #e2e1e6;
  color: #2d2d2d;
  font-size: 12px;
  line-height: 1.5;
  vertical-align: ${props => props.$isProject ? 'top' : 'middle'};

  ${props => props.$isProject && `
    strong {
      color: #9e1f63;
      font-weight: 700;
    }
  `}

  &:not([rowspan]) strong {
    color: #1a1a1a !important;
    font-weight: 600;
  }
`;

const StatusBadge = styled.span<{ $status: MilestoneStatus }>`
  display: inline-block;
  padding: 3px 8px;
  border-radius: 3px;
  font-size: 11px;
  font-weight: 600;
  text-transform: capitalize;
  letter-spacing: 0.3px;
  white-space: nowrap;

  ${props => {
    switch (props.$status) {
      case 'completed':
        return `
          background: rgba(45, 138, 84, 0.15);
          color: #1c6e3a;
          border: 1px solid rgba(45, 138, 84, 0.3);
        `;
      case 'in-progress':
        return `
          background: rgba(255, 165, 0, 0.15);
          color: #cc6600;
          border: 1px solid rgba(255, 165, 0, 0.3);
        `;
      case 'pending':
        return `
          background: rgba(106, 104, 111, 0.15);
          color: #4a484f;
          border: 1px solid rgba(106, 104, 111, 0.3);
        `;
      case 'blocked':
        return `
          background: rgba(220, 20, 60, 0.15);
          color: #b91c3c;
          border: 1px solid rgba(220, 20, 60, 0.3);
        `;
      default:
        return '';
    }
  }}
`;

const DateBadge = styled.span`
  background: rgba(226, 225, 230, 0.3);
  color: #6a686f;
  padding: 2px 6px;
  border-radius: 3px;
  font-weight: 500;
  font-size: 10px;
`;

const WorkstreamUpdate = styled.div`
  background: rgba(248, 249, 250, 0.8);
  padding: 8px 10px;
  border-radius: 4px;
  border-left: 2px solid rgba(0, 91, 140, 0.4);
  line-height: 1.5;
  font-size: 12px;
  color: #2d2d2d;
  font-weight: 600;
`;

const LoadingSkeleton = styled.div`
  height: 40px;
  background: linear-gradient(
    90deg,
    rgba(158, 31, 99, 0.05) 0%,
    rgba(158, 31, 99, 0.1) 50%,
    rgba(158, 31, 99, 0.05) 100%
  );
  animation: pulse 1.5s infinite;

  @keyframes pulse {
    0%, 100% {
      opacity: 0.5;
    }
    50% {
      opacity: 1;
    }
  }
`;

const formatDateDisplay = (dateString: string | Date | undefined): string => {
  if (!dateString) return 'TBD';

  try {
    // Use the centralized ISO format date helper
    return formatDate(dateString);
  } catch {
    return 'TBD';
  }
};

const getStatusFromString = (status?: string): MilestoneStatus => {
  if (!status) return 'pending';

  const statusLower = status.toLowerCase();
  if (statusLower.includes('completed') || statusLower.includes('done')) {
    return 'completed';
  }
  // Treat numeric percentages as in-progress
  if (/\b\d{1,3}\s?%\b/.test(status) || /\b\d{1,3}\b/.test(statusLower)) {
    return 'in-progress';
  }
  if (statusLower.includes('on track')) {
    return 'in-progress';
  }
  if (statusLower.includes('at risk')) {
    return 'in-progress';
  }
  if (statusLower.includes('progress') || statusLower.includes('ongoing')) {
    return 'in-progress';
  }
  if (statusLower.includes('blocked') || statusLower.includes('delayed')) {
    return 'blocked';
  }
  return 'pending';
};

const StatusBadgeComponent: React.FC<IStatusBadgeProps> = ({ status, text }) => {
  return <StatusBadge $status={status}>{text}</StatusBadge>;
};

const LoadingState: React.FC = () => (
  <TBody>
    {[1, 2, 3, 4, 5].map(i => (
      <tr key={`loading-${i}`}>
        <TD colSpan={6}>
          <LoadingSkeleton />
        </TD>
      </tr>
    ))}
  </TBody>
);

export const MilestonesTable: React.FC<IMilestonesTableProps> = ({
  milestones,
  isLoading = false,
}) => {
  // Group milestones by project
  const groupedMilestones = React.useMemo(() => {
    const groups: { [key: string]: IMilestone[] } = {};

    milestones.forEach(milestone => {
      const project = milestone.project_name || 'Unknown Project';
      if (!groups[project]) {
        groups[project] = [];
      }
      groups[project].push(milestone);
    });
    return groups;
  }, [milestones]);

  return (
    <Table data-bind="milestonesTable">
      <THead>
        <tr>
          <TH width="15%" data-bind="th_project_m">Project</TH>
          <TH width="20%" data-bind="th_milestone">Milestone</TH>
          <TH width="15%" data-bind="th_owner">Owner</TH>
          <TH width="12%" data-bind="th_dueDate">Due Date</TH>
          <TH width="10%" data-bind="th_statusBadge">Status</TH>
          <TH width="28%">
            <strong data-bind="th_workstreamUpdate">Workstream Update</strong>
          </TH>
        </tr>
      </THead>
      {isLoading ? (
        <LoadingState />
      ) : (
        <TBody data-bind="milestonesTableBody">
          {Object.entries(groupedMilestones).length > 0 ? (
            Object.entries(groupedMilestones).map(([project, projectMilestones]) =>
              projectMilestones.map((milestone, index) => (
                <tr key={`milestone-${milestone.id || `${project}-${index}`}`}>
                  {index === 0 && (
                    <TD rowSpan={projectMilestones.length} $isProject>
                      <strong>{project}</strong>
                    </TD>
                  )}
                  <TD>
                    <strong>{milestone.milestone_name || 'Unnamed Milestone'}</strong>
                  </TD>
                  <TD>{milestone.owner || 'Unassigned'}</TD>
                  <TD>
                    <DateBadge>{formatDateDisplay(milestone.due_date)}</DateBadge>
                  </TD>
                  <TD>
                    <StatusBadgeComponent
                      status={getStatusFromString(milestone.status)}
                      text={milestone.status || 'Pending'}
                    />
                  </TD>
                  <TD>
                    <WorkstreamUpdate>
                      {milestone.workstream_update || milestone.dependencies || 'No update available'}
                    </WorkstreamUpdate>
                  </TD>
                </tr>
              ))
            )
          ) : (
            <tr>
              <TD colSpan={6} style={{ textAlign: 'center', padding: '30px' }}>
                No milestones available
              </TD>
            </tr>
          )}
        </TBody>
      )}
    </Table>
  );
};
