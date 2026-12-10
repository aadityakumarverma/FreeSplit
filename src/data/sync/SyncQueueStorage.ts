import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../api/apiClient';

export type SyncOperationType =
  | 'CREATE_GROUP'
  | 'UPDATE_GROUP'
  | 'DELETE_GROUP'
  | 'CREATE_EXPENSE'
  | 'DELETE_EXPENSE'
  | 'CREATE_SETTLEMENT'
  | 'DELETE_SETTLEMENT';

export interface SyncQueueItem {
  opId: string;
  type: SyncOperationType;
  entityLocalId: string;
  payload: any;
  createdAt: string;
  retryCount: number;
  lastError?: string;
}

export interface SyncIdMap {
  groups: Record<string, string>;
  expenses: Record<string, string>;
  settlements: Record<string, string>;
  members: Record<string, Record<string, string>>;
}

const EMPTY_ID_MAP: SyncIdMap = {
  groups: {},
  expenses: {},
  settlements: {},
  members: {},
};

export class SyncQueueStorage {
  private static queueCache: SyncQueueItem[] | null = null;
  private static idMapCache: SyncIdMap | null = null;

  static async getQueue(): Promise<SyncQueueItem[]> {
    if (this.queueCache !== null) {
      return [...this.queueCache];
    }
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.SYNC_QUEUE);
      const parsed: SyncQueueItem[] = raw ? JSON.parse(raw) : [];
      this.queueCache = Array.isArray(parsed) ? parsed : [];
      return [...this.queueCache];
    } catch (err) {
      console.warn('[SyncQueueStorage] Failed to read sync queue:', err);
      return [];
    }
  }

  static async saveQueue(queue: SyncQueueItem[]): Promise<void> {
    this.queueCache = [...queue];
    await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(queue));
  }

  static async enqueue(
    type: SyncOperationType,
    entityLocalId: string,
    payload: any
  ): Promise<SyncQueueItem[]> {
    const queue = await this.getQueue();
    const now = new Date().toISOString();
    const newItem: SyncQueueItem = {
      opId: `op_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      type,
      entityLocalId,
      payload,
      createdAt: now,
      retryCount: 0,
    };

    let nextQueue = [...queue];

    if (type === 'UPDATE_GROUP') {
      const pendingCreateIdx = nextQueue.findIndex(
        (q) => q.type === 'CREATE_GROUP' && q.entityLocalId === entityLocalId
      );
      if (pendingCreateIdx !== -1) {
        nextQueue[pendingCreateIdx] = {
          ...nextQueue[pendingCreateIdx],
          payload: {
            ...nextQueue[pendingCreateIdx].payload,
            ...payload,
            settings: payload.settings
              ? {
                  ...nextQueue[pendingCreateIdx].payload?.settings,
                  ...payload.settings,
                }
              : nextQueue[pendingCreateIdx].payload?.settings,
          },
        };
        await this.saveQueue(nextQueue);
        return nextQueue;
      }

      const pendingUpdateIdx = nextQueue.findIndex(
        (q) => q.type === 'UPDATE_GROUP' && q.entityLocalId === entityLocalId
      );
      if (pendingUpdateIdx !== -1) {
        nextQueue[pendingUpdateIdx] = {
          ...nextQueue[pendingUpdateIdx],
          payload: {
            ...nextQueue[pendingUpdateIdx].payload,
            ...payload,
            settings: payload.settings
              ? {
                  ...nextQueue[pendingUpdateIdx].payload?.settings,
                  ...payload.settings,
                }
              : nextQueue[pendingUpdateIdx].payload?.settings,
          },
        };
        await this.saveQueue(nextQueue);
        return nextQueue;
      }
    }

    if (type === 'DELETE_GROUP') {
      const hadUnsyncedCreate = nextQueue.some(
        (q) => q.type === 'CREATE_GROUP' && q.entityLocalId === entityLocalId
      );
      // Remove any pending ops for this group or child expenses/settlements targeting this local group
      nextQueue = nextQueue.filter(
        (q) =>
          q.entityLocalId !== entityLocalId &&
          q.payload?.groupId !== entityLocalId
      );
      if (hadUnsyncedCreate) {
        await this.saveQueue(nextQueue);
        return nextQueue;
      }
    }

    if (type === 'DELETE_EXPENSE') {
      const hadUnsyncedCreate = nextQueue.some(
        (q) => q.type === 'CREATE_EXPENSE' && q.entityLocalId === entityLocalId
      );
      if (hadUnsyncedCreate) {
        nextQueue = nextQueue.filter((q) => q.entityLocalId !== entityLocalId);
        await this.saveQueue(nextQueue);
        return nextQueue;
      }
    }

    if (type === 'DELETE_SETTLEMENT') {
      const hadUnsyncedCreate = nextQueue.some(
        (q) => q.type === 'CREATE_SETTLEMENT' && q.entityLocalId === entityLocalId
      );
      if (hadUnsyncedCreate) {
        nextQueue = nextQueue.filter((q) => q.entityLocalId !== entityLocalId);
        await this.saveQueue(nextQueue);
        return nextQueue;
      }
    }

    // Avoid duplicate creates for same entityLocalId
    if (
      type === 'CREATE_GROUP' ||
      type === 'CREATE_EXPENSE' ||
      type === 'CREATE_SETTLEMENT'
    ) {
      const exists = nextQueue.some(
        (q) => q.type === type && q.entityLocalId === entityLocalId
      );
      if (exists) {
        return nextQueue;
      }
    }

    nextQueue.push(newItem);
    await this.saveQueue(nextQueue);
    return nextQueue;
  }

  static async clearQueue(): Promise<void> {
    this.queueCache = [];
    await AsyncStorage.removeItem(STORAGE_KEYS.SYNC_QUEUE);
  }

  static async getIdMap(): Promise<SyncIdMap> {
    if (this.idMapCache !== null) {
      return {
        groups: { ...this.idMapCache.groups },
        expenses: { ...this.idMapCache.expenses },
        settlements: { ...this.idMapCache.settlements },
        members: { ...this.idMapCache.members },
      };
    }
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.SYNC_ID_MAP);
      const parsed = raw ? JSON.parse(raw) : null;
      this.idMapCache = parsed
        ? {
            groups: parsed.groups || {},
            expenses: parsed.expenses || {},
            settlements: parsed.settlements || {},
            members: parsed.members || {},
          }
        : { ...EMPTY_ID_MAP };
      return this.idMapCache;
    } catch {
      return { ...EMPTY_ID_MAP };
    }
  }

  static async mergeIdMap(partial: Partial<SyncIdMap>): Promise<SyncIdMap> {
    const current = await this.getIdMap();
    const merged: SyncIdMap = {
      groups: { ...current.groups, ...(partial.groups || {}) },
      expenses: { ...current.expenses, ...(partial.expenses || {}) },
      settlements: { ...current.settlements, ...(partial.settlements || {}) },
      members: { ...current.members, ...(partial.members || {}) },
    };
    this.idMapCache = merged;
    await AsyncStorage.setItem(STORAGE_KEYS.SYNC_ID_MAP, JSON.stringify(merged));
    return merged;
  }

  static resetCacheForTest() {
    this.queueCache = null;
    this.idMapCache = null;
  }
}
