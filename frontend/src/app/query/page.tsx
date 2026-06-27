"use client";
import { useState } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Database } from "lucide-react";
import Editor from "@monaco-editor/react";

export default function QueryConsole() {
  const [query, setQuery] = useState("SELECT * FROM transactions WHERE is_fraud = 1 ORDER BY amount DESC LIMIT 10;");
  const [results, setResults] = useState<{ columns: string[], rows: Record<string, unknown>[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRunQuery = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("http://localhost:8000/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to execute query");
      
      setResults(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unknown error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  const queries = [
    { label: "High Risk Customers", sql: "SELECT id, name, country, risk_score FROM customers WHERE risk_score > 80 ORDER BY risk_score DESC LIMIT 20;" },
    { label: "Recent Fraud TXNs", sql: "SELECT * FROM transactions WHERE is_fraud = 1 ORDER BY date DESC LIMIT 20;" },
    { label: "Smurfing Pattern", sql: "SELECT fraud_pattern, COUNT(*) as count FROM transactions WHERE is_fraud = 1 GROUP BY fraud_pattern;" }
  ];

  return (
    <div className="flex flex-col h-full">
      <Header title="Investigation Query Console" />
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Sidebar - Saved Queries */}
        <div className="w-64 border-r border-border bg-card p-4 space-y-4">
          <h3 className="font-semibold flex items-center text-sm">
            <Database className="w-4 h-4 mr-2 text-muted-foreground" />
            Query Templates
          </h3>
          <div className="space-y-2">
            {queries.map((q, i) => (
              <Button 
                key={i} 
                variant="outline" 
                className="w-full justify-start text-xs font-normal"
                onClick={() => setQuery(q.sql)}
              >
                {q.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Main Area */}
        <div className="flex-1 flex flex-col p-4 space-y-4 overflow-hidden">
          
          <Card className="h-[300px] flex flex-col shrink-0">
            <CardHeader className="py-3 px-4 border-b border-border flex flex-row items-center justify-between">
              <CardTitle className="text-sm">SQL Editor</CardTitle>
              <Button size="sm" onClick={handleRunQuery} disabled={loading} className="h-8">
                <Play className="w-4 h-4 mr-2" />
                {loading ? "Running..." : "Run Query"}
              </Button>
            </CardHeader>
            <div className="flex-1 p-2">
              <Editor
                height="100%"
                defaultLanguage="sql"
                theme="vs-dark"
                value={query}
                onChange={(val) => setQuery(val || "")}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  padding: { top: 16 }
                }}
              />
            </div>
          </Card>

          <Card className="flex-1 flex flex-col min-h-0">
            <CardHeader className="py-3 px-4 border-b border-border">
              <CardTitle className="text-sm">Results</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 p-0 overflow-auto">
              {error ? (
                <div className="p-4 text-red-500 font-mono text-sm">{error}</div>
              ) : results ? (
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase bg-muted/50 text-muted-foreground sticky top-0">
                    <tr>
                      {results.columns.map(col => (
                        <th key={col} className="px-4 py-3 font-medium">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {results.rows.map((row, i) => (
                      <tr key={i} className="border-b border-border hover:bg-muted/50">
                        {results.columns.map(col => (
                          <td key={col} className="px-4 py-3 whitespace-nowrap">
                            {String(row[col])}
                          </td>
                        ))}
                      </tr>
                    ))}
                    {results.rows.length === 0 && (
                      <tr>
                        <td colSpan={results.columns.length} className="px-4 py-8 text-center text-muted-foreground">
                          No results found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              ) : (
                <div className="p-8 text-center text-muted-foreground">
                  Run a query to see results.
                </div>
              )}
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
