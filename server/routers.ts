import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import {
  createMCPServer,
  getMCPServersByUserId,
  getMCPServerById,
  updateMCPServer,
  deleteMCPServer,
  createAPIKey,
  getAPIKeysByServerId,
  deleteAPIKey,
  createServerConfig,
  getServerConfigsByServerId,
} from "./db";
import { encryptAPIKey, decryptAPIKey } from "./encryption";
import { TRPCError } from "@trpc/server";
import { iosApiRouter } from "./iosApi";
import { webhookRouter } from "./webhookRouter";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  iosApi: iosApiRouter,
  webhooks: webhookRouter,

  mcp: router({
    listServers: protectedProcedure.query(async ({ ctx }) => {
      const servers = await getMCPServersByUserId(ctx.user.id);
      return servers.map((server) => ({
        ...server,
        isActive: Boolean(server.isActive),
      }));
    }),

    getServer: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const server = await getMCPServerById(input.id, ctx.user.id);
        if (!server) throw new TRPCError({ code: "NOT_FOUND" });
        const keys = await getAPIKeysByServerId(server.id);
        const configs = await getServerConfigsByServerId(server.id);
        return {
          ...server,
          isActive: Boolean(server.isActive),
          apiKeys: keys.map((k) => ({
            ...k,
            isActive: Boolean(k.isActive),
            encryptedValue: "***",
          })),
          configs: configs.map((c) => ({
            ...c,
            configValue: JSON.parse(c.configValue),
          })),
        };
      }),

    createServer: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1),
          type: z.string().min(1),
          baseUrl: z.string().url(),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const result = await createMCPServer({
          userId: ctx.user.id,
          name: input.name,
          type: input.type,
          baseUrl: input.baseUrl,
          description: input.description,
          isActive: 1,
        });
        return result;
      }),

    updateServer: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().optional(),
          type: z.string().optional(),
          baseUrl: z.string().url().optional(),
          description: z.string().optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const server = await getMCPServerById(input.id, ctx.user.id);
        if (!server) throw new TRPCError({ code: "NOT_FOUND" });

        const updateData: Record<string, unknown> = {};
        if (input.name !== undefined) updateData.name = input.name;
        if (input.type !== undefined) updateData.type = input.type;
        if (input.baseUrl !== undefined) updateData.baseUrl = input.baseUrl;
        if (input.description !== undefined) updateData.description = input.description;
        if (input.isActive !== undefined) updateData.isActive = input.isActive ? 1 : 0;

        await updateMCPServer(input.id, ctx.user.id, updateData);
      }),

    deleteServer: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const server = await getMCPServerById(input.id, ctx.user.id);
        if (!server) throw new TRPCError({ code: "NOT_FOUND" });
        await deleteMCPServer(input.id, ctx.user.id);
      }),

    addAPIKey: protectedProcedure
      .input(
        z.object({
          serverId: z.number(),
          keyName: z.string().min(1),
          keyValue: z.string().min(1),
          keyType: z.enum(["bearer", "api_key", "oauth"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const server = await getMCPServerById(input.serverId, ctx.user.id);
        if (!server) throw new TRPCError({ code: "NOT_FOUND" });

        const encryptedValue = encryptAPIKey(input.keyValue);
        await createAPIKey({
          mcpServerId: input.serverId,
          keyName: input.keyName,
          encryptedValue,
          keyType: input.keyType,
          isActive: 1,
        });
      }),

    deleteAPIKey: protectedProcedure
      .input(z.object({ id: z.number(), serverId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const server = await getMCPServerById(input.serverId, ctx.user.id);
        if (!server) throw new TRPCError({ code: "NOT_FOUND" });
        await deleteAPIKey(input.id, input.serverId);
      }),

    importJSON: protectedProcedure
      .input(
        z.object({
          json: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        try {
          const config = JSON.parse(input.json);
          if (!config.name || !config.type || !config.baseUrl) {
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: "JSON must contain name, type, and baseUrl",
            });
          }

          const result = await createMCPServer({
            userId: ctx.user.id,
            name: config.name,
            type: config.type,
            baseUrl: config.baseUrl,
            description: config.description,
            isActive: 1,
          });

          if (config.apiKeys && Array.isArray(config.apiKeys)) {
            for (const key of config.apiKeys) {
              if (key.keyName && key.keyValue && key.keyType) {
                const encryptedValue = encryptAPIKey(key.keyValue);
                await createAPIKey({
                  mcpServerId: result.insertId,
                  keyName: key.keyName,
                  encryptedValue,
                  keyType: key.keyType,
                  isActive: 1,
                });
              }
            }
          }

          return { success: true, serverId: result.insertId };
        } catch (error) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid JSON format",
          });
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
