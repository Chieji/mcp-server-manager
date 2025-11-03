import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { drizzle } from "drizzle-orm/mysql2";
import { webhookSubscriptions, WebhookEvent } from "./webhooks";
import { eq, and } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

/**
 * Webhook Management Router
 * Allows users to manage their webhook subscriptions
 */
export const webhookRouter = router({
  /**
   * Subscribe to webhook events
   */
  subscribe: protectedProcedure
    .input(
      z.object({
        webhookUrl: z.string().url(),
        events: z.array(
          z.enum([
            "server.created",
            "server.updated",
            "server.deleted",
            "apikey.added",
            "apikey.deleted",
            "apikey.rotated",
          ])
        ),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = drizzle(process.env.DATABASE_URL!);

      try {
        await db.insert(webhookSubscriptions).values({
          userId: ctx.user.id,
          webhookUrl: input.webhookUrl,
          events: JSON.stringify(input.events),
          isActive: 1,
        });

        return {
          success: true,
          message: "Webhook subscription created",
        };
      } catch (error) {
        console.error("Failed to create webhook subscription:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create webhook subscription",
        });
      }
    }),

  /**
   * List all webhook subscriptions for the user
   */
  listSubscriptions: protectedProcedure.query(async ({ ctx }) => {
    const db = drizzle(process.env.DATABASE_URL!);

    try {
      const subscriptions = await db
        .select()
        .from(webhookSubscriptions)
        .where(eq(webhookSubscriptions.userId, ctx.user.id));

      return subscriptions.map((sub) => ({
        id: sub.id,
        webhookUrl: sub.webhookUrl,
        events: JSON.parse(sub.events),
        isActive: Boolean(sub.isActive),
        createdAt: sub.createdAt,
        updatedAt: sub.updatedAt,
      }));
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch webhook subscriptions",
      });
    }
  }),

  /**
   * Update webhook subscription
   */
  updateSubscription: protectedProcedure
    .input(
      z.object({
        subscriptionId: z.number(),
        webhookUrl: z.string().url().optional(),
        events: z
          .array(
            z.enum([
              "server.created",
              "server.updated",
              "server.deleted",
              "apikey.added",
              "apikey.deleted",
              "apikey.rotated",
            ])
          )
          .optional(),
        isActive: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = drizzle(process.env.DATABASE_URL!);

      try {
        const updateData: any = {};
        if (input.webhookUrl) updateData.webhookUrl = input.webhookUrl;
        if (input.events) updateData.events = JSON.stringify(input.events);
        if (input.isActive !== undefined)
          updateData.isActive = input.isActive ? 1 : 0;

        await db
          .update(webhookSubscriptions)
          .set(updateData)
          .where(
            and(
              eq(webhookSubscriptions.id, input.subscriptionId),
              eq(webhookSubscriptions.userId, ctx.user.id)
            )
          );

        return { success: true, message: "Webhook subscription updated" };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update webhook subscription",
        });
      }
    }),

  /**
   * Delete webhook subscription
   */
  deleteSubscription: protectedProcedure
    .input(z.object({ subscriptionId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = drizzle(process.env.DATABASE_URL!);

      try {
        await db
          .delete(webhookSubscriptions)
          .where(
            and(
              eq(webhookSubscriptions.id, input.subscriptionId),
              eq(webhookSubscriptions.userId, ctx.user.id)
            )
          );

        return { success: true, message: "Webhook subscription deleted" };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to delete webhook subscription",
        });
      }
    }),

  /**
   * Test webhook by sending a test event
   */
  testWebhook: protectedProcedure
    .input(z.object({ subscriptionId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = drizzle(process.env.DATABASE_URL!);

      try {
        const subscription = await db
          .select()
          .from(webhookSubscriptions)
          .where(
            and(
              eq(webhookSubscriptions.id, input.subscriptionId),
              eq(webhookSubscriptions.userId, ctx.user.id)
            )
          )
          .limit(1);

        if (!subscription.length) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Webhook subscription not found",
          });
        }

        // Send test webhook
        const testPayload = {
          event: "test.event",
          payload: {
            message: "This is a test webhook event",
            userId: ctx.user.id,
          },
          timestamp: new Date().toISOString(),
        };

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        try {
          const response = await fetch(subscription[0].webhookUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Webhook-Event": "test.event",
            },
            body: JSON.stringify(testPayload),
            signal: controller.signal,
          });

          return {
            success: response.ok,
            statusCode: response.status,
            message: response.ok
              ? "Test webhook sent successfully"
              : `Webhook returned status ${response.status}`,
          };
        } finally {
          clearTimeout(timeoutId);
        }
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error instanceof Error ? error.message : "Failed to test webhook",
        });
      }
    }),
});

export type WebhookRouter = typeof webhookRouter;
