import { z } from 'zod';
import { CURRENCIES, GROUP_TYPES, MEMBER_ROLES, SPLIT_TYPES } from '../constants';

export const createGroupSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Group name is required').trim(),
    description: z.string().optional(),
    type: z.enum(GROUP_TYPES).default('OTHER'),
    currency: z.enum(CURRENCIES).default('INR'),
    icon: z.string().default('💰'),
    clientId: z.string().optional(),
    members: z
      .array(
        z.object({
          id: z.string().optional(),
          userId: z.string().optional(),
          name: z.string().min(1, 'Member name is required'),
          email: z.string().email().optional(),
          avatar: z.string().optional(),
          role: z.enum(MEMBER_ROLES).default('MEMBER'),
        })
      )
      .optional()
      .default([]),
    settings: z
      .object({
        defaultSplitType: z.enum(SPLIT_TYPES).default('EQUAL'),
        simplifyDebts: z.boolean().default(true),
        membersCanAddExpenses: z.boolean().default(true),
        membersCanInvite: z.boolean().default(true),
        visibility: z.enum(['PRIVATE', 'INVITE_ONLY']).default('PRIVATE'),
      })
      .optional(),
  }),
});

export const updateGroupSchema = z.object({
  body: z.object({
    name: z.string().min(1).trim().optional(),
    description: z.string().optional(),
    type: z.enum(GROUP_TYPES).optional(),
    icon: z.string().optional(),
    settings: z
      .object({
        defaultSplitType: z.enum(SPLIT_TYPES).optional(),
        simplifyDebts: z.boolean().optional(),
        membersCanAddExpenses: z.boolean().optional(),
        membersCanInvite: z.boolean().optional(),
        visibility: z.enum(['PRIVATE', 'INVITE_ONLY']).optional(),
      })
      .optional(),
  }),
});

export const addMemberSchema = z.object({
  body: z.object({
    userId: z.string().optional(),
    name: z.string().min(1, 'Member name is required'),
    email: z.string().email().optional(),
    avatar: z.string().optional(),
    role: z.enum(MEMBER_ROLES).default('MEMBER'),
  }),
});
