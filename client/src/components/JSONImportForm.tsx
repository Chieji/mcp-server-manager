import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Copy, Check } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface JSONImportFormProps {
  onSuccess?: () => void;
}

const EXAMPLE_JSON = {
  name: "Hugging Face",
  type: "hugging-face",
  baseUrl: "https://api-inference.huggingface.co",
  description: "Hugging Face API server",
  apiKeys: [
    {
      keyName: "HF_API_KEY",
      keyValue: "hf_xxxxxxxxxxxxxxxxxxxxxx",
      keyType: "bearer",
    },
  ],
};

export function JSONImportForm({ onSuccess }: JSONImportFormProps) {
  const [jsonInput, setJsonInput] = useState("");
  const [showExample, setShowExample] = useState(false);
  const [copied, setCopied] = useState(false);

  const importJSON = trpc.mcp.importJSON.useMutation({
    onSuccess: () => {
      toast.success("Server imported successfully from JSON");
      setJsonInput("");
      onSuccess?.();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to import server");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jsonInput.trim()) {
      toast.error("Please paste JSON configuration");
      return;
    }

    importJSON.mutate({ json: jsonInput });
  };

  const handleCopyExample = () => {
    navigator.clipboard.writeText(JSON.stringify(EXAMPLE_JSON, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Import from JSON</CardTitle>
        <CardDescription>Import MCP server configuration from JSON format</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium">JSON Configuration</label>
              <button
                type="button"
                onClick={() => setShowExample(!showExample)}
                className="text-xs text-blue-600 hover:text-blue-700"
              >
                {showExample ? "Hide" : "Show"} Example
              </button>
            </div>

            {showExample && (
              <div className="mb-3 p-3 bg-slate-100 dark:bg-slate-800 rounded text-xs overflow-auto max-h-48">
                <pre>{JSON.stringify(EXAMPLE_JSON, null, 2)}</pre>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleCopyExample}
                  className="mt-2 w-full"
                >
                  {copied ? (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="mr-2 h-4 w-4" />
                      Copy Example
                    </>
                  )}
                </Button>
              </div>
            )}

            <Textarea
              placeholder='Paste your JSON here, e.g., {"name":"Server","type":"custom","baseUrl":"https://..."}'
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              disabled={importJSON.isPending}
              rows={8}
              className="font-mono text-sm"
            />
          </div>

          <div className="text-xs text-slate-600 dark:text-slate-400">
            <p className="font-semibold mb-1">Required fields:</p>
            <ul className="list-disc list-inside space-y-1">
              <li><code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">name</code> - Server name</li>
              <li><code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">type</code> - Server type</li>
              <li><code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">baseUrl</code> - API base URL</li>
            </ul>
            <p className="font-semibold mt-3 mb-1">Optional fields:</p>
            <ul className="list-disc list-inside space-y-1">
              <li><code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">description</code> - Server description</li>
              <li><code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">apiKeys</code> - Array of API keys</li>
            </ul>
          </div>

          <Button
            type="submit"
            disabled={importJSON.isPending}
            className="w-full"
          >
            {importJSON.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {importJSON.isPending ? "Importing..." : "Import from JSON"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
