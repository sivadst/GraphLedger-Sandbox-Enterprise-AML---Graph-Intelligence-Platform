"use client";
import { useState } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Database, RefreshCw, Download, AlertTriangle } from "lucide-react";

export default function SettingsPage() {
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleRegenerate = async () => {
    if (!confirm("Are you sure? This will delete all current synthetic data and take a few seconds to regenerate.")) return;
    
    setIsRegenerating(true);
    setMessage("Regenerating dataset. Please wait...");
    
    try {
      const res = await fetch("http://localhost:8000/api/system/regenerate", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail);
      setMessage("Dataset regenerated successfully!");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setMessage(`Error: ${err.message}`);
      } else {
        setMessage("Unknown error occurred");
      }
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleExport = async () => {
    try {
        const res = await fetch("http://localhost:8000/api/stats");
        const stats = await res.json();
        
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(stats, null, 2));
        const dlAnchorElem = document.createElement('a');
        dlAnchorElem.setAttribute("href", dataStr);
        dlAnchorElem.setAttribute("download", "graphledger_investigation_report.json");
        dlAnchorElem.click();
    } catch (err) {
        console.error("Export failed", err);
        alert("Failed to generate export");
    }
  };

  return (
    <div className="flex flex-col h-full">
      <Header title="System Settings" />
      <div className="p-6 overflow-auto">
        <div className="max-w-2xl mx-auto space-y-6">
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Database className="w-5 h-5 mr-2" />
                Data Management
              </CardTitle>
              <CardDescription>Control the synthetic dataset for the sandbox.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 border border-red-500/20 bg-red-500/5 rounded-md flex items-start justify-between">
                <div>
                  <h4 className="font-medium text-red-500 flex items-center">
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Regenerate Dataset
                  </h4>
                  <p className="text-sm text-muted-foreground mt-1 max-w-sm">
                    This will drop the SQLite database and generate a completely new network of 10k users, 50k transactions, and inject new fraud rings.
                  </p>
                </div>
                <Button 
                  variant="destructive" 
                  onClick={handleRegenerate} 
                  disabled={isRegenerating}
                >
                  {isRegenerating ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
                  {isRegenerating ? "Generating..." : "Regenerate"}
                </Button>
              </div>
              
              {message && (
                <div className="text-sm p-3 bg-muted rounded-md font-mono">
                  {message}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Download className="w-5 h-5 mr-2" />
                Reports & Exports
              </CardTitle>
              <CardDescription>Export active investigations or graph data.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="flex items-center space-x-4">
                 <div className="flex-1">
                   <p className="text-sm font-medium">Export Current Active Cases</p>
                   <p className="text-xs text-muted-foreground mt-1">Download as JSON for compliance reporting.</p>
                 </div>
                 <Button variant="outline" onClick={handleExport}>
                   <Download className="w-4 h-4 mr-2" />
                   Export JSON
                 </Button>
               </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
