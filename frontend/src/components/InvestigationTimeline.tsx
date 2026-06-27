"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, Clock, AlertTriangle, Play, FileText, ShieldAlert } from "lucide-react";
import { Card, CardContent } from "./ui/card";

const iconMap: Record<string, any> = {
  "CheckCircle2": CheckCircle2,
  "Clock": Clock,
  "AlertTriangle": AlertTriangle,
  "ShieldAlert": ShieldAlert,
  "Play": Play,
  "FileText": FileText,
};

export function InvestigationTimeline({ entityId }: { entityId: string }) {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    fetch(`http://localhost:8000/api/timeline/${entityId}`)
      .then(res => {
         if (!res.ok) throw new Error("Failed to fetch timeline");
         return res.json();
      })
      .then(data => {
        if (isMounted) {
          setEvents(data);
          setLoading(false);
        }
      })
      .catch(err => {
        console.error(err);
        if (isMounted) setLoading(false);
      });
      return () => { isMounted = false; }
  }, [entityId]);

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="font-semibold text-lg mb-6 flex items-center">
          <Clock className="w-5 h-5 mr-2 text-muted-foreground" />
          Investigation Timeline for {entityId}
        </h3>
        
        {loading ? (
            <div className="text-muted-foreground text-sm">Loading timeline...</div>
        ) : events.length === 0 ? (
            <div className="text-muted-foreground text-sm">No timeline events found.</div>
        ) : (
            <div className="relative border-l border-border ml-4 space-y-8">
            {events.map((event) => {
                const Icon = iconMap[event.icon] || Clock;
                return (
                <div key={event.id} className="relative pl-8">
                    <div className={`absolute -left-[17px] top-1 w-8 h-8 rounded-full border-4 border-card flex items-center justify-center ${event.bg}`}>
                    <Icon className={`w-4 h-4 ${event.color}`} />
                    </div>
                    <div>
                    <h4 className="font-medium">{event.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{new Date(event.date).toLocaleString()}</p>
                    </div>
                </div>
                );
            })}
            </div>
        )}
      </CardContent>
    </Card>
  );
}
