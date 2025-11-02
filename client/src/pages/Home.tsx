import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Server, Lock, Zap } from "lucide-react";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { Link } from "wouter";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Navigation */}
      <nav className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="container max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {APP_LOGO && <img src={APP_LOGO} alt="logo" className="h-8 w-8" />}
            <span className="text-xl font-bold text-slate-900 dark:text-white">{APP_TITLE}</span>
          </div>
          {isAuthenticated ? (
            <div className="flex items-center gap-4">
              <span className="text-sm text-slate-600 dark:text-slate-400">Welcome, {user?.name}</span>
              <Link href="/dashboard">
                <Button>Go to Dashboard</Button>
              </Link>
            </div>
          ) : (
            <Button onClick={() => (window.location.href = getLoginUrl())}>
              Sign In
            </Button>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container max-w-6xl mx-auto px-4 py-16 md:py-24">
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold text-slate-900 dark:text-white mb-4">
            MCP Server Manager
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-400 mb-8">
            Manage and configure your Model Context Protocol servers and API keys with ease
          </p>
          {isAuthenticated ? (
            <Link href="/dashboard">
              <Button size="lg" className="text-lg px-8">
                Open Dashboard
              </Button>
            </Link>
          ) : (
            <Button
              size="lg"
              className="text-lg px-8"
              onClick={() => (window.location.href = getLoginUrl())}
            >
              Get Started
            </Button>
          )}
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
          <Card>
            <CardHeader>
              <Server className="h-8 w-8 text-blue-600 mb-2" />
              <CardTitle>Easy Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Add MCP servers using a simple form, JSON import, or URL configuration. No complex setup required.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Lock className="h-8 w-8 text-green-600 mb-2" />
              <CardTitle>Secure Storage</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                All API keys are encrypted at rest using AES-256-GCM encryption. Your credentials are safe.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Zap className="h-8 w-8 text-purple-600 mb-2" />
              <CardTitle>Production Ready</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Built with TypeScript, tRPC, and best practices. Ready for production use with full type safety.
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* How It Works */}
        <div className="mt-20 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-8">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-8 text-center">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900 mb-4">
                <span className="text-lg font-bold text-blue-600 dark:text-blue-400">1</span>
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
                Sign In
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                Authenticate using your Manus account to access the dashboard
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-green-100 dark:bg-green-900 mb-4">
                <span className="text-lg font-bold text-green-600 dark:text-green-400">2</span>
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
                Add Servers
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                Create MCP server configurations with API keys using form or JSON import
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-purple-100 dark:bg-purple-900 mb-4">
                <span className="text-lg font-bold text-purple-600 dark:text-purple-400">3</span>
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">
                Manage & Use
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                View, edit, and delete server configurations and API keys anytime
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-16">
        <div className="container max-w-6xl mx-auto px-4 py-8 text-center text-slate-600 dark:text-slate-400">
          <p>© 2025 MCP Server Manager. Built with TypeScript, React, and tRPC.</p>
        </div>
      </footer>
    </div>
  );
}
