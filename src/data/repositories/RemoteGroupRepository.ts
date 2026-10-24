import { IGroupRepository } from '../../domain/repositories/GroupRepository';
import { Group, CreateGroupDto } from '../../domain/models/Group';
import { apiClient } from '../api/apiClient';
import { LocalGroupRepository } from './LocalGroupRepository';

export class RemoteGroupRepository implements IGroupRepository {
  private localRepo = new LocalGroupRepository();

  private mapToDomain(doc: any): Group {
    return {
      id: doc._id?.toString() || doc.id,
      name: doc.name,
      description: doc.description,
      type: doc.type || 'OTHER',
      currency: doc.currency || 'INR',
      currencySymbol: doc.currencySymbol || '₹',
      icon: doc.icon || '💰',
      ownerId: doc.ownerId?.toString() || doc.ownerId,
      members: (doc.members || []).map((m: any) => ({
        id: (m.userId || m.id || m._id)?.toString(),
        name: m.name,
        email: m.email,
        avatar: m.avatar || m.name?.charAt(0).toUpperCase(),
        role: m.role || 'MEMBER',
        joinedAt:
          typeof m.joinedAt === 'string'
            ? m.joinedAt
            : m.joinedAt
            ? new Date(m.joinedAt).toISOString()
            : new Date().toISOString(),
      })),
      settings: doc.settings || {
        defaultSplitType: 'EQUAL',
        simplifyDebts: true,
        membersCanAddExpenses: true,
        membersCanInvite: true,
        visibility: 'PRIVATE',
      },
      createdAt:
        typeof doc.createdAt === 'string'
          ? doc.createdAt
          : doc.createdAt
          ? new Date(doc.createdAt).toISOString()
          : new Date().toISOString(),
      updatedAt:
        typeof doc.updatedAt === 'string'
          ? doc.updatedAt
          : doc.updatedAt
          ? new Date(doc.updatedAt).toISOString()
          : new Date().toISOString(),
    };
  }

  async getGroups(): Promise<Group[]> {
    try {
      const response = await apiClient.get('/groups');
      const backendGroups = response.data.data;
      if (Array.isArray(backendGroups)) {
        const groups = backendGroups.map(this.mapToDomain);
        return groups;
      }
      return await this.localRepo.getGroups();
    } catch (error) {
      console.log('ℹ️ RemoteGroupRepository: fetching from local cache (offline/unauthenticated)');
      return await this.localRepo.getGroups();
    }
  }

  async getGroupById(id: string): Promise<Group | null> {
    try {
      const response = await apiClient.get(`/groups/${id}`);
      return this.mapToDomain(response.data.data);
    } catch (error) {
      return await this.localRepo.getGroupById(id);
    }
  }

  async createGroup(dto: CreateGroupDto, ownerId: string): Promise<Group> {
    try {
      const payload = {
        name: dto.name,
        description: dto.description,
        type: dto.type,
        currency: dto.currency,
        icon: dto.icon,
        members: dto.members.map((m) => ({
          name: m.name,
          email: m.email,
          avatar: m.avatar,
          role: m.role,
        })),
        settings: dto.settings,
      };

      const response = await apiClient.post('/groups', payload);
      const created = this.mapToDomain(response.data.data);
      // Cache locally
      await this.localRepo.createGroup(dto, ownerId).catch(() => {});
      return created;
    } catch (error) {
      console.warn('Backend group creation error, saving locally:', error);
      return await this.localRepo.createGroup(dto, ownerId);
    }
  }

  async updateGroup(id: string, groupData: Partial<Group>): Promise<Group> {
    // Currently update locally
    return await this.localRepo.updateGroup(id, groupData);
  }

  async deleteGroup(id: string): Promise<void> {
    await this.localRepo.deleteGroup(id);
  }
}

export const remoteGroupRepositoryInstance = new RemoteGroupRepository();
