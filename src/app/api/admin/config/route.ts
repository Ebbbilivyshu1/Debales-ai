import { NextRequest, NextResponse } from 'next/server';
import { canAccessAdminDashboard } from '@/lib/access';
import { getCurrentUser } from '@/lib/auth';
import Config from '@/models/Config';
import dbConnect from '@/lib/mongoose';

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const user = await getCurrentUser();
    
    if (!user || !canAccessAdminDashboard(user.role)) {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 401 });
    }

    // Config dynamically fetched based on the tenant (projectId)
    const config = await Config.findOne({ projectId: user.projectId, type: 'admin_dashboard' });
    
    if (!config) {
      return NextResponse.json({ error: 'Config not found for tenant' }, { status: 404 });
    }

    return NextResponse.json({ config: config.configData });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
