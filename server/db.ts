import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, mcpServers, apiKeys, serverConfigs, InsertMCPServer, InsertAPIKey, InsertServerConfig } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// MCP Server queries
export async function createMCPServer(data: InsertMCPServer) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(mcpServers).values(data);
  return { insertId: (result as any).insertId || 0 };
}

export async function getMCPServersByUserId(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(mcpServers).where(eq(mcpServers.userId, userId));
}

export async function getMCPServerById(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db
    .select()
    .from(mcpServers)
    .where(and(eq(mcpServers.id, id), eq(mcpServers.userId, userId)))
    .limit(1);
  
  return result.length > 0 ? result[0] : null;
}

export async function updateMCPServer(id: number, userId: number, data: Partial<InsertMCPServer>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(mcpServers)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(mcpServers.id, id), eq(mcpServers.userId, userId)));
}

export async function deleteMCPServer(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .delete(mcpServers)
    .where(and(eq(mcpServers.id, id), eq(mcpServers.userId, userId)));
}

// API Key queries
export async function createAPIKey(data: InsertAPIKey) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(apiKeys).values(data);
  return { insertId: (result as any).insertId || 0 };
}

export async function getAPIKeysByServerId(mcpServerId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(apiKeys).where(eq(apiKeys.mcpServerId, mcpServerId));
}

export async function deleteAPIKey(id: number, mcpServerId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .delete(apiKeys)
    .where(and(eq(apiKeys.id, id), eq(apiKeys.mcpServerId, mcpServerId)));
}

// Server Config queries
export async function createServerConfig(data: InsertServerConfig) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(serverConfigs).values(data);
  return { insertId: (result as any).insertId || 0 };
}

export async function getServerConfigsByServerId(mcpServerId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select().from(serverConfigs).where(eq(serverConfigs.mcpServerId, mcpServerId));
}

export async function deleteServerConfig(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(serverConfigs).where(eq(serverConfigs.id, id));
}
