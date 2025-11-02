import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MCPServerForm } from "@/components/MCPServerForm";
import { JSONImportForm } from "@/components/JSONImportForm";
import { MCPServerList } from "@/components/MCPServerList";
import { Plus, Upload } from "lucide-react";

export default function MCPDashboard() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleServerCreated = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-8">
      <div className="container max-w-6xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
            MCP Server Manager
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            Manage and configure your Model Context Protocol servers and API keys
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-1">
            <Tabs defaultValue="form" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="form" className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">Form</span>
                </TabsTrigger>
                <TabsTrigger value="json" className="flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  <span className="hidden sm:inline">JSON</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="form" className="mt-4">
                <MCPServerForm onSuccess={handleServerCreated} />
              </TabsContent>

              <TabsContent value="json" className="mt-4">
                <JSONImportForm onSuccess={handleServerCreated} />
              </TabsContent>
            </Tabs>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 p-6">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">
                Quick Start
              </h2>
              <div className="space-y-4 text-sm text-slate-600 dark:text-slate-400">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
                    📝 Using the Form
                  </h3>
                  <p>
                    Fill in the server details (name, type, base URL) and click "Create Server". You can add API keys after creation.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
                    📤 Importing from JSON
                  </h3>
                  <p>
                    Paste a JSON configuration with server details and optional API keys. Use the example button to see the required format.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
                    🔒 Security
                  </h3>
                  <p>
                    All API keys are encrypted at rest. You can view or delete keys from the server details panel.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
            Your MCP Servers
          </h2>
          <MCPServerList refreshTrigger={refreshTrigger} />
        </div>
      </div>
    </div>
  );
}
