/**
 * Portfolio Store - Global State Management
 * Central state management for portfolio data
 */

import { IPortfolioData, INavigationState, IPortfolioVersion } from '../contracts/IPortfolioData';

export interface IPortfolioStore {
  currentData: IPortfolioData | null;
  navigationState: INavigationState;
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

class PortfolioStoreManager {
  private state: IPortfolioStore = {
    currentData: null,
    navigationState: {
      currentVersionId: '',
      currentWeek: 0,
      isHistorical: false,
      availableVersions: [],
      hasPrevious: false,
      hasNext: false,
    },
    isLoading: false,
    error: null,
    lastUpdated: null,
  };

  private listeners: Set<(state: IPortfolioStore) => void> = new Set();

  // Get current state
  getState(): IPortfolioStore {
    return { ...this.state };
  }

  // Subscribe to state changes
  subscribe(listener: (state: IPortfolioStore) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  // Notify all listeners
  private notify(): void {
    const currentState = this.getState();
    this.listeners.forEach(listener => listener(currentState));
  }

  // Update portfolio data
  setPortfolioData(data: IPortfolioData): void {
    this.state = {
      ...this.state,
      currentData: data,
      lastUpdated: new Date(),
      error: null,
    };
    this.notify();
  }

  // Update navigation state
  setNavigationState(navigationState: Partial<INavigationState>): void {
    this.state = {
      ...this.state,
      navigationState: {
        ...this.state.navigationState,
        ...navigationState,
      },
    };
    this.notify();
  }

  // Set loading state
  setLoading(isLoading: boolean): void {
    this.state = {
      ...this.state,
      isLoading,
    };
    this.notify();
  }

  // Set error state
  setError(error: string | null): void {
    this.state = {
      ...this.state,
      error,
      isLoading: false,
    };
    this.notify();
  }

  // Clear all data
  clearData(): void {
    this.state = {
      currentData: null,
      navigationState: {
        currentVersionId: '',
        currentWeek: 0,
        isHistorical: false,
        availableVersions: [],
        hasPrevious: false,
        hasNext: false,
      },
      isLoading: false,
      error: null,
      lastUpdated: null,
    };
    this.notify();
  }

  // Check if data needs refresh (older than 5 minutes)
  needsRefresh(): boolean {
    if (!this.state.lastUpdated) return true;
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    return this.state.lastUpdated < fiveMinutesAgo;
  }
}

// Export singleton instance
export const portfolioStore = new PortfolioStoreManager();