import { z } from 'zod';

export const pushSyncSchema = z.object({
  body: z.object({
    groups: z.array(z.any()).optional().default([]),
    groupUpdates: z.array(z.any()).optional().default([]),
    groupDeletions: z.array(z.string()).optional().default([]),
    expenses: z.array(z.any()).optional().default([]),
    expenseDeletions: z.array(z.string()).optional().default([]),
    settlements: z.array(z.any()).optional().default([]),
    settlementDeletions: z.array(z.string()).optional().default([]),
  }),
});
