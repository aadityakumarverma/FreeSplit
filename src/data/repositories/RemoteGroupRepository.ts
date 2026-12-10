import { IGroupRepository } from '../../domain/repositories/GroupRepository';
import { Group, CreateGroupDto } from '../../domain/models/Group';
import { groupRepositoryInstance } from './LocalGroupRepository';
import { expenseRepositoryInstance } from './LocalExpenseRepository';
import { SyncQueueStorage } from '../sync/SyncQueueStorage';
import { SyncEngine } from '../sync/SyncEngine';

export class RemoteGroupRepository implements IGroupRepository {
  async getGroups(): Promise<Group[]> {
    return groupRepositoryInstance.getGroups();
  }

  async getGroupById(id: string): Promise<Group | null> {
    const groups = await groupRepositoryInstance.getGroups();
    const found = groups.find((g) => g.id === id || g.clientId === id);
    return found ? { ...found } : null;
  }

  async createGroup(dto: CreateGroupDto, ownerId: string): Promise<Group> {
    const created = await groupRepositoryInstance.createGroup(dto, ownerId);

    await SyncQueueStorage.enqueue('CREATE_GROUP', created.id, {
      clientId: created.clientId || created.id,
      name: created.name,
      description: created.description,
      type: created.type,
      currency: created.currency,
      icon: created.icon,
      members: created.members.map((m) => ({
        id: m.id,
        name: m.name,
        email: m.email,
        avatar: m.avatar,
        role: m.role,
      })),
      settings: created.settings,
    });

    await SyncEngine.refreshPendingCounts();
    SyncEngine.syncNow(false).catch(() => {});

    return created;
  }

  async updateGroup(id: string, groupData: Partial<Group>): Promise<Group> {
    const updated = await groupRepositoryInstance.updateGroup(id, {
      ...groupData,
      syncStatus: 'PENDING',
    });

    await SyncQueueStorage.enqueue('UPDATE_GROUP', id, {
      name: groupData.name,
      description: groupData.description,
      type: groupData.type,
      icon: groupData.icon,
      settings: groupData.settings,
    });

    await SyncEngine.refreshPendingCounts();
    SyncEngine.syncNow(false).catch(() => {});

    return updated;
  }

  async deleteGroup(id: string): Promise<void> {
    await groupRepositoryInstance.deleteGroup(id);
    await expenseRepositoryInstance.deleteByGroupId(id);

    await SyncQueueStorage.enqueue('DELETE_GROUP', id, { id });
    await SyncEngine.refreshPendingCounts();
    SyncEngine.syncNow(false).catch(() => {});
  }
}

export const remoteGroupRepositoryInstance = new RemoteGroupRepository();
