import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { apiClient, STORAGE_KEYS } from '../api/apiClient';
import { groupRepositoryInstance } from '../repositories/LocalGroupRepository';
import { expenseRepositoryInstance } from '../repositories/LocalExpenseRepository';
import { SyncQueueItem, SyncQueueStorage } from './SyncQueueStorage';
import {
  mapExpenseFromApi,
  mapGroupFromApi,
  mapSettlementFromApi,
} from './SyncMappers';

export interface SyncStateSnapshot {
  isOnline: boolean;
  isSyncing: boolean;
  pendingCount: number;
  failedCount: number;
  lastError: string | null;
  lastSyncedAt: string | null;
}

type SyncListener = (snapshot: SyncStateSnapshot) => void;
type DataChangedListener = () => void;

export class SyncEngine {
  private static state: SyncStateSnapshot = {
    isOnline: true,
    isSyncing: false,
    pendingCount: 0,
    failedCount: 0,
    lastError: null,
    lastSyncedAt: null,
  };

  private static listeners = new Set<SyncListener>();
  private static dataListeners = new Set<DataChangedListener>();
  private static inFlightSync: Promise<void> | null = null;
  private static pendingResync = false;
  private static pendingForcePull = false;
  private static netInfoUnsubscribe: (() => void) | null = null;

  static getState(): SyncStateSnapshot {
    return { ...this.state };
  }

