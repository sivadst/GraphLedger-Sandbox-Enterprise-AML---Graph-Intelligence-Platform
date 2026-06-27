"use client";
import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { InvestigationTimeline } from "@/components/InvestigationTimeline";
import { Card, CardContent } from "@/components/ui/card";

export default function AlertsPage() {
  const [highRiskEntity, setHighRiskEntity] = useState<string | null>(null);

  useEffect(() => {
    // Fetch a random high risk entity for demonstration in the sandbox
    fetch("http://localhost:8000/api/network_analytics")
      .then(res => res.json())
      .then(data => {
         if (data.top_pagerank && data.top_pagerank.length > 0) {
             setHighRiskEntity(data.top_pagerank[0].id);
         }
      })
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="flex flex-col h-full">
      <Header title="Alerts & Investigations" />
      <div className="p-6 overflow-auto">
        <div className="max-w-3xl mx-auto space-y-6">
          <h2 className="text-2xl font-bold tracking-tight">Active Cases</h2>
          {highRiskEntity ? (
            <InvestigationTimeline entityId={highRiskEntity} />
          ) : (
            <Card><CardContent className="p-6 text-muted-foreground">Finding active investigations...</CardContent></Card>
          )}
        </div>
      </div>
    </div>
  );
}
