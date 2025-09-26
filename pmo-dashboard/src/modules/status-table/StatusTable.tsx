/**
 * Status Table Component
 * Displays project status with RAG indicators
 */

import React, { useEffect, useState } from 'react';
import styles from './styles.module.css';
import { StatusIndicator } from './StatusIndicator';
import { TrendArrow } from './TrendArrow';
import { portfolioStore, IPortfolioStore } from '../../core/state/PortfolioStore';
import { IProjectStatus } from '../../core/contracts/IPortfolioData';

export const StatusTable: React.FC = () => {
  const [state, setState] = useState<IPortfolioStore>(portfolioStore.getState());

  useEffect(() => {
    const unsubscribe = portfolioStore.subscribe(setState);
    return unsubscribe;
  }, []);

  const projectStatuses = state.currentData?.projectStatuses || [];

  if (state.isLoading) {
    return (
      <div className={styles.loadingState}>
        <div className={styles.spinner}></div>
        <span>Loading project statuses...</span>
      </div>
    );
  }

  if (state.error) {
    return (
      <div className={styles.errorState}>
        <span>Error loading data: {state.error}</span>
      </div>
    );
  }

  if (projectStatuses.length === 0) {
    return (
      <div className={styles.emptyState}>
        <span>No project status data available</span>
      </div>
    );
  }

  return (
    <div className={styles.tableWrapper}>
      <table className={styles.statusTable}>
        <thead>
          <tr>
            <th style={{ width: '35%' }}>Project</th>
            <th style={{ width: '12%' }}>Status</th>
            <th style={{ width: '23%' }}>Project Manager</th>
            <th style={{ width: '30%' }}>Next Milestone</th>
          </tr>
        </thead>
        <tbody>
          {projectStatuses.map((project: IProjectStatus) => (
            <tr key={project.id}>
              <td className={styles.projectName}>{project.project_name}</td>
              <td>
                <StatusIndicator status={project.status} />
                <TrendArrow trend={project.trend} />
              </td>
              <td>{project.project_manager || 'TBD'}</td>
              <td>{project.next_milestone}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};