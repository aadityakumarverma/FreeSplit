import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { SyncEngine, SyncStateSnapshot } from './SyncEngine';
import { useAuth } from '../auth/AuthContext';

interface SyncContextType extends SyncStateSnapshot {
  syncNow: (forcePull?: boolean) => Promise<void>;
  refreshPendingCounts: () => Promise<number>;
}

const SyncContext = createContext<SyncContextType>({
  isOnline: true,
  isSyncing: false,
  pendingCount: 0,
  failedCount: 0,
  lastError: null,
  lastSyncedAt: null,
  syncNow: async () => {},
  refreshPendingCounts: async () => 0,
});

export const SyncProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [snapshot, setSnapshot] = useState<SyncStateSnapshot>(SyncEngine.getState());

  useEffect(() => {
    const unsubscribe = SyncEngine.subscribe(setSnapshot);
    SyncEngine.startNetworkMonitor().catch(() => {});

    const appStateSub = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        SyncEngine.syncNow(true).catch(() => {});
      }
    });

    return () => {
      unsubscribe();
      appStateSub.remove();
      SyncEngine.stopNetworkMonitor();
    };
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      SyncEngine.syncNow(true).catch(() => {});
    } else {
      SyncEngine.refreshPendingCounts().catch(() => {});
    }
  }, [isAuthenticated]);

  const syncNow = useCallback(async (forcePull = true) => {
    await SyncEngine.syncNow(forcePull);
  }, []);

  const refreshPendingCounts = useCallback(async () => {
    return SyncEngine.refreshPendingCounts();
  }, []);

  return (
    <SyncContext.Provider
      value={{
        ...snapshot,
        syncNow,
        refreshPendingCounts,
      }}
    >
      {children}
    </SyncContext.Provider>
  );
};

export const useSync = () => useContext(SyncContext);
