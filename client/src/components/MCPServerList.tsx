import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Trash2, Edit2, Eye, EyeOff } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface MCPServerListProps {
  refreshTrigger?: number;
}

export function MCPServerList({ refreshTrigger }: MCPServerListProps) {
  const [expandedServerId, setExpandedServerId] = useState<number | null>(null);
  const [revealedKeys, setRevealedKeys] = useState<Set<number>>(new Set());

  const { data: serversList, isLoading: isLoadingList, refetch: refetchList } = trpc.mcp.listServers.useQuery(undefined, {
    refetchOnWindowFocus: false,
  });

  const getServerQuery = trpc.mcp.getServer.useQuery(
    { id: expandedServerId || 0 },
    { enabled: expandedServerId !== null, refetchOnWindowFocus: false }
  );

  const servers = serversList;

  const deleteServer = trpc.mcp.deleteServer.useMutation({
    onSuccess: () => {
      toast.success("Server deleted successfully");
      refetchList();
      setExpandedServerId(null);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete server");
    },
  });

  const deleteKey = trpc.mcp.deleteAPIKey.useMutation({
    onSuccess: () => {
      toast.success("API key deleted successfully");
      getServerQuery.refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete API key");
    },
  });

  const toggleKeyReveal = (keyId: number) => {
    const newSet = new Set(revealedKeys);
    if (newSet.has(keyId)) {
      newSet.delete(keyId);
    } else {
      newSet.add(keyId);
    }
    setRevealedKeys(newSet);
  };

  if (isLoadingList) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        </CardContent>
      </Card>
    );
  }

  if (!servers || servers.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <p className="text-slate-500 mb-2">No MCP servers configured yet</p>
          <p className="text-sm text-slate-400">Create one using the forms above</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {servers.map((server) => (
        <Card key={server.id} className="overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-lg">{server.name}</CardTitle>
                  <Badge variant={server.isActive ? "default" : "secondary"}>
                    {server.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <CardDescription className="mt-1">
                  Type: <code className="bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-xs">{server.type}</code>
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setExpandedServerId(expandedServerId === server.id ? null : server.id)
                  }
                >
                  {expandedServerId === server.id ? "Hide" : "Show"} Details
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => {
                    if (confirm(`Delete server "${server.name}"?`)) {
                      deleteServer.mutate({ id: server.id });
                    }
                  }}
                  disabled={deleteServer.isPending}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>

          {expandedServerId === server.id && (
            <CardContent className="border-t pt-4 space-y-4">
              <div>
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Base URL
                </p>
                <code className="block bg-slate-100 dark:bg-slate-800 p-2 rounded text-xs break-all">
                  {server.baseUrl}
                </code>
              </div>

              {server.description && (
                <div>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Description
                  </p>
                  <p className="text-sm">{server.description}</p>
                </div>
              )}

              {getServerQuery.data?.apiKeys && getServerQuery.data.apiKeys.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-2">
                    API Keys ({getServerQuery.data.apiKeys.length})
                  </p>
                  <div className="space-y-2">
                    {getServerQuery.data.apiKeys.map((key: any) => (
                      <div
                        key={key.id}
                        className="flex items-center justify-between bg-slate-50 dark:bg-slate-900 p-3 rounded border border-slate-200 dark:border-slate-700"
                      >
                        <div className="flex-1">
                          <p className="text-sm font-medium">{key.keyName}</p>
                          <p className="text-xs text-slate-500">Type: {key.keyType}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => toggleKeyReveal(key.id)}
                          >
                            {revealedKeys.has(key.id) ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              if (confirm(`Delete key "${key.keyName}"?`)) {
                                deleteKey.mutate({
                                  id: key.id,
                                  serverId: server.id,
                                });
                              }
                            }}
                            disabled={deleteKey.isPending}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="text-xs text-slate-500 pt-2 border-t">
                <p>Created: {new Date(server.createdAt).toLocaleDateString()}</p>
                <p>Updated: {new Date(server.updatedAt).toLocaleDateString()}</p>
              </div>
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  );
}
