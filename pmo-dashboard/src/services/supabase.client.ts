/**
 * Supabase Client Configuration
 * Central configuration for database connection
 */

import { createClient } from '@supabase/supabase-js';
import { IPortfolioVersion, IProjectStatus, IHighlight, ILowlight, IMilestone } from '../core/contracts/IPortfolioData';

// Environment variables (will be set in .env.local)
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || '';
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || '';

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Type definitions for database tables
export interface Database {
  public: {
    Tables: {
      portfolio_versions: {
        Row: IPortfolioVersion;
        Insert: Omit<IPortfolioVersion, 'id' | 'created_at'>;
        Update: Partial<Omit<IPortfolioVersion, 'id' | 'created_at'>>;
      };
      project_status: {
        Row: IProjectStatus;
        Insert: Omit<IProjectStatus, 'id' | 'created_at'>;
        Update: Partial<Omit<IProjectStatus, 'id' | 'created_at'>>;
      };
      highlights: {
        Row: IHighlight;
        Insert: Omit<IHighlight, 'id' | 'created_at'>;
        Update: Partial<Omit<IHighlight, 'id' | 'created_at'>>;
      };
      lowlights: {
        Row: ILowlight;
        Insert: Omit<ILowlight, 'id' | 'created_at'>;
        Update: Partial<Omit<ILowlight, 'id' | 'created_at'>>;
      };
      milestones: {
        Row: IMilestone;
        Insert: Omit<IMilestone, 'id' | 'created_at'>;
        Update: Partial<Omit<IMilestone, 'id' | 'created_at'>>;
      };
    };
  };
}

// Check if Supabase is configured
export const isSupabaseConfigured = (): boolean => {
  return !!(supabaseUrl && supabaseAnonKey);
};

// Real-time subscription helper
export const subscribeToPortfolioChanges = (
  callback: (payload: any) => void
) => {
  return supabase
    .channel('portfolio-changes')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'portfolio_versions' },
      callback
    )
    .subscribe();
};