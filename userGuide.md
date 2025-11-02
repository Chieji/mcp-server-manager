# MCP Server Manager - User Guide

## Website Information

**Purpose:** Manage and configure Model Context Protocol (MCP) servers and API keys through a secure, professional dashboard.

**Access:** Login required (Manus OAuth authentication)

**User Tiers:** All authenticated users have full access to manage their own MCP servers.

---

## Powered by Manus

**Frontend:** React 19 + TypeScript + Tailwind CSS 4 + shadcn/ui components  
**Backend:** Express 4 + tRPC 11 + Node.js  
**Database:** MySQL with Drizzle ORM  
**Authentication:** Manus OAuth integration  
**Security:** AES-256-GCM encryption for API keys  
**Deployment:** Auto-scaling infrastructure with global CDN

This application is built with production-grade technologies and best practices, ensuring reliability, security, and performance at scale.

---

## Using Your Website

### 1. Sign In to the Dashboard

Click **"Go to Dashboard"** on the home page. You'll be authenticated using your Manus account. Once logged in, you'll see the main dashboard with two input methods.

### 2. Add an MCP Server Using the Form

Navigate to the **"Form"** tab in the left panel:

1. Enter the **Server Name** (e.g., "Hugging Face")
2. Enter the **Server Type** (e.g., "hugging-face", "vercel", or "custom")
3. Enter the **Base URL** (e.g., "https://api-inference.huggingface.co")
4. Optionally add a **Description** for reference
5. Click **"Create Server"** to save

The server will appear in the "Your MCP Servers" section below.

### 3. Import Multiple Servers from JSON

Navigate to the **"JSON"** tab:

1. Click **"Show Example"** to see the required JSON format
2. Click **"Copy Example"** to copy the template
3. Modify the JSON with your server details and API keys
4. Paste the JSON into the text area
5. Click **"Import from JSON"** to create the server

Required JSON fields: `name`, `type`, `baseUrl`  
Optional fields: `description`, `apiKeys` (array)

### 4. Manage Your Servers

In the **"Your MCP Servers"** section:

- Click **"Show Details"** to expand a server and view its configuration
- Click the **eye icon** next to an API key to reveal or hide the key value
- Click the **trash icon** to delete a server or API key (confirmation required)
- View creation and update timestamps for each server

### 5. Add API Keys to Existing Servers

After creating a server, expand it and use the API key management interface to:

- View all API keys associated with the server
- See the key name, type (bearer, api_key, oauth), and status
- Temporarily reveal key values for verification
- Delete keys that are no longer needed

---

## Managing Your Website

### Dashboard Navigation

The application uses a sidebar dashboard layout for easy navigation:

- **Home Page** - Overview and feature highlights
- **Dashboard** - Main management interface with server list and input forms
- **User Profile** - Access your account settings (via sidebar)

### Settings & Configuration

Access **Settings** through the sidebar to:

- View your account information
- Manage your profile
- Access API documentation

### Database Management

Server configurations and API keys are securely stored in the database:

- All API keys are encrypted at rest using AES-256-GCM
- Each user can only access their own servers
- Data is automatically timestamped for audit purposes

---

## Next Steps

**Talk to Manus AI anytime to request changes or add features.**

Some ideas for future enhancements:

- **Server Status Monitoring** - Check if servers are online and responsive
- **API Key Rotation** - Automatically rotate keys on a schedule
- **Bulk Export** - Export all server configurations as JSON
- **Server Groups** - Organize servers into logical groups
- **Usage Analytics** - Track API key usage and performance

Start by creating your first MCP server using the form or JSON import, then manage your configurations through the dashboard. Your API keys are safe and secure with AES-256-GCM encryption.
