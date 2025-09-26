/**
 * PMO Brand Colors
 * Critical for maintaining 100% visual fidelity with original
 */

export const PMO_COLORS = {
  // Primary brand colors
  primary: '#9e1f63',
  primaryDark: '#721548',
  accent: '#e05e3d',

  // Background colors
  bgLight: '#f2f2f4',
  bgDark: '#424046',
  bgWhite: '#ffffff',
  bgGradientLight: 'linear-gradient(135deg, #f2f2f4 0%, #e2e1e6 100%)',
  bgGradientDark: 'linear-gradient(135deg, #424046 0%, #2d2d2d 100%)',

  // Text colors
  textDark: '#2d2d2d',
  textLight: '#e2e1e6',
  textPrimary: '#1a1a1a',
  textSecondary: '#6a686f',

  // Border colors
  border: '#e2e1e6',
  borderLight: 'rgba(255, 255, 255, 0.2)',

  // Status colors
  statusGreen: '#155724',
  statusGreenBg: '#d4edda',
  statusAmber: '#856404',
  statusAmberBg: '#fff3cd',
  statusRed: '#721c24',
  statusRedBg: '#f8d7da',

  // Badge colors
  statusCompleted: '#1c6e3a',
  statusCompletedBg: 'rgba(45, 138, 84, 0.15)',
  statusInProgress: '#cc6600',
  statusInProgressBg: 'rgba(255, 165, 0, 0.15)',
  statusPending: '#4a484f',
  statusPendingBg: 'rgba(106, 104, 111, 0.15)',
  statusBlocked: '#b91c3c',
  statusBlockedBg: 'rgba(220, 20, 60, 0.15)',
} as const;

export const PMO_GRADIENTS = {
  header: 'linear-gradient(135deg, #9e1f63 0%, #721548 100%)',
  body: 'linear-gradient(135deg, #f2f2f4 0%, #e2e1e6 100%)',
  darkHeader: 'linear-gradient(135deg, #424046 0%, #2d2d2d 100%)',
  topBorder: 'linear-gradient(90deg, #9e1f63 0%, #721548 50%, #9e1f63 100%)',
} as const;

export const PMO_SHADOWS = {
  container: '0 10px 30px rgba(66, 64, 70, 0.15)',
  logo: '0 4px 12px rgba(0, 0, 0, 0.2)',
  table: '0 3px 10px rgba(66, 64, 70, 0.1)',
  floatingNav: '0 4px 24px rgba(66, 64, 70, 0.2)',
} as const;

export const PMO_DIMENSIONS = {
  containerMaxWidth: '1200px',
  borderRadiusLarge: '12px',
  borderRadiusMedium: '8px',
  borderRadiusSmall: '4px',
  headerMinHeight: '260px',
  sectionMargin: '35px',
  tablePaddingHeader: '12px',
  tablePaddingCell: '10px',
  transitionDuration: '300ms',
} as const;