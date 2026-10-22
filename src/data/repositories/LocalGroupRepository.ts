import AsyncStorage from '@react-native-async-storage/async-storage';
import { IGroupRepository } from '../../domain/repositories/GroupRepository';
import {
  Group,
  CreateGroupDto,
  CURRENCIES,
  GroupMember,
} from '../../domain/models/Group';

const STORAGE_KEY = '@freesplit_groups_v1';

export class LocalGroupRepository implements IGroupRepository {
  private inMemoryCache: Group[] | null = null;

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
        name: dto.name.trim(),
        description: dto.description?.trim() || undefined,
        type: dto.type,
        currency: dto.currency,
        currencySymbol,
        icon: dto.icon || '🤝',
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

      this.inMemoryCache = updated;
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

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
    this.inMemoryCache = groups;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(groups));

    return { ...updatedGroup };
  }

  async deleteGroup(id: string): Promise<void> {
    const groups = await this.getGroups();
    const filtered = groups.filter((g) => g.id !== id);
    this.inMemoryCache = filtered;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  }
}

export const groupRepositoryInstance = new LocalGroupRepository();
