import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getMCPServersByUserId, getAPIKeysByServerId } from "./db";
import { decryptAPIKey } from "./encryption";
import { TRPCError } from "@trpc/server";

/**
 * iOS API Router
 * Public endpoints for MCP Client iOS app to query server configurations
 * These endpoints are designed for iOS app integration
 */

export const iosApiRouter = router({
  /**
   * Get list of all MCP servers for a user
   * Used by iOS app to display available servers
   */
  listServersPublic: publicProcedure
    .input(
      z.object({
        userId: z.number().optional(),
        apiKey: z.string().optional(),
      })
    )
    .query(async ({ input }) => {
      // For public access, require either userId or apiKey
      if (!input.userId && !input.apiKey) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "userId or apiKey required",
        });
      }

      // If apiKey provided, validate it (future implementation)
      // For now, use userId if provided
      if (!input.userId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "userId is required",
        });
      }

      const servers = await getMCPServersByUserId(input.userId);
      return servers.map((server) => ({
        id: server.id,
        name: server.name,
        type: server.type,
        baseUrl: server.baseUrl,
        description: server.description,
        isActive: Boolean(server.isActive),
        createdAt: server.createdAt,
      }));
    }),

  /**
   * Get detailed server information including API keys
   * Used by iOS app to connect to a specific MCP server
   */
  getServerPublic: publicProcedure
    .input(
      z.object({
        serverId: z.number(),
        userId: z.number(),
        includeKeys: z.boolean().optional().default(true),
      })
    )
    .query(async ({ input }) => {
      const servers = await getMCPServersByUserId(input.userId);
      const server = servers.find((s) => s.id === input.serverId);

      if (!server) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Server not found",
        });
      }

      const response: any = {
        id: server.id,
        name: server.name,
        type: server.type,
        baseUrl: server.baseUrl,
        description: server.description,
        isActive: Boolean(server.isActive),
        createdAt: server.createdAt,
      };

      // Include API keys if requested
      if (input.includeKeys) {
        const keys = await getAPIKeysByServerId(server.id);
        response.apiKeys = keys.map((key) => ({
          id: key.id,
          keyName: key.keyName,
          keyValue: decryptAPIKey(key.encryptedValue), // Decrypt for iOS app
          keyType: key.keyType,
          isActive: Boolean(key.isActive),
        }));
      }

      return response;
    }),

  /**
   * Get all servers with their API keys (for bulk operations)
   * Used by iOS app to sync all available servers at once
   */
  getAllServersWithKeys: publicProcedure
    .input(
      z.object({
        userId: z.number(),
      })
    )
    .query(async ({ input }) => {
      const servers = await getMCPServersByUserId(input.userId);

      const serversWithKeys = await Promise.all(
        servers.map(async (server) => {
          const keys = await getAPIKeysByServerId(server.id);
          return {
            id: server.id,
            name: server.name,
            type: server.type,
            baseUrl: server.baseUrl,
            description: server.description,
            isActive: Boolean(server.isActive),
            apiKeys: keys.map((key) => ({
              id: key.id,
              keyName: key.keyName,
              keyValue: decryptAPIKey(key.encryptedValue),
              keyType: key.keyType,
              isActive: Boolean(key.isActive),
            })),
            createdAt: server.createdAt,
          };
        })
      );

      return serversWithKeys;
    }),

  /**
   * Validate server connectivity
   * iOS app can check if a server is accessible
   */
  validateServer: publicProcedure
    .input(
      z.object({
        serverId: z.number(),
        userId: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      const servers = await getMCPServersByUserId(input.userId);
      const server = servers.find((s) => s.id === input.serverId);

      if (!server) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Server not found",
        });
      }

      try {
        // Try to fetch from the server's base URL
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        const response = await fetch(server.baseUrl, {
          method: "HEAD",
          signal: controller.signal,
        }).catch(() => null).finally(() => clearTimeout(timeoutId));

        return {
          serverId: server.id,
          isAccessible: response?.ok ?? false,
          statusCode: response?.status ?? null,
          timestamp: new Date(),
        };
      } catch (error) {
        return {
          serverId: server.id,
          isAccessible: false,
          error: "Connection failed",
          timestamp: new Date(),
        };
      }
    }),
});

export type IOSApiRouter = typeof iosApiRouter;
