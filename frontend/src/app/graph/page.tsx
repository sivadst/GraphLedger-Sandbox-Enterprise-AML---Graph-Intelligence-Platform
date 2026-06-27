"use client";
import { useEffect, useRef, useState } from "react";
import cytoscape, { LayoutOptions } from "cytoscape";
import fcose from "cytoscape-fcose";
import { Header } from "@/components/Header";
import { EntityExplorer } from "@/components/EntityExplorer";
import { Loader2 } from "lucide-react";

cytoscape.use(fcose);

export default function GraphPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<cytoscape.Core | null>(null);
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:8000/api/graph/subset?limit=150")
      .then(res => res.json())
      .then(data => {
        if (!containerRef.current) return;
        
        cyRef.current = cytoscape({
          container: containerRef.current,
          elements: data.elements,
          style: [
            {
              selector: 'node',
              style: {
                'label': 'data(label)',
                'width': 24,
                'height': 24,
                'font-size': '8px',
                'color': '#a1a1aa',
                'text-valign': 'bottom',
                'text-margin-y': 4,
                'background-color': (ele) => {
                  const score = ele.data('risk_score') || 0;
                  if (score > 80) return '#ef4444'; // Red
                  if (score > 50) return '#f97316'; // Orange
                  if (score > 20) return '#eab308'; // Yellow
                  return '#22c55e'; // Green
                },
                'border-width': 2,
                'border-color': '#18181b'
              }
            },
            {
              selector: 'node[type = "merchant"]',
              style: {
                'shape': 'round-rectangle',
                'width': 30,
                'height': 30,
              }
            },
            {
              selector: 'node:selected',
              style: {
                'border-color': '#3b82f6',
                'border-width': 3
              }
            },
            {
              selector: 'edge',
              style: {
                'width': 1,
                'line-color': (ele) => ele.data('is_fraud') ? '#ef4444' : '#3f3f46',
                'target-arrow-color': (ele) => ele.data('is_fraud') ? '#ef4444' : '#3f3f46',
                'target-arrow-shape': 'triangle',
                'curve-style': 'bezier',
                'opacity': 0.6
              }
            }
          ],
          layout: {
            name: 'fcose',
            animate: true,
            randomize: true,
            nodeDimensionsIncludeLabels: true
          } as unknown as LayoutOptions
        });

        cyRef.current.on('tap', 'node', (evt) => {
          setSelectedEntityId(evt.target.id());
        });

        cyRef.current.on('tap', (evt) => {
          if (evt.target === cyRef.current) {
            setSelectedEntityId(null);
          }
        });

        setIsLoading(false);
      })
      .catch(err => {
        console.error("Failed to load graph:", err);
        setIsLoading(false);
      });

    return () => {
      if (cyRef.current) {
        cyRef.current.destroy();
      }
    };
  }, []);

  return (
    <div className="flex flex-col h-full">
      <Header title="Interactive Transaction Graph" />
      <div className="flex-1 flex overflow-hidden relative">
        <div className="flex-1 h-full bg-[#0a0a0a] relative" ref={containerRef}>
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/50 z-10">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            </div>
          )}
        </div>
        
        {selectedEntityId && (
          <EntityExplorer entityId={selectedEntityId} onClose={() => setSelectedEntityId(null)} />
        )}
      </div>
    </div>
  );
}
