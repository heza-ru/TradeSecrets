"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, CheckCircle, Database, RefreshCw, Settings } from "lucide-react"
import { testSupabaseConnection, manualSyncStockData } from "@/lib/test-supabase"

interface DebugPanelProps {
  className?: string
}

export function DebugPanel({ className }: DebugPanelProps) {
  const [isTesting, setIsTesting] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [testResult, setTestResult] = useState<{success: boolean, message: string} | null>(null)
  const [syncResult, setSyncResult] = useState<{success: boolean, message: string} | null>(null)

  const handleTestConnection = async () => {
    setIsTesting(true)
    setTestResult(null)

    try {
      const success = await testSupabaseConnection()
      setTestResult({
        success,
        message: success
          ? "✅ Supabase connection successful!"
          : "❌ Supabase connection failed. Check your credentials and run the SQL schema."
      })
    } catch (error) {
      setTestResult({
        success: false,
        message: `❌ Error: ${error.message}`
      })
    } finally {
      setIsTesting(false)
    }
  }

  const handleManualSync = async () => {
    setIsSyncing(true)
    setSyncResult(null)

    try {
      const result = await manualSyncStockData()
      setSyncResult({
        success: result.success,
        message: result.success
          ? `✅ Synced ${result.count} stocks successfully!`
          : `❌ Sync failed: ${result.error}`
      })
    } catch (error) {
      setSyncResult({
        success: false,
        message: `❌ Error: ${error.message}`
      })
    } finally {
      setIsSyncing(false)
    }
  }

  return (
    <Card className={`w-full max-w-md ${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Settings className="w-5 h-5" />
          <span>Debug Panel</span>
        </CardTitle>
        <CardDescription>
          Test your Supabase connection and sync stock data
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Test Connection Button */}
        <div className="space-y-2">
          <Button
            onClick={handleTestConnection}
            disabled={isTesting}
            className="w-full"
            variant="outline"
          >
            {isTesting ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Testing Connection...
              </>
            ) : (
              <>
                <Database className="w-4 h-4 mr-2" />
                Test Supabase Connection
              </>
            )}
          </Button>

          {testResult && (
            <div className={`flex items-center space-x-2 text-sm ${
              testResult.success ? 'text-green-600' : 'text-red-600'
            }`}>
              {testResult.success ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <AlertCircle className="w-4 h-4" />
              )}
              <span>{testResult.message}</span>
            </div>
          )}
        </div>

        {/* Manual Sync Button */}
        <div className="space-y-2">
          <Button
            onClick={handleManualSync}
            disabled={isSyncing}
            className="w-full"
            variant="default"
          >
            {isSyncing ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Syncing Data...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                Sync Stock Data
              </>
            )}
          </Button>

          {syncResult && (
            <div className={`flex items-center space-x-2 text-sm ${
              syncResult.success ? 'text-green-600' : 'text-red-600'
            }`}>
              {syncResult.success ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <AlertCircle className="w-4 h-4" />
              )}
              <span>{syncResult.message}</span>
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="text-xs text-muted-foreground space-y-1">
          <p><strong>Setup Instructions:</strong></p>
          <ol className="list-decimal list-inside space-y-1 ml-2">
            <li>Go to your Supabase project dashboard</li>
            <li>Open the SQL Editor</li>
                    <li>Copy and paste the SQL from <code>src/lib/supabase-schema.sql</code>&quot;</li>
            <li>Run the SQL to create the tables</li>
            <li>Click "Test Supabase Connection" above</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  )
}
