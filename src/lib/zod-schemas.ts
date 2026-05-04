import { z } from 'zod';

export const ChatMessageSchema = z.object({
  projectId: z.string(),
  productInstanceId: z.string(),
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant', 'system', 'data']),
    content: z.string()
  }))
});

export const UpdateConfigSchema = z.object({
  projectId: z.string(),
  type: z.string(),
  configData: z.any()
});
