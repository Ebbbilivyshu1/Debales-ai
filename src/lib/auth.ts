import { cookies } from 'next/headers';

export const USER_ID_COOKIE = 'simulated_user_id';

// Hardcoded demo users that will match our DB seed script
export const SEED_USERS = [
  { _id: '60d5ec49f1b2c83344cc0001', name: 'Alice Admin', email: 'admin@company-a.com', role: 'admin', projectId: '60d5ec49f1b2c83344cc1001' },
  { _id: '60d5ec49f1b2c83344cc0002', name: 'Bob Member', email: 'member@company-a.com', role: 'member', projectId: '60d5ec49f1b2c83344cc1001' },
  { _id: '60d5ec49f1b2c83344cc0003', name: 'Charlie Admin', email: 'admin@company-b.com', role: 'admin', projectId: '60d5ec49f1b2c83344cc1002' }
];

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const userId = cookieStore.get(USER_ID_COOKIE)?.value;
  
  if (!userId) return null;
  
  const user = SEED_USERS.find(u => u._id === userId);
  return user || null;
}
