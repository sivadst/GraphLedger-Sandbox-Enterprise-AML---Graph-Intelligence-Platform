"use client";
import { useEffect, useState } from "react";
import { Bot, AlertTriangle, CheckCircle2, ChevronRight } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";

export function AIInvestigator({ entityId }: { entityId: string }) {
  const [logs, setLogs] = useState<string[]>([]);
  const [report, setReport] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    
    const fetchStream = async () => {
      setLoading(true);
      try {
        const response = await fetch("http://localhost:8000/api/ai/investigate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ entity_id: entityId })
        });
        
        if (!response.body) return;
        
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          const chunk = decoder.decode(value);
          const lines = chunk.split("\n\n");
          
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = JSON.parse(line.replace("data: ", ""));
              if (data.status === "complete") {
                if (isMounted) setReport(data.report);
                if (isMounted) setLoading(false);
              } else {
                if (isMounted) setLogs(prev => [...prev, data.status]);
              }
            }
          }
        }
      } catch (err) {
        console.error(err);
        if (isMounted) setLogs(prev => [...prev, "Error connecting to AI service."]);
        if (isMounted) setLoading(false);
      }
    };
    
    fetchStream();
    return () => { isMounted = false; };
  }, [entityId]);

  const reportData = report as { business_impact: string, fraud_classification: string, confidence_score: number, evidence_collected: string[] } | null;

  return (
    <Card className="border-blue-500/50 bg-blue-500/5 shadow-inner">
      <CardContent className="p-4">
        <div className="flex items-center mb-4 text-blue-400 font-semibold">
          <Bot className="w-5 h-5 mr-2 animate-pulse" />
          AI Investigator
        </div>
        
        {!reportData ? (
          <div className="space-y-2 text-sm text-muted-foreground font-mono">
            {logs.map((log, i) => (
              <div key={i} className="flex items-start animate-in fade-in slide-in-from-left-2">
                <ChevronRight className="w-4 h-4 mr-1 shrink-0 mt-0.5 text-blue-500" />
                {log}
              </div>
            ))}
            {loading && (
              <div className="flex items-center mt-2 text-blue-500">
                <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce mr-1"></span>
                <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce mr-1 delay-75"></span>
                <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-150"></span>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4 animate-in fade-in duration-500">
            <div className="flex justify-between items-start">
              <div>
                <div className="text-xs text-muted-foreground mb-1">Classification</div>
                <div className="font-semibold text-sm flex items-center">
                  {reportData.business_impact === "High" ? (
                    <AlertTriangle className="w-4 h-4 text-red-500 mr-1" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-green-500 mr-1" />
                  )}
                  {reportData.fraud_classification}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-muted-foreground mb-1">Confidence</div>
                <Badge variant={reportData.confidence_score > 80 ? "destructive" : "secondary"}>
                  {reportData.confidence_score}%
                </Badge>
              </div>
            </div>
            
            <div>
              <div className="text-xs text-muted-foreground mb-1">Key Evidence</div>
              <ul className="text-xs space-y-1 list-disc pl-4 text-muted-foreground">
                {reportData.evidence_collected.map((ev: string, i: number) => (
                  <li key={i}>{ev}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
