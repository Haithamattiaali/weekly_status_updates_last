/**
 * Navigation Module
 * Floating navigation panel for week-to-week navigation
 */

import React, { useEffect } from 'react';
import styled from 'styled-components';
import { INavigationProps } from './contracts';
import { useState } from 'react';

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
  currentPeriod,
  onNavigatePrevious,
  onNavigateNext,
  onNavigateLatest,
  onSelectVersion,
  canNavigatePrevious,
  canNavigateNext,
  isLatest,
  isLoading = false,
  versions,
}) => {
  const [showList, setShowList] = useState(false);
  // Format date range from period string, preserving years
  const formatDateRange = (period: string): string => {
    try {
      // Match formats like:
      // - "September 11, 2025 - September 17, 2025"
      // - "Sep 11, 2025 - Sep 17, 2025"
      // - "September 11 - September 17, 2025" (infer same year)
      const m = period.match(/(\w+\s+\d+)(?:,\s*(\d{4}))?\s*-\s*(\w+\s+\d+)(?:,\s*(\d{4}))?/);
      if (m) {
        const start = m[1];
        const year1 = m[2];
        const end = m[3];
        const year2 = m[4] || year1;

        const short = (d: string) => {
          const [month, day] = d.split(' ');
          const map: Record<string, string> = {
            January: 'Jan', February: 'Feb', March: 'Mar', April: 'Apr', May: 'May', June: 'Jun',
            July: 'Jul', August: 'Aug', September: 'Sep', October: 'Oct', November: 'Nov', December: 'Dec'
          };
          const mShort = map[month] || month.substring(0, 3);
          return `${mShort} ${day}`;
        };

        // Always include year on both sides when available
        if (year2) {
          const y1 = year1 || year2;
          return `${short(start)}, ${y1} - ${short(end)}, ${year2}`;
        }
        return `${short(start)} - ${short(end)}`;
      }
    } catch {}
    return period;
  };

  // Get period indicator text
  const getPeriodIndicator = (): string => (isLatest ? 'Latest Upload' : 'Historical Upload');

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

  // Filter out system-seeded default version if real uploads exist
  const hasUserUploads = versions.some(v => (v.created_by || '').toLowerCase() !== 'system');
  const displayVersions = hasUserUploads
    ? versions.filter(v => (v.created_by || '').toLowerCase() !== 'system')
    : versions;

  return (
    <FloatingNav id="floatingNav">
      {isLoading && (
        <LoadingOverlay>
          <Spinner />
        </LoadingOverlay>
      )}
      <NavTitle>Navigation</NavTitle>
      <WeekIndicator id="navWeekIndicator">{getPeriodIndicator()}</WeekIndicator>
      <DateRange id="navDateRange">{formatDateRange(currentPeriod)}</DateRange>
      <NavControls>
        <NavButton
          id="prevBtn"
          onClick={onNavigatePrevious}
          disabled={!canNavigatePrevious || isLoading}
          title="Previous Upload (Arrow Left)"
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
          title="Next Upload (Arrow Right)"
        >
          <svg viewBox="0 0 24 24" width="20" height="20">
            <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
          </svg>
          <span className="nav-btn-text">Next</span>
        </NavButton>
        <NavButton
          id="latestBtn"
          onClick={onNavigateLatest}
          disabled={isLatest || isLoading}
          title="Latest Upload (Home)"
        >
          <svg viewBox="0 0 24 24" width="20" height="20">
            <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
          </svg>
          <span className="nav-btn-text">Latest</span>
        </NavButton>

        <div style={{ position: 'relative', width: '100%' }}>
          <NavButton
            id="listBtn"
            onClick={() => setShowList(prev => !prev)}
            disabled={isLoading}
            title="Show all uploads"
          >
            <svg viewBox="0 0 24 24" width="20" height="20">
              <path d="M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z" />
            </svg>
            <span className="nav-btn-text">All Uploads</span>
          </NavButton>
          {showList && (
            <div
              style={{
                position: 'absolute',
                top: '36px',
                right: 0,
                background: '#fff',
                border: '1px solid #e2e1e6',
                borderRadius: '8px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                zIndex: 20,
                maxHeight: '320px',
                overflowY: 'auto',
                minWidth: '220px',
              }}
            >
              {displayVersions.map(v => {
                const start = new Date(v.period_start).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                const end = new Date(v.period_end).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                const created = v.created_at ? new Date(v.created_at).toLocaleString() : '';
                return (
                  <button
                    key={v.id}
                    onClick={() => { setShowList(false); onSelectVersion(v.id); }}
                    style={{
                      display: 'block',
                      width: '100%',
                      textAlign: 'left',
                      padding: '10px 12px',
                      background: 'transparent',
                      border: 'none',
                      borderBottom: '1px solid #f0f0f3',
                      cursor: 'pointer',
                      fontFamily: 'Open Sans, sans-serif',
                      fontSize: '12px',
                    }}
                    title={`Uploaded: ${created}`}
                  >
                    <div style={{ fontWeight: 700, color: '#424046' }}>{start} - {end}</div>
                    <div style={{ fontSize: '11px', color: '#9e1f63' }}>{created}</div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </NavControls>
    </FloatingNav>
  );
};
