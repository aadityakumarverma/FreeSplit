import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { apiClient, STORAGE_KEYS } from '../src/data/api/apiClient';
import { SyncQueueStorage } from '../src/data/sync/SyncQueueStorage';
import { SyncEngine } from '../src/data/sync/SyncEngine';
import { groupRepositoryInstance } from '../src/data/repositories/LocalGroupRepository';
import { expenseRepositoryInstance } from '../src/data/repositories/LocalExpenseRepository';
import { remoteGroupRepositoryInstance } from '../src/data/repositories/RemoteGroupRepository';
import { remoteExpenseRepositoryInstance } from '../src/data/repositories/RemoteExpenseRepository';

jest.mock('../src/data/api/apiClient', () => {
  const actual = jest.requireActual('../src/data/api/apiClient');
  return {
    ...actual,
    apiClient: {
      post: jest.fn(),
      get: jest.fn(),
      patch: jest.fn(),
      delete: jest.fn(),
    },
  };
});

describe('Offline-First & Guest-to-Cloud Sync Engine', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    SyncQueueStorage.resetCacheForTest();
    groupRepositoryInstance.invalidateCache();
    expenseRepositoryInstance.invalidateCache();
    jest.clearAllMocks();
    (NetInfo.fetch as jest.Mock).mockResolvedValue({
      isConnected: true,
      isInternetReachable: true,
    });
  });

  it('coalesces CREATE_GROUP + UPDATE_GROUP and cancels unsynced DELETE_GROUP with child items', async () => {
    await SyncQueueStorage.enqueue('CREATE_GROUP', 'grp_1', {
      clientId: 'grp_1',
      name: 'Goa Trip',
      settings: { simplifyDebts: true },
    });

    await SyncQueueStorage.enqueue('UPDATE_GROUP', 'grp_1', {
      name: 'Goa Beach Trip',
      settings: { defaultSplitType: 'EXACT' },
    });

    await SyncQueueStorage.enqueue('CREATE_EXPENSE', 'exp_1', {
      clientId: 'exp_1',
      groupId: 'grp_1',
      title: 'Cab',
      amount: 500,
    });

    let queue = await SyncQueueStorage.getQueue();
    expect(queue).toHaveLength(2);
    expect(queue[0].payload.name).toBe('Goa Beach Trip');
    expect(queue[0].payload.settings).toEqual({
      simplifyDebts: true,
      defaultSplitType: 'EXACT',
    });

    await SyncQueueStorage.enqueue('DELETE_GROUP', 'grp_1', { id: 'grp_1' });
    queue = await SyncQueueStorage.getQueue();
    expect(queue).toHaveLength(0);
  });

  it('creates groups, expenses, and settlements in guest/offline mode and migrates them on login', async () => {
    // 1. Guest creates a group, expense, and settlement with no access token
    const group = await remoteGroupRepositoryInstance.createGroup(
      {
        name: 'Weekend Trip',
        type: 'TRIP',
        currency: 'INR',
        icon: '✈',
        members: [
          { id: 'current_user', name: 'You', role: 'OWNER' },
          { id: 'c1', name: 'Aarav', email: 'aarav@example.com', role: 'MEMBER' },
        ],
        settings: {
          defaultSplitType: 'EQUAL',
          simplifyDebts: true,
          membersCanAddExpenses: true,
          membersCanInvite: true,
          visibility: 'PRIVATE',
        },
      },
      'current_user'
    );

    await remoteExpenseRepositoryInstance.createExpense({
      groupId: group.id,
      title: 'Hotel',
      amount: 2000,
      currency: 'INR',
      category: 'TRAVEL',
      paidById: 'current_user',
      paidByName: 'You',
      splitType: 'EQUAL',
      splits: [
        { memberId: 'current_user', memberName: 'You', amount: 1000 },
        { memberId: 'c1', memberName: 'Aarav', amount: 1000 },
      ],
    });

    await remoteExpenseRepositoryInstance.createSettlement({
      groupId: group.id,
      fromMemberId: 'c1',
      fromMemberName: 'Aarav',
      toMemberId: 'current_user',
      toMemberName: 'You',
      amount: 500,
      currency: 'INR',
      paymentMethod: 'UPI',
    });

    const pendingBeforeLogin = await SyncEngine.refreshPendingCounts();
    expect(pendingBeforeLogin).toBe(3);
    expect(apiClient.post).not.toHaveBeenCalled();

    // 2. User logs in -> backend token stored -> migrateGuestDataAndSync runs
    await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, 'jwt_token_123');

    (apiClient.post as jest.Mock).mockResolvedValue({
      data: {
        data: {
          idMap: {
            groups: { [group.id]: '675f00000000000000000001' },
            expenses: {},
            settlements: {},
            members: {},
          },
          errors: [],
        },
      },
    });

    (apiClient.get as jest.Mock).mockResolvedValue({
      data: {
        data: {
          groups: [
            {
              _id: '675f00000000000000000001',
              clientId: group.id,
              name: 'Weekend Trip',
              type: 'TRIP',
              currency: 'INR',
              currencySymbol: '₹',
              icon: '✈',
              ownerId: '675f00000000000000000099',
              members: [
                { userId: '675f00000000000000000099', name: 'Aaditya', role: 'OWNER' },
                { userId: '675f00000000000000000088', name: 'Aarav', role: 'MEMBER' },
              ],
              settings: group.settings,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ],
          expenses: [
            {
              _id: '675f00000000000000000011',
              groupId: '675f00000000000000000001',
              title: 'Hotel',
              amount: 2000,
              currency: 'INR',
              currencySymbol: '₹',
              category: 'TRAVEL',
              paidById: '675f00000000000000000099',
              paidByName: 'Aaditya',
              splitType: 'EQUAL',
              splits: [
                { memberId: '675f00000000000000000099', memberName: 'Aaditya', amount: 1000 },
                { memberId: '675f00000000000000000088', memberName: 'Aarav', amount: 1000 },
              ],
              date: new Date().toISOString(),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ],
          settlements: [
            {
              _id: '675f00000000000000000021',
              groupId: '675f00000000000000000001',
              fromMemberId: '675f00000000000000000088',
              fromMemberName: 'Aarav',
              toMemberId: '675f00000000000000000099',
              toMemberName: 'Aaditya',
              amount: 500,
              currency: 'INR',
              currencySymbol: '₹',
              paymentMethod: 'UPI',
              date: new Date().toISOString(),
              createdAt: new Date().toISOString(),
            },
          ],
          syncedAt: new Date().toISOString(),
        },
      },
    });

    await SyncEngine.migrateGuestDataAndSync(
      '675f00000000000000000099',
      'Aaditya',
      'aaditya@example.com'
    );

    expect(apiClient.post).toHaveBeenCalledWith(
      '/sync/push',
      expect.objectContaining({
        groups: expect.arrayContaining([
          expect.objectContaining({ clientId: group.id, name: 'Weekend Trip' }),
        ]),
        expenses: expect.arrayContaining([
          expect.objectContaining({ title: 'Hotel', amount: 2000 }),
        ]),
        settlements: expect.arrayContaining([
          expect.objectContaining({ amount: 500 }),
        ]),
      })
    );
    expect(apiClient.get).toHaveBeenCalledWith('/sync/pull');

    const queueAfter = await SyncQueueStorage.getQueue();
    expect(queueAfter).toHaveLength(0);

    const syncedGroups = await groupRepositoryInstance.getGroups();
    expect(syncedGroups).toHaveLength(1);
    expect(syncedGroups[0].id).toBe('675f00000000000000000001');
    expect(syncedGroups[0].clientId).toBe(group.id);
    expect(syncedGroups[0].syncStatus).toBe('SYNCED');
  });

  it('keeps offline entries queued while offline and syncs once online', async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, 'jwt_token_123');
    (NetInfo.fetch as jest.Mock).mockResolvedValue({
      isConnected: false,
      isInternetReachable: false,
    });

    await remoteGroupRepositoryInstance.createGroup(
      {
        name: 'Offline Group',
        type: 'FRIENDS',
        currency: 'INR',
        icon: '🤝',
        members: [{ id: 'user_1', name: 'Aaditya', role: 'OWNER' }],
        settings: {
          defaultSplitType: 'EQUAL',
          simplifyDebts: true,
          membersCanAddExpenses: true,
          membersCanInvite: true,
          visibility: 'PRIVATE',
        },
      },
      'user_1'
    );

    expect(apiClient.post).not.toHaveBeenCalled();
    expect(await SyncQueueStorage.getQueue()).toHaveLength(1);

    // Network comes back online
    (NetInfo.fetch as jest.Mock).mockResolvedValue({
      isConnected: true,
      isInternetReachable: true,
    });
    (apiClient.post as jest.Mock).mockResolvedValue({
      data: { data: { idMap: { groups: {}, expenses: {}, settlements: {}, members: {} }, errors: [] } },
    });
    (apiClient.get as jest.Mock).mockResolvedValue({
      data: { data: { groups: [], expenses: [], settlements: [], syncedAt: new Date().toISOString() } },
    });

    await SyncEngine.syncNow(true);
    expect(apiClient.post).toHaveBeenCalledTimes(1);
    expect(await SyncQueueStorage.getQueue()).toHaveLength(0);
  });
});
