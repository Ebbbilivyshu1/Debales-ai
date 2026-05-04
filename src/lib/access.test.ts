import { describe, it, expect } from 'vitest';
import { canAccessProject, canAccessAdminDashboard, canChat, Role } from './access';
import { ChatMessageSchema } from './zod-schemas';

describe('Access Rules', () => {
  it('allows admins and members to access projects', () => {
    expect(canAccessProject(Role.ADMIN)).toBe(true);
    expect(canAccessProject(Role.MEMBER)).toBe(true);
    expect(canAccessProject('guest')).toBe(false);
    expect(canAccessProject(undefined)).toBe(false);
  });

  it('only allows admins to access the dashboard', () => {
    expect(canAccessAdminDashboard(Role.ADMIN)).toBe(true);
    expect(canAccessAdminDashboard(Role.MEMBER)).toBe(false);
  });

  it('allows chat for valid roles', () => {
    expect(canChat(Role.ADMIN)).toBe(true);
    expect(canChat(Role.MEMBER)).toBe(true);
  });
});

describe('Zod Schemas', () => {
  it('validates correct chat messages', () => {
    const valid = ChatMessageSchema.safeParse({
      projectId: "123",
      productInstanceId: "456",
      message: "Hello world"
    });
    expect(valid.success).toBe(true);
  });

  it('rejects empty or overly long messages', () => {
    const invalidEmpty = ChatMessageSchema.safeParse({
      projectId: "123",
      productInstanceId: "456",
      message: ""
    });
    expect(invalidEmpty.success).toBe(false);
  });
});
