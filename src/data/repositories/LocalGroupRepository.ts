import AsyncStorage from '@react-native-async-storage/async-storage';
import { IGroupRepository } from '../../domain/repositories/GroupRepository';
import {
  Group,
  CreateGroupDto,
  CURRENCIES,
  GroupMember,
} from '../../domain/models/Group';

const STORAGE_KEY = '@freesplit_groups_v1';
const GUEST_IDS = new Set(['current_user', 'owner_user', 'guest_local']);

export class LocalGroupRepository implements IGroupRepository {
  private inMemoryCache: Group[] | null = null;

  private async persist(groups: Group[]): Promise<void> {
    this.inMemoryCache = groups;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(groups));
  }

  invalidateCache(): void {
    this.inMemoryCache = null;
  }

  async getGroups(): Promise<Group[]> {
    try {
      if (this.inMemoryCache !== null) {
        return [...this.inMemoryCache];
      }

      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) {
        this.inMemoryCache = [];
        return [];
      }

      const parsed: Group[] = JSON.parse(raw);
      this.inMemoryCache = parsed;
      return [...parsed];
    } catch (error) {
      console.warn('[LocalGroupRepository] Failed to load groups from storage:', error);
      return this.inMemoryCache ? [...this.inMemoryCache] : [];
    }
  }

  async getGroupById(id: string): Promise<Group | null> {
    const groups = await this.getGroups();
    const found = groups.find((g) => g.id === id);
    return found ? { ...found } : null;
  }

  async createGroup(dto: CreateGroupDto, ownerId: string): Promise<Group> {
    try {
      const now = new Date().toISOString();
      const newGroupId = `grp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const currencySymbol = CURRENCIES[dto.currency]?.symbol || '₹';

      // Ensure members have full GroupMember structure
      const formattedMembers: GroupMember[] = dto.members.map((m, index) => ({
        id: m.id,
        name: m.name.trim(),
        email: m.email?.trim(),
        avatar: m.avatar || m.name.trim().charAt(0).toUpperCase(),
        role: m.role || (index === 0 ? 'OWNER' : 'MEMBER'),
        joinedAt: now,
      }));

      const newGroup: Group = {
        id: newGroupId,
        clientId: newGroupId,
        syncStatus: 'LOCAL_ONLY',
        name: dto.name.trim(),
        description: dto.description?.trim() || undefined,
        type: dto.type,
        currency: dto.currency,
        currencySymbol,
        icon: dto.icon || 'friends',
        ownerId,
        members: formattedMembers,
        settings: { ...dto.settings },
        createdAt: now,
        updatedAt: now,
        totalExpenses: 0,
        userBalance: 0,
      };

      const existing = await this.getGroups();
      const updated = [newGroup, ...existing];

      await this.persist(updated);

      return { ...newGroup };
    } catch (error) {
      console.error('[LocalGroupRepository] Error creating group:', error);
      throw new Error('Failed to create group. Please try again.');
    }
  }

  async updateGroup(id: string, updates: Partial<Group>): Promise<Group> {
    const groups = await this.getGroups();
    const index = groups.findIndex((g) => g.id === id);

    if (index === -1) {
      throw new Error(`Group with id ${id} not found.`);
    }

    const updatedGroup: Group = {
      ...groups[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    groups[index] = updatedGroup;
    await this.persist(groups);

    return { ...updatedGroup };
  }

  async deleteGroup(id: string): Promise<void> {
    const groups = await this.getGroups();
    const filtered = groups.filter((g) => g.id !== id);
    await this.persist(filtered);
  }

  async saveGroupRecord(group: Group): Promise<void> {
    const groups = await this.getGroups();
    const idx = groups.findIndex(
      (g) => g.id === group.id || (group.clientId && g.clientId === group.clientId)
    );
    const next = [...groups];
    if (idx !== -1) {
      next[idx] = group;
    } else {
      next.unshift(group);
    }
    await this.persist(next);
  }

  /**
   * Reconciles local groups with a fresh cloud snapshot while keeping unsynced local groups.
   */
  async reconcileWithRemote(
    remoteGroups: Group[],
    groupIdMap: Record<string, string>,
    pendingDeleteIds: Set<string>
  ): Promise<Group[]> {
    const localGroups = await this.getGroups();
    const remoteById = new Map<string, Group>();
    remoteGroups.forEach((rg) => {
      remoteById.set(rg.id, { ...rg, syncStatus: 'SYNCED' });
    });

    const unsyncedLocal = localGroups.filter((lg) => {
      if (pendingDeleteIds.has(lg.id)) return false;
      const mappedId = groupIdMap[lg.id] || lg.id;
      if (remoteById.has(mappedId)) return false;
      return lg.syncStatus !== 'SYNCED';
    });

    const merged = [
      ...unsyncedLocal,
      ...Array.from(remoteById.values()).filter((rg) => !pendingDeleteIds.has(rg.id)),
    ];
    merged.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );

    await this.persist(merged);
    return merged;
  }

  /**
   * Remaps guest placeholder owner/member IDs to the newly signed-in user ID.
   */
  async remapGuestUser(
    userId: string,
    userName?: string,
    userEmail?: string,
    userAvatar?: string
  ): Promise<void> {
    const groups = await this.getGroups();
    let changed = false;
    const updated = groups.map((g) => {
      const ownerNeedsUpdate = GUEST_IDS.has(g.ownerId);
      const nextMembers = g.members.map((m) => {
        if (GUEST_IDS.has(m.id) || m.id === userId) {
          changed = true;
          return {
            ...m,
            id: userId,
            name: userName || m.name,
            email: userEmail || m.email,
            avatar: userAvatar || m.avatar,
          };
        }
        return m;
      });
      if (ownerNeedsUpdate) changed = true;
      return {
        ...g,
        ownerId: ownerNeedsUpdate ? userId : g.ownerId,
        members: nextMembers,
      };
    });

    if (changed) {
      await this.persist(updated);
    }
  }
}

export const groupRepositoryInstance = new LocalGroupRepository();
