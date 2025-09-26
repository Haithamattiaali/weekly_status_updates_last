/**
 * Status Indicator Component
 * RAG status indicator with appropriate styling
 */

import React from 'react';
import styles from './styles.module.css';

interface StatusIndicatorProps {
  status: string;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status }) => {
  const getStatusClass = () => {
    const statusLower = status.toLowerCase();
    if (statusLower === 'green') {
      return styles.statusGreen;
    } else if (statusLower === 'amber' || statusLower === 'yellow') {
      return styles.statusAmber;
    } else if (statusLower === 'red') {
      return styles.statusRed;
    } else {
      return styles.statusAmber;
    }
  };

  return (
    <span className={`${styles.statusIndicator} ${getStatusClass()}`}>
      {status}
    </span>
  );
};