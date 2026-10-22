import { LocalGroupRepository } from '../src/data/repositories/LocalGroupRepository';
import { MockContactRepository } from '../src/data/repositories/MockContactRepository';
import { CreateGroupDto, GROUP_TYPES, CURRENCIES } from '../src/domain/models/Group';
import { InviteService } from '../src/data/services/InviteService';

describe('Create Group Feature - Unit Tests', () => {
  let groupRepo: LocalGroupRepository;
  let contactRepo: MockContactRepository;

  beforeEach(() => {
    groupRepo = new LocalGroupRepository();
    contactRepo = new MockContactRepository();
  });

  describe('LocalGroupRepository', () => {
    it('creates a new group and persists all fields correctly', async () => {
      const dto: CreateGroupDto = {
        name: 'Goa Trip 2026',
        description: 'Annual beach vacation expenses',
        type: 'TRIP',
        currency: 'INR',
        icon: '✈',
        members: [
          { id: 'owner_1', name: 'Aaditya', email: 'aaditya@example.com', role: 'OWNER' },
          { id: 'member_2', name: 'Priya', email: 'priya@example.com', role: 'MEMBER' },
        ],
        settings: {
          defaultSplitType: 'EQUAL',
          simplifyDebts: true,
          membersCanAddExpenses: true,
          membersCanInvite: true,
          visibility: 'PRIVATE',
        },
      };

      const group = await groupRepo.createGroup(dto, 'owner_1');

      expect(group.id).toBeDefined();
      expect(group.name).toBe('Goa Trip 2026');
      expect(group.description).toBe('Annual beach vacation expenses');
      expect(group.type).toBe('TRIP');
      expect(group.currency).toBe('INR');
      expect(group.currencySymbol).toBe('₹');
      expect(group.icon).toBe('✈');
      expect(group.members).toHaveLength(2);
      expect(group.members[0].role).toBe('OWNER');
      expect(group.settings.simplifyDebts).toBe(true);
      expect(group.settings.defaultSplitType).toBe('EQUAL');

      // Verify retrieval
      const fetched = await groupRepo.getGroupById(group.id);
      expect(fetched).not.toBeNull();
      expect(fetched?.name).toBe('Goa Trip 2026');

      const all = await groupRepo.getGroups();
      expect(all.length).toBeGreaterThanOrEqual(1);
    });

    it('supports multiple groups with different currencies and types', async () => {
      const group1 = await groupRepo.createGroup(
        {
          name: 'Euro Trip',
          type: 'TRIP',
          currency: 'EUR',
          icon: '✈',
          members: [{ id: 'u1', name: 'Alex' }],
          settings: {
            defaultSplitType: 'EQUAL',
            simplifyDebts: true,
            membersCanAddExpenses: true,
            membersCanInvite: false,
            visibility: 'INVITE_ONLY',
          },
        },
        'u1'
      );

      const group2 = await groupRepo.createGroup(
        {
          name: 'Flat 402',
          type: 'HOME',
          currency: 'INR',
          icon: '🏠',
          members: [{ id: 'u1', name: 'Alex' }],
          settings: {
            defaultSplitType: 'EXACT',
            simplifyDebts: false,
            membersCanAddExpenses: true,
            membersCanInvite: true,
            visibility: 'PRIVATE',
          },
        },
        'u1'
      );

      expect(group1.currencySymbol).toBe('€');
      expect(group2.currencySymbol).toBe('₹');

      const all = await groupRepo.getGroups();
      expect(all.some((g) => g.id === group1.id)).toBe(true);
      expect(all.some((g) => g.id === group2.id)).toBe(true);
    });
  });

  describe('MockContactRepository', () => {
    it('returns contact list and filters by name or email query', async () => {
      const contacts = await contactRepo.getContacts();
      expect(contacts.length).toBeGreaterThan(0);

      const priya = await contactRepo.searchContacts('Priya');
      expect(priya.length).toBe(1);
      expect(priya[0].name).toBe('Priya Sharma');

      const emptySearch = await contactRepo.searchContacts('NonexistentPersonXYZ');
      expect(emptySearch).toHaveLength(0);
    });
  });

  describe('InviteService', () => {
    it('generates consistent invite code and link from group id', () => {
      const code = InviteService.generateInviteCode('grp_123456_abcde');
      expect(code.startsWith('FS-')).toBe(true);

      const link = InviteService.getInviteLink('grp_123456_abcde');
      expect(link).toContain('https://freesplit.app/join/FS-');
    });
  });

  describe('Domain constants', () => {
    it('provides all expected group types and currencies', () => {
      const types = GROUP_TYPES.map((gt) => gt.type);
      expect(types).toContain('TRIP');
      expect(types).toContain('HOME');
      expect(types).toContain('FRIENDS');
      expect(types).toContain('COUPLE');
      expect(types).toContain('FAMILY');
      expect(types).toContain('OFFICE');
      expect(types).toContain('OTHER');

      expect(CURRENCIES.INR.symbol).toBe('₹');
      expect(CURRENCIES.USD.symbol).toBe('$');
      expect(CURRENCIES.EUR.symbol).toBe('€');
      expect(CURRENCIES.GBP.symbol).toBe('£');
      expect(CURRENCIES.AED.symbol).toBe('د.إ');
    });
  });
});
