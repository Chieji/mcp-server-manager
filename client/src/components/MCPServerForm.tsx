import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface MCPServerFormProps {
  onSuccess?: () => void;
}

export function MCPServerForm({ onSuccess }: MCPServerFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    type: "",
    baseUrl: "",
    description: "",
  });

  const createServer = trpc.mcp.createServer.useMutation({
    onSuccess: () => {
      toast.success("MCP server created successfully");
      setFormData({ name: "", type: "", baseUrl: "", description: "" });
      onSuccess?.();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create server");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.type || !formData.baseUrl) {
      toast.error("Please fill in all required fields");
      return;
    }

    createServer.mutate({
      name: formData.name,
      type: formData.type,
      baseUrl: formData.baseUrl,
      description: formData.description || undefined,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add MCP Server</CardTitle>
        <CardDescription>Create a new MCP server configuration</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Server Name *</Label>
            <Input
              id="name"
              placeholder="e.g., Hugging Face"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              disabled={createServer.isPending}
            />
          </div>

          <div>
            <Label htmlFor="type">Server Type *</Label>
            <Input
              id="type"
              placeholder="e.g., hugging-face, vercel, custom"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              disabled={createServer.isPending}
            />
          </div>

          <div>
            <Label htmlFor="baseUrl">Base URL *</Label>
            <Input
              id="baseUrl"
              type="url"
              placeholder="https://api.example.com"
              value={formData.baseUrl}
              onChange={(e) => setFormData({ ...formData, baseUrl: e.target.value })}
              disabled={createServer.isPending}
            />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Optional description of this server"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              disabled={createServer.isPending}
              rows={3}
            />
          </div>

          <Button
            type="submit"
            disabled={createServer.isPending}
            className="w-full"
          >
            {createServer.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {createServer.isPending ? "Creating..." : "Create Server"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
