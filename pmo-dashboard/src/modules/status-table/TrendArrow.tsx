/**
 * Trend Arrow Component
 * Displays trend direction arrow
 */

import React from 'react';
import styles from './styles.module.css';

interface TrendArrowProps {
  trend?: string;
}

export const TrendArrow: React.FC<TrendArrowProps> = ({ trend = '→' }) => {
  const getTrendClass = () => {
    switch (trend) {
      case '↑':
        return styles.trendUp;
      case '→':
        return styles.trendSame;
      case '↓':
        return styles.trendDown;
      default:
        return styles.trendSame;
    }
  };

  return <span className={`${styles.trendArrow} ${getTrendClass()}`}>{trend}</span>;
};