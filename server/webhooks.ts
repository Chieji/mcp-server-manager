import { drizzle } from "drizzle-orm/mysql2";
import { mysqlTable, varchar, text, timestamp, int } from "drizzle-orm/mysql-core";
import { eq } from "drizzle-orm";
import { ENV } from "./_core/env";

/**
 * Webhook Events Table
 * Stores webhook subscriptions for real-time notifications
 */
export const webhookSubscriptions = mysqlTable("webhook_subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  webhookUrl: varchar("webhookUrl", { length: 500 }).notNull(),
  events: text("events").notNull(), // JSON array of events to subscribe to
  isActive: int("isActive").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type WebhookSubscription = typeof webhookSubscriptions.$inferSelect;
export type InsertWebhookSubscription = typeof webhookSubscriptions.$inferInsert;

/**
 * Webhook Events
 */
export type WebhookEvent =
  | "server.created"
  | "server.updated"
  | "server.deleted"
  | "apikey.added"
  | "apikey.deleted"
  | "apikey.rotated";

/**
 * Send webhook notification to all subscribed endpoints
 */
export async function sendWebhookNotification(
  userId: number,
  event: WebhookEvent,
  payload: any
) {
  try {
    const db = drizzle(process.env.DATABASE_URL!);
    const subscriptions = await db
      .select()
      .from(webhookSubscriptions)
      .where(eq(webhookSubscriptions.userId, userId));

    const activeSubscriptions = subscriptions.filter(
      (sub) =>
        sub.isActive &&
        JSON.parse(sub.events).includes(event)
    );

    // Send webhooks asynchronously (fire and forget)
    activeSubscriptions.forEach((subscription) => {
      sendWebhook(subscription.webhookUrl, event, payload).catch((error) => {
        console.error(`Failed to send webhook to ${subscription.webhookUrl}:`, error);
      });
    });
  } catch (error) {
    console.error("Failed to send webhook notifications:", error);
  }
}

/**
 * Send a single webhook request
 */
async function sendWebhook(
  webhookUrl: string,
  event: WebhookEvent,
  payload: any
) {
  const body = {
    event,
    payload,
    timestamp: new Date().toISOString(),
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Webhook-Event": event,
        "X-Webhook-Signature": generateSignature(JSON.stringify(body)),
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      console.warn(
        `Webhook returned status ${response.status} for ${webhookUrl}`
      );
    }
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Generate HMAC signature for webhook verification
 */
function generateSignature(payload: string): string {
  const crypto = require("crypto");
  return crypto
    .createHmac("sha256", ENV.cookieSecret || "secret")
    .update(payload)
    .digest("hex");
}

/**
 * Verify webhook signature
 */
export function verifyWebhookSignature(
  payload: string,
  signature: string
): boolean {
  const crypto = require("crypto");
  const expectedSignature = crypto
    .createHmac("sha256", ENV.cookieSecret || "secret")
    .update(payload)
    .digest("hex");

  return signature === expectedSignature;
}
