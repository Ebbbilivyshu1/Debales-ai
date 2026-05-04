# Debales AI - Multi-Tenant Workspace

A premium, interactive multi-tenant AI Assistant featuring a strict configuration-driven admin dashboard and interactive chat shell. Built using Next.js App Router, Tailwind CSS, TanStack Query, Zod, and MongoDB.

## 1. Setup and Run

To set up this project locally:

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Environment Variables**:
   Create a `.env.local` containing:
   ```env
   MONGODB_URI=mongodb://localhost:27017/debales-ai
   GROQ_API_KEY=your_groq_sdk_api_key_here
   ```

3. **Populate Database (Seed script)**:
   ```bash
   npx tsx scripts/seed.ts
   ```
   > This command resets your database collections and inputs simulated users, tenants, integration toggles, and base UI configuration documents.

4. **Start the Application**:
   ```bash
   npm run dev
   ```

## 2. Deployment to Vercel

Native to Next.js, this app is fully ready for deployment on **Vercel** with zero Docker setup required. 
1. Push this repository to GitHub.
2. In the Vercel dashboard, click **Add New... > Project** and import the repository.
3. In the **Environment Variables** section during imports, add your `MONGODB_URI` (pointing to MongoDB Atlas or remote DB) and `GROQ_API_KEY`.
4. Click **Deploy**. Vercel will automatically detect the Next.js App Router and build it.
5. *Note:* Make sure you run `npx tsx scripts/seed.ts` via an NPM script or directly connected to your remote DB to populate your production database.

## 3. Architecture Overview (1 Page)

### Layered API Design
The application enforces strict data control by utilizing layers before reaching the Database or AI Engine:
- **UI & Hooks (`src/components` & `useQuery`):** React components and TanStack Query drive visual state. They never interact with MongoDB directly.
- **Routes (`src/app/api/...`):** Thin Next.js Route handlers that act as a gateway. Inside these routes we validate schemas using **Zod**, and invoke **Access Rules**.
- **Access (`src/lib/access.ts` + `src/lib/auth.ts`):** Enforces pure roles. If you try to view Company B's data as Company A, this layer intercepts and drops the request `403 Forbidden`.
- **Service Layer (`src/services/aiService.ts`):** Holds the pure business logic. Decides when, how, and if to call AI, applies strict rate limiting natively, formatting prompts based purely on DB lookups.

### Multi-Tenant Model
Data is inherently isolated. Tenants are modelled across boundaries using interconnected MongoDB Schemas:
- **Project (`projectId`):** The absolute boundary for a tenant (e.g. "Company A" vs "Company B").
- **Product Instance:** Bind a tool to a tenant.
- **Users:** Scoped heavily to `projectIds` with Roles (`admin` vs `member`).
- **Conversations:** Strictly mapped to unique projects. A user cannot retrieve a conversation from another Project ID.

## 4. Assumptions & Mocked Behaviors

To demonstrate capability without needing 3rd party enterprise API keys, the following behaviors are simulated:
- **Authentication:** Full OAuth is simulated via a floating "Login Simulator". Selecting users instantly alters session states to navigate different roles (Admin/Member) and boundaries between "Company A" and "Company B".
- **AI Integrations:** The dashboard tracks "Integrations", mocked toggles like Shopify and CRM integrations. 
  - If Shopify is enabled in MongoDB, `services/aiService.ts` injects simulated Order Tracking context into the LLM logic invisibly, making the AI aware of orders specific to the tenant.
- **Controlled AI Flow:** Powered securely by real free-tier Groq API `llama-3.3-70b-versatile`. We do not rely on standard fragile hooks. An explicit SSE custom robust stream router manages data chunks.

## 5. Config-Driven Behavior (Admin Dashboard Only)

**IMPORTANT NOTE:** As requested by the core requirements, **only the Project Admin Dashboard is configuration-driven.** The main product UI (Chat Shell) uses standard React component routing.

The app satisfies the goal of a fully dynamic Admin UI using no code deployments:
1. Connect to your `debales-ai` database in MongoDB Compass.
2. Open the `configs` collection. You'll see type `admin_dashboard`.
3. Edit the `configData` JSON map. E.g. change a widget `label` from "Conversion Rate" to "Lead Acquisition Rate".
4. Refresh the page at `/admin`. The user interface updates instantly mapping your pure MongoDB edits directly to React DOM components.
