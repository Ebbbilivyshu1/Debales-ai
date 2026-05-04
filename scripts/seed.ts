import mongoose from 'mongoose';
import dbConnect from '../src/lib/mongoose';
import User from '../src/models/User';
import Project from '../src/models/Project';
import ProjectUser from '../src/models/ProjectUser';
import ProductInstance from '../src/models/ProductInstance';
import Config from '../src/models/Config';
import Integration from '../src/models/Integration';

async function seed() {
  await dbConnect();
  console.log('Connected to DB');

  await Promise.all([
    User.deleteMany({}),
    Project.deleteMany({}),
    ProjectUser.deleteMany({}),
    ProductInstance.deleteMany({}),
    Config.deleteMany({}),
    Integration.deleteMany({})
  ]);
  console.log('Cleared existing data.');

  const aliceId = new mongoose.Types.ObjectId('60d5ec49f1b2c83344cc0001');
  const bobId = new mongoose.Types.ObjectId('60d5ec49f1b2c83344cc0002');
  const charlieId = new mongoose.Types.ObjectId('60d5ec49f1b2c83344cc0003');

  const companyAId = new mongoose.Types.ObjectId('60d5ec49f1b2c83344cc1001');
  const companyBId = new mongoose.Types.ObjectId('60d5ec49f1b2c83344cc1002');

  await User.create([
    { _id: aliceId, name: 'Alice Admin', email: 'admin@company-a.com' },
    { _id: bobId, name: 'Bob Member', email: 'member@company-a.com' },
    { _id: charlieId, name: 'Charlie Admin', email: 'admin@company-b.com' }
  ]);

  await Project.create([
    { _id: companyAId, name: 'Company A', slug: 'company-a' },
    { _id: companyBId, name: 'Company B', slug: 'company-b' }
  ]);

  await ProjectUser.create([
    { projectId: companyAId, userId: aliceId, role: 'admin' },
    { projectId: companyAId, userId: bobId, role: 'member' },
    { projectId: companyBId, userId: charlieId, role: 'admin' }
  ]);

  const productA = await ProductInstance.create({
    projectId: companyAId,
    name: 'Sales AI Assistant',
    type: 'sales_assistant'
  });

  const productB = await ProductInstance.create({
    projectId: companyBId,
    name: 'Support AI Bot',
    type: 'support_bot'
  });

  await Integration.create([
    { projectId: companyAId, productInstanceId: productA._id, type: 'crm', active: true },
    { projectId: companyBId, productInstanceId: productB._id, type: 'shopify', active: true }
  ]);

  await Config.create({
    projectId: companyAId,
    type: 'admin_dashboard',
    configData: {
      title: "Company A Dashboard (Sales Focus)",
      sections: [
        {
          id: "sec-1",
          title: "Sales Leads Overview",
          layout: "grid",
          widgets: [
            { type: "stat_card", label: "Total Leads Generated", value: "1,204", color: "indigo" },
            { type: "stat_card", label: "Conversion Rate", value: "24.5%", color: "emerald" },
            { type: "list_widget", label: "Recent High-Value Leads", items: ["Acme Corp ($50k)", "Globex ($120k)", "Soylent ($18k)"] }
          ]
        }
      ]
    }
  });

  await Config.create({
    projectId: companyBId,
    type: 'admin_dashboard',
    configData: {
      title: "Company B Dashboard (Support Focus)",
      sections: [
        {
          id: "sec-1",
          title: "Customer Support Metrics",
          layout: "flex",
          widgets: [
            { type: "stat_card", label: "Active Tickets", value: "42", color: "rose" },
            { type: "chart_widget", label: "Avg Resolution Time (hrs)", data: [10, 15, 8, 12] }
          ]
        }
      ]
    }
  });

  console.log('DB Seeded Successfully!');
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
