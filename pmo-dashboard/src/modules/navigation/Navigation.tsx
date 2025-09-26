/**
 * Navigation Module
 * Floating navigation panel for week-to-week navigation
 */

import React, { useEffect } from 'react';
import styled from 'styled-components';
import { INavigationProps } from './contracts';

const FloatingNav = styled.div`
  position: fixed;
  top: 50%;
  right: 15px;
  transform: translateY(-50%);
  background: rgba(255, 255, 255, 0.98);
  box-shadow: 0 4px 24px rgba(66, 64, 70, 0.2);
  padding: 12px 8px;
  z-index: 1001;
  border-radius: 10px;
  border: 1px solid rgba(158, 31, 99, 0.15);
  transition: all 0.3s ease;
  width: fit-content;
  display: flex;
  flex-direction: column;
  align-items: center;
  font-family: 'Open Sans', sans-serif;

  @media (max-width: 768px) {
    right: 10px;
    width: auto;
  }
`;

const NavTitle = styled.div`
  font-size: 10px;
  font-weight: 600;
  color: #9e9e9e;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
  text-align: center;
`;

const WeekIndicator = styled.div`
  font-size: 12px;
  color: #424046;
  font-weight: 700;
  text-align: center;
  margin-bottom: 4px;
`;

const DateRange = styled.div`
  font-size: 10px;
  color: #9e1f63;
  font-weight: 600;
  text-align: center;
  margin-bottom: 10px;
  padding: 4px 8px;
  background: rgba(158, 31, 99, 0.05);
  border-radius: 6px;
  white-space: nowrap;
`;

const NavControls = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
`;

const NavButton = styled.button<{ $isVisible?: boolean }>`
  display: ${props => props.$isVisible === false ? 'none' : 'flex'};
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 6px 10px;
  width: 100%;
  height: 32px;
  background: #ffffff;
  border: 1px solid #e2e1e6;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;

  &:hover:not(:disabled) {
    background: #9e1f63;
    border-color: #9e1f63;

    svg {
      fill: #ffffff;
    }

    .nav-btn-text {
      color: #ffffff;
    }
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  svg {
    width: 16px;
    height: 16px;
    fill: #424046;
    transition: all 0.2s ease;
    flex-shrink: 0;
  }

  .nav-btn-text {
    font-size: 11px;
    font-weight: 600;
    color: #424046;
    transition: all 0.2s ease;
  }

  @media (max-width: 768px) {
    padding: 8px;
    width: 40px;
    height: 40px;

    .nav-btn-text {
      display: none;
    }
  }
`;

const LoadingOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  z-index: 10;
`;

const Spinner = styled.div`
  width: 20px;
  height: 20px;
  border: 2px solid #e2e1e6;
  border-top-color: #9e1f63;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

export const Navigation: React.FC<INavigationProps> = ({
  currentWeek,
  currentPeriod,
  onNavigatePrevious,
  onNavigateNext,
  onNavigateLatest,
  canNavigatePrevious,
  canNavigateNext,
  isLatest,
  isLoading = false,
}) => {
  // Format date range from period string
  const formatDateRange = (period: string): string => {
    try {
      // Extract dates from the format "September 11 - September 17, 2025"
      const dateParts = period.match(/(\w+\s+\d+)\s*-\s*(\w+\s+\d+),?\s*(\d{4})?/);

      if (dateParts) {
        const months: { [key: string]: string } = {
          'January': 'Jan', 'February': 'Feb', 'March': 'Mar',
          'April': 'Apr', 'May': 'May', 'June': 'Jun',
          'July': 'Jul', 'August': 'Aug', 'September': 'Sep',
          'October': 'Oct', 'November': 'Nov', 'December': 'Dec'
        };

        const formatShortDate = (dateStr: string): string => {
          const parts = dateStr.split(' ');
          if (parts.length >= 2) {
            const shortMonth = months[parts[0]] || parts[0].substring(0, 3);
            return `${shortMonth} ${parts[1]}`;
          }
          return dateStr;
        };

        const startDate = dateParts[1];
        const endDate = dateParts[2];
        return `${formatShortDate(startDate)} - ${formatShortDate(endDate)}`;
      }
    } catch {
      // Fallback
    }
    return period;
  };

  // Get week indicator text
  const getWeekIndicator = (): string => {
    if (isLatest) {
      return `Week ${currentWeek} (Current)`;
    } else {
      // Calculate weeks ago (simplified)
      return `Week ${currentWeek}`;
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Check if user is typing in an input field
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          if (canNavigatePrevious) {
            onNavigatePrevious();
          }
          break;
        case 'ArrowRight':
          e.preventDefault();
          if (canNavigateNext) {
            onNavigateNext();
          }
          break;
        case 'Home':
          e.preventDefault();
          if (!isLatest) {
            onNavigateLatest();
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [canNavigatePrevious, canNavigateNext, isLatest, onNavigatePrevious, onNavigateNext, onNavigateLatest]);

  return (
    <FloatingNav id="floatingNav">
      {isLoading && (
        <LoadingOverlay>
          <Spinner />
        </LoadingOverlay>
      )}
      <NavTitle>Navigation</NavTitle>
      <WeekIndicator id="navWeekIndicator">{getWeekIndicator()}</WeekIndicator>
      <DateRange id="navDateRange">{formatDateRange(currentPeriod)}</DateRange>
      <NavControls>
        <NavButton
          id="prevBtn"
          onClick={onNavigatePrevious}
          disabled={!canNavigatePrevious || isLoading}
          title="Previous Week (Arrow Left)"
        >
          <svg viewBox="0 0 24 24" width="20" height="20">
            <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
          </svg>
          <span className="nav-btn-text">Previous</span>
        </NavButton>
        <NavButton
          id="nextBtn"
          onClick={onNavigateNext}
          disabled={!canNavigateNext || isLoading}
          title="Next Week (Arrow Right)"
        >
          <svg viewBox="0 0 24 24" width="20" height="20">
            <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
          </svg>
          <span className="nav-btn-text">Next</span>
        </NavButton>
        <NavButton
          id="latestBtn"
          onClick={onNavigateLatest}
          $isVisible={!isLatest}
          disabled={isLatest || isLoading}
          title="Latest Week (Home)"
        >
          <svg viewBox="0 0 24 24" width="20" height="20">
            <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
          </svg>
          <span className="nav-btn-text">Latest</span>
        </NavButton>
      </NavControls>
    </FloatingNav>
  );
};