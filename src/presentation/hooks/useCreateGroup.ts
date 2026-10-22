import { useState, useMemo, useRef, useCallback } from 'react';
import {
  Group,
  GroupType,
  CurrencyCode,
  SplitType,
  GroupVisibility,
  GroupMember,
  Contact,
  CreateGroupDto,
} from '../../domain/models/Group';
import { useAuth } from '../../data/auth/AuthContext';
import { useGroups } from '../../data/groups/GroupContext';

export interface UseCreateGroupReturn {
  // Form State
  name: string;
  setName: (val: string) => void;
  nameTouched: boolean;
  setNameTouched: (val: boolean) => void;
  nameError: string | null;

  description: string;
  setDescription: (val: string) => void;
  descriptionCharCount: number;

  type: GroupType;
  setType: (val: GroupType) => void;

  currency: CurrencyCode;
  setCurrency: (val: CurrencyCode) => void;

  icon: string;
  setIcon: (val: string) => void;

  members: GroupMember[];
  addMember: (contact: Contact) => void;
  removeMember: (memberId: string) => void;
  toggleMember: (contact: Contact) => void;

  // Settings
  defaultSplitType: SplitType;
  setDefaultSplitType: (val: SplitType) => void;
  simplifyDebts: boolean;
  setSimplifyDebts: (val: boolean) => void;
  membersCanAddExpenses: boolean;
  setMembersCanAddExpenses: (val: boolean) => void;
  membersCanInvite: boolean;
  setMembersCanInvite: (val: boolean) => void;
  visibility: GroupVisibility;
  setVisibility: (val: GroupVisibility) => void;

  // Submission & Validation
  isValid: boolean;
  isSubmitting: boolean;
  submitError: string | null;
  submitGroup: () => Promise<Group | null>;
  resetForm: () => void;
}

export const useCreateGroup = (): UseCreateGroupReturn => {
  const { user } = useAuth();
  const { createGroup } = useGroups();

  const ownerMember: GroupMember = useMemo(
    () => ({
      id: user?.email || 'owner_user',
      name: user?.name || 'You',
      email: user?.email || 'aaditya@example.com',
      avatar: user?.avatar || 'A',
      role: 'OWNER',
      joinedAt: new Date().toISOString(),
    }),
    [user]
  );

  // Form states
  const [name, setName] = useState('');
  const [nameTouched, setNameTouched] = useState(false);
  const [description, setDescription] = useState('');
  const [type, setType] = useState<GroupType>('FRIENDS');
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [icon, setIcon] = useState('🤝');
  const [members, setMembers] = useState<GroupMember[]>([ownerMember]);

  // Settings
  const [defaultSplitType, setDefaultSplitType] = useState<SplitType>('EQUAL');
  const [simplifyDebts, setSimplifyDebts] = useState<boolean>(true);
  const [membersCanAddExpenses, setMembersCanAddExpenses] = useState<boolean>(true);
  const [membersCanInvite, setMembersCanInvite] = useState<boolean>(true);
  const [visibility, setVisibility] = useState<GroupVisibility>('PRIVATE');

  // Submission states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const isSubmittingRef = useRef(false);

  // Validation
  const nameError = useMemo(() => {
    if (!nameTouched) return null;
    const trimmed = name.trim();
    if (trimmed.length === 0) {
      return 'Group name is required';
    }
    if (trimmed.length < 2) {
      return 'Group name must contain at least 2 characters';
    }
    if (trimmed.length > 50) {
      return 'Group name cannot exceed 50 characters';
    }
    return null;
  }, [name, nameTouched]);

  const isValid = useMemo(() => {
    const trimmed = name.trim();
    return trimmed.length >= 2 && trimmed.length <= 50 && !isSubmitting;
  }, [name, isSubmitting]);

  // Description character count
  const descriptionCharCount = description.length;

  // Member management
  const addMember = useCallback((contact: Contact) => {
    setMembers((prev) => {
      if (prev.some((m) => m.id === contact.id || m.email === contact.email)) {
        return prev;
      }
      const newMember: GroupMember = {
        id: contact.id,
        name: contact.name,
        email: contact.email,
        avatar: contact.avatar,
        role: 'MEMBER',
        joinedAt: new Date().toISOString(),
      };
      return [...prev, newMember];
    });
  }, []);

  const removeMember = useCallback(
    (memberId: string) => {
      setMembers((prev) => {
        // Protect the owner from removal
        const target = prev.find((m) => m.id === memberId);
        if (target?.role === 'OWNER') {
          return prev;
        }
        return prev.filter((m) => m.id !== memberId);
      });
    },
    []
  );

  const toggleMember = useCallback(
    (contact: Contact) => {
      setMembers((prev) => {
        const exists = prev.find(
          (m) => m.id === contact.id || (contact.email && m.email === contact.email)
        );
        if (exists) {
          if (exists.role === 'OWNER') return prev; // Cannot toggle owner
          return prev.filter((m) => m.id !== exists.id);
        } else {
          const newMember: GroupMember = {
            id: contact.id,
            name: contact.name,
            email: contact.email,
            avatar: contact.avatar,
            role: 'MEMBER',
            joinedAt: new Date().toISOString(),
          };
          return [...prev, newMember];
        }
      });
    },
    []
  );

  const resetForm = useCallback(() => {
    setName('');
    setNameTouched(false);
    setDescription('');
    setType('FRIENDS');
    setCurrency('INR');
    setIcon('🤝');
    setMembers([ownerMember]);
    setDefaultSplitType('EQUAL');
    setSimplifyDebts(true);
    setMembersCanAddExpenses(true);
    setMembersCanInvite(true);
    setVisibility('PRIVATE');
    setSubmitError(null);
    setIsSubmitting(false);
    isSubmittingRef.current = false;
  }, [ownerMember]);

  const submitGroup = async (): Promise<Group | null> => {
    setNameTouched(true);
    const trimmedName = name.trim();

    if (trimmedName.length < 2 || trimmedName.length > 50) {
      setSubmitError('Please provide a valid group name (2-50 characters).');
      return null;
    }

    if (isSubmittingRef.current) {
      return null; // Prevent duplicate execution from rapid taps
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const dto: CreateGroupDto = {
        name: trimmedName,
        description: description.trim() || undefined,
        type,
        currency,
        icon,
        members: members.map((m) => ({
          id: m.id,
          name: m.name,
          email: m.email,
          avatar: m.avatar,
          role: m.role,
        })),
        settings: {
          defaultSplitType,
          simplifyDebts,
          membersCanAddExpenses,
          membersCanInvite,
          visibility,
        },
      };

      const created = await createGroup(dto);
      return created;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'An unexpected error occurred while creating group';
      setSubmitError(message);
      return null;
    } finally {
      setIsSubmitting(false);
      isSubmittingRef.current = false;
    }
  };

  return {
    name,
    setName,
    nameTouched,
    setNameTouched,
    nameError,
    description,
    setDescription,
    descriptionCharCount,
    type,
    setType,
    currency,
    setCurrency,
    icon,
    setIcon,
    members,
    addMember,
    removeMember,
    toggleMember,
    defaultSplitType,
    setDefaultSplitType,
    simplifyDebts,
    setSimplifyDebts,
    membersCanAddExpenses,
    setMembersCanAddExpenses,
    membersCanInvite,
    setMembersCanInvite,
    visibility,
    setVisibility,
    isValid,
    isSubmitting,
    submitError,
    submitGroup,
    resetForm,
  };
};
