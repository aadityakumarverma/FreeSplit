import { Group, CreateGroupDto } from '../models/Group';

export interface IGroupRepository {
  getGroups(): Promise<Group[]>;
  getGroupById(id: string): Promise<Group | null>;
  createGroup(groupData: CreateGroupDto, ownerId: string): Promise<Group>;
  updateGroup(id: string, groupData: Partial<Group>): Promise<Group>;
  deleteGroup(id: string): Promise<void>;
}
