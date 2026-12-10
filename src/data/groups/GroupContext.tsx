import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { Group, CreateGroupDto } from '../../domain/models/Group';
import { IGroupRepository } from '../../domain/repositories/GroupRepository';
import { remoteGroupRepositoryInstance } from '../repositories/RemoteGroupRepository';
import { useAuth } from '../auth/AuthContext';
import { SyncEngine } from '../sync/SyncEngine';

interface GroupContextType {
  groups: Group[];
  isLoading: boolean;
  error: string | null;
  createGroup: (dto: CreateGroupDto) => Promise<Group>;
  updateGroup: (id: string, updates: Partial<Group>) => Promise<Group>;
  refreshGroups: () => Promise<void>;
  getGroupById: (id: string) => Group | undefined;
  deleteGroup: (id: string) => Promise<void>;
}

const GroupContext = createContext<GroupContextType>({
  groups: [],
  isLoading: false,
  error: null,
  createGroup: async () => {
    throw new Error('GroupContext not initialized');
  },
  updateGroup: async () => {
    throw new Error('GroupContext not initialized');
  },
  refreshGroups: async () => {},
  getGroupById: () => undefined,
  deleteGroup: async () => {},
});

interface GroupProviderProps {
  children: React.ReactNode;
  repository?: IGroupRepository;
}

export const GroupProvider: React.FC<GroupProviderProps> = ({
  children,
  repository = remoteGroupRepositoryInstance,
}) => {
  const { user } = useAuth();
  const [groups, setGroups] = useState<Group[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refreshGroups = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      await SyncEngine.syncNow(true).catch(() => {});
      const loaded = await repository.getGroups();
      setGroups(loaded);
    } catch (err) {
      console.error('[GroupContext] Failed to load groups:', err);
      setError('Failed to load groups. Pull to retry.');
    } finally {
      setIsLoading(false);
    }
  }, [repository]);

  useEffect(() => {
    refreshGroups();
    const unsubscribe = SyncEngine.subscribeDataChanged(() => {
      repository.getGroups().then(setGroups).catch(() => {});
    });
    return unsubscribe;
  }, [refreshGroups, repository]);

  const createGroup = async (dto: CreateGroupDto): Promise<Group> => {
    try {
      setError(null);
      const ownerId = user?.id || 'current_user';
      const created = await repository.createGroup(dto, ownerId);
      // Immediately update local state so Home screen has the group without delay
      setGroups((prev) => [created, ...prev.filter((g) => g.id !== created.id)]);
      return created;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not create group';
      setError(msg);
      throw err;
    }
  };

  const updateGroup = async (
    id: string,
    updates: Partial<Group>
  ): Promise<Group> => {
    try {
      setError(null);
      const updated = await repository.updateGroup(id, updates);
      setGroups((prev) => prev.map((g) => (g.id === id ? updated : g)));
      return updated;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not update group';
      setError(msg);
      throw err;
    }
  };

  const getGroupById = useCallback(
    (id: string): Group | undefined => {
      return groups.find((g) => g.id === id || g.clientId === id);
    },
    [groups]
  );

  const deleteGroup = async (id: string): Promise<void> => {
    try {
      await repository.deleteGroup(id);
      setGroups((prev) => prev.filter((g) => g.id !== id));
    } catch (err) {
      console.error('[GroupContext] Error deleting group:', err);
      throw err;
    }
  };

  return (
    <GroupContext.Provider
      value={{
        groups,
        isLoading,
        error,
        createGroup,
        updateGroup,
        refreshGroups,
        getGroupById,
        deleteGroup,
      }}
    >
      {children}
    </GroupContext.Provider>
  );
};

export const useGroups = () => useContext(GroupContext);
