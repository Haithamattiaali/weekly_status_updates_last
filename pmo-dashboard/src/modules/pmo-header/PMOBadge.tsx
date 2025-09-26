/**
 * PMO Badge Component
 * Reusable badge component for header
 */

import React from 'react';
import styles from './styles.module.css';

interface PMOBadgeProps {
  icon: React.ReactNode;
  text: string;
}

export const PMOBadge: React.FC<PMOBadgeProps> = ({ icon, text }) => {
  return (
    <div className={styles.pmoBadge}>
      {icon}
      <span className={styles.pmoBadgeText}>{text}</span>
    </div>
  );
};