  static subscribe(listener: SyncListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  static subscribeDataChanged(listener: DataChangedListener): () => void {
    this.dataListeners.add(listener);
    return () => {
      this.dataListeners.delete(listener);
    };
  }

  private static emitState(partial: Partial<SyncStateSnapshot>) {
    this.state = { ...this.state, ...partial };
    const snap = this.getState();
    this.listeners.forEach((fn) => fn(snap));
  }

  private static emitDataChanged() {
    this.dataListeners.forEach((fn) => fn());
  }

  static async startNetworkMonitor(): Promise<void> {
    if (this.netInfoUnsubscribe) return;

    const initial = await NetInfo.fetch().catch(() => null);
    const initialOnline = initial
      ? Boolean(initial.isConnected && initial.isInternetReachable !== false)
      : true;
    const lastSyncedAt = await AsyncStorage.getItem(STORAGE_KEYS.LAST_SYNCED_AT).catch(
      () => null
    );
    this.emitState({ isOnline: initialOnline, lastSyncedAt });
    await this.refreshPendingCounts();

    this.netInfoUnsubscribe = NetInfo.addEventListener((netState) => {
      const online = Boolean(
        netState.isConnected && netState.isInternetReachable !== false
      );
      const wasOffline = !this.state.isOnline;
      this.emitState({ isOnline: online });

      if (online && wasOffline) {
        this.syncNow(true).catch(() => {});
      }
    });
  }

  static stopNetworkMonitor(): void {
    if (this.netInfoUnsubscribe) {
      this.netInfoUnsubscribe();
      this.netInfoUnsubscribe = null;
    }
  }

  /**
   * Computes total local/queued changes waiting for cloud sync.
   */
  static async refreshPendingCounts(): Promise<number> {
    const [queue, groups, expenses, settlements] = await Promise.all([
      SyncQueueStorage.getQueue(),
      groupRepositoryInstance.getGroups(),
      expenseRepositoryInstance.getAllExpenses(),
      expenseRepositoryInstance.getAllSettlements(),
    ]);

    const queuedIds = new Set(queue.map((q) => q.entityLocalId));
    let unqueuedLocalCount = 0;

    groups.forEach((g) => {
      if (g.syncStatus !== 'SYNCED' && !queuedIds.has(g.id)) unqueuedLocalCount++;
    });
    expenses.forEach((e) => {
      if (e.syncStatus !== 'SYNCED' && !queuedIds.has(e.id)) unqueuedLocalCount++;
    });
    settlements.forEach((s) => {
      if (s.syncStatus !== 'SYNCED' && !queuedIds.has(s.id)) unqueuedLocalCount++;
    });

    const pendingCount = queue.length + unqueuedLocalCount;
    const failedCount = queue.filter((q) => q.retryCount > 0).length;
    this.emitState({ pendingCount, failedCount });
    return pendingCount;
  }

  /**
   * Enqueues any locally created guest records that aren't already in the outbox,
   * remaps guest placeholder IDs to the authenticated user, and triggers sync.
   */
  static async migrateGuestDataAndSync(
    userId: string,
    userName?: string,
    userEmail?: string,
    userAvatar?: string
  ): Promise<void> {
    await Promise.all([
      groupRepositoryInstance.remapGuestUser(userId, userName, userEmail, userAvatar),
      expenseRepositoryInstance.remapGuestUser(userId, userName),
    ]);

    const [groups, expenses, settlements] = await Promise.all([
      groupRepositoryInstance.getGroups(),
      expenseRepositoryInstance.getAllExpenses(),
      expenseRepositoryInstance.getAllSettlements(),
    ]);

    for (const g of groups) {
      if (g.syncStatus !== 'SYNCED') {
        await SyncQueueStorage.enqueue('CREATE_GROUP', g.id, {
          clientId: g.clientId || g.id,
          name: g.name,
          description: g.description,
          type: g.type,
          currency: g.currency,
          icon: g.icon,
          members: g.members.map((m) => ({
            id: m.id,
            name: m.name,
            email: m.email,
            avatar: m.avatar,
            role: m.role,
          })),
          settings: g.settings,
        });
      }
    }

    for (const e of expenses) {
      if (e.syncStatus !== 'SYNCED') {
        await SyncQueueStorage.enqueue('CREATE_EXPENSE', e.id, {
          clientId: e.clientId || e.id,
          groupId: e.groupId,
          title: e.title,
          amount: e.amount,
          currency: e.currency,
          category: e.category,
          paidById: e.paidById,
          paidByName: e.paidByName,
          splitType: e.splitType,
          splits: e.splits,
          date: e.date,
          notes: e.notes,
        });
      }
    }

    for (const s of settlements) {
      if (s.syncStatus !== 'SYNCED') {
        await SyncQueueStorage.enqueue('CREATE_SETTLEMENT', s.id, {
          clientId: s.clientId || s.id,
          groupId: s.groupId,
          fromMemberId: s.fromMemberId,
          fromMemberName: s.fromMemberName,
          toMemberId: s.toMemberId,
          toMemberName: s.toMemberName,
          amount: s.amount,
          currency: s.currency,
          paymentMethod: s.paymentMethod,
          date: s.date,
          notes: s.notes,
        });
      }
    }

    await this.refreshPendingCounts();
    this.emitDataChanged();
    await this.syncNow(true);
  }

  /**
   * Flushes the outbox queue and pulls the latest cloud snapshot when authenticated & online.
   */
  static async syncNow(forcePull = false): Promise<void> {
    if (this.inFlightSync) {
      this.pendingResync = true;
      this.pendingForcePull = this.pendingForcePull || forcePull;
      return this.inFlightSync;
    }

    this.inFlightSync = (async () => {
      let nextForcePull = forcePull;
      do {
        this.pendingResync = false;
        this.pendingForcePull = false;
        await this.executeSync(nextForcePull);
        nextForcePull = this.pendingForcePull;
      } while (this.pendingResync);
    })().finally(() => {
      this.inFlightSync = null;
      this.pendingResync = false;
      this.pendingForcePull = false;
    });

    return this.inFlightSync;
  }

  private static async executeSync(forcePull: boolean): Promise<void> {
    try {
      const accessToken = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      if (!accessToken) {
        await this.refreshPendingCounts();
        return;
      }

      const netInfo = await NetInfo.fetch().catch(() => null);
      const isOnline = netInfo
        ? Boolean(netInfo.isConnected && netInfo.isInternetReachable !== false)
        : this.state.isOnline;

      this.emitState({ isOnline });
      if (!isOnline) {
        await this.refreshPendingCounts();
        return;
      }

      this.emitState({ isSyncing: true, lastError: null });

      const queue = await SyncQueueStorage.getQueue();
      const idMap = await SyncQueueStorage.getIdMap();

      const pendingGroupDeletes = new Set<string>();
      const pendingExpenseDeletes = new Set<string>();
      const pendingSettlementDeletes = new Set<string>();

      if (queue.length > 0) {
        const pushPayload = {
          groups: [] as any[],
          groupUpdates: [] as any[],
          groupDeletions: [] as string[],
          expenses: [] as any[],
          expenseDeletions: [] as string[],
          settlements: [] as any[],
          settlementDeletions: [] as string[],
        };

        for (const item of queue) {
          switch (item.type) {
            case 'CREATE_GROUP':
              pushPayload.groups.push({
                ...item.payload,
                clientId: item.payload?.clientId || item.entityLocalId,
              });
              break;
            case 'UPDATE_GROUP':
              pushPayload.groupUpdates.push({
                groupId: idMap.groups[item.entityLocalId] || item.entityLocalId,
                updates: item.payload,
              });
              break;
            case 'DELETE_GROUP': {
              const targetId = idMap.groups[item.entityLocalId] || item.entityLocalId;
              pushPayload.groupDeletions.push(targetId);
              pendingGroupDeletes.add(item.entityLocalId);
              pendingGroupDeletes.add(targetId);
              break;
            }
            case 'CREATE_EXPENSE':
              pushPayload.expenses.push({
                ...item.payload,
                clientId: item.payload?.clientId || item.entityLocalId,
                groupId: idMap.groups[item.payload?.groupId] || item.payload?.groupId,
              });
              break;
            case 'DELETE_EXPENSE': {
              const targetId = idMap.expenses[item.entityLocalId] || item.entityLocalId;
              pushPayload.expenseDeletions.push(targetId);
              pendingExpenseDeletes.add(item.entityLocalId);
              pendingExpenseDeletes.add(targetId);
              break;
            }
            case 'CREATE_SETTLEMENT':
              pushPayload.settlements.push({
                ...item.payload,
                clientId: item.payload?.clientId || item.entityLocalId,
                groupId: idMap.groups[item.payload?.groupId] || item.payload?.groupId,
              });
              break;
            case 'DELETE_SETTLEMENT': {
              const targetId = idMap.settlements[item.entityLocalId] || item.entityLocalId;
              pushPayload.settlementDeletions.push(targetId);
              pendingSettlementDeletes.add(item.entityLocalId);
              pendingSettlementDeletes.add(targetId);
              break;
            }
          }
        }

        const pushResp = await apiClient.post('/sync/push', pushPayload);
        const pushData = pushResp.data?.data;

        if (pushData?.idMap) {
          await SyncQueueStorage.mergeIdMap(pushData.idMap);
        }

        const errIds = new Set<string>(
          (pushData?.errors || []).map((e: any) => e.id).filter(Boolean)
        );

        const remainingQueue: SyncQueueItem[] = [];
        for (const item of queue) {
          if (errIds.has(item.entityLocalId)) {
            const matchedErr = (pushData?.errors || []).find(
              (e: any) => e.id === item.entityLocalId
            );
            remainingQueue.push({
              ...item,
              retryCount: item.retryCount + 1,
              lastError: matchedErr?.message || 'Sync error',
            });
          }
        }

        await SyncQueueStorage.saveQueue(remainingQueue);
        if (pushData?.errors?.length > 0) {
          this.emitState({
            lastError: pushData.errors[0].message || 'Some items failed to sync',
          });
        }
      }

      // Pull full snapshot if requested or if we flushed items
      if (forcePull || queue.length > 0) {
        const pullResp = await apiClient.get('/sync/pull');
        const pullData = pullResp.data?.data;

        if (pullData) {
          const updatedIdMap = await SyncQueueStorage.getIdMap();
          const remoteGroups = (pullData.groups || []).map(mapGroupFromApi);
          const remoteExpenses = (pullData.expenses || []).map(mapExpenseFromApi);
          const remoteSettlements = (pullData.settlements || []).map(
            mapSettlementFromApi
          );

          await Promise.all([
            groupRepositoryInstance.reconcileWithRemote(
              remoteGroups,
              updatedIdMap.groups,
              pendingGroupDeletes
            ),
            expenseRepositoryInstance.reconcileWithRemote(
              remoteExpenses,
              remoteSettlements,
              updatedIdMap.groups,
              updatedIdMap.expenses,
              updatedIdMap.settlements,
              pendingExpenseDeletes,
              pendingSettlementDeletes
            ),
          ]);

          const nowIso = pullData.syncedAt || new Date().toISOString();
          await AsyncStorage.setItem(STORAGE_KEYS.LAST_SYNCED_AT, nowIso);
          this.emitState({ lastSyncedAt: nowIso });
          this.emitDataChanged();
        }
      }

      await this.refreshPendingCounts();
    } catch (error: any) {
      const isNetworkErr = !error?.response;
      if (isNetworkErr) {
        this.emitState({ isOnline: false });
      } else {
        this.emitState({
          lastError:
            error?.response?.data?.message ||
            error?.message ||
            'Failed to sync with server',
        });
      }
      await this.refreshPendingCounts();
    } finally {
      this.emitState({ isSyncing: false });
    }
  }
}
