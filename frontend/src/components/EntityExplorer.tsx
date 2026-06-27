"use client";
import { useEffect, useState } from "react";
import { X, ShieldAlert, Activity } from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";
import { Separator } from "./ui/separator";
import { Card } from "./ui/card";
import { AIInvestigator } from "./AIInvestigator";

interface EntityData {
  id: string;
  name: string;
  country: string;
  risk_score?: number;
  category?: string;
  account_age_days?: number;
  recent_transactions: { id: string, amount: number, currency: string, date: string, is_fraud: boolean }[];
}

export function EntityExplorer({ entityId, onClose }: { entityId: string, onClose: () => void }) {
  const [data, setData] = useState<EntityData | null>(null);
  const [loading, setLoading] = useState(false);
  const [showAI, setShowAI] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      setLoading(true);
      setShowAI(false);
      try {
        const res = await fetch(`http://localhost:8000/api/entities/${entityId}`);
        const d = await res.json();
        if (isMounted) {
          setData(d);
          setLoading(false);
        }
      } catch (err) {
        console.error(err);
        if (isMounted) setLoading(false);
      }
    };
    fetchData();
    return () => { isMounted = false; };
  }, [entityId]);

  if (loading) {
    return <div className="w-96 border-l border-border bg-card p-6 flex justify-center items-center">Loading...</div>;
  }

  if (!data) return null;

  const score = data.risk_score || 0;

  return (
    <div className="w-96 border-l border-border bg-card flex flex-col h-full shadow-2xl z-20">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h2 className="font-semibold text-lg">Entity Explorer</h2>
        <Button variant="ghost" size="icon" onClick={onClose}><X className="w-4 h-4" /></Button>
      </div>
      
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-6">
          
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                {entityId.startsWith("CUST") ? "Customer" : "Merchant"}
              </div>
              <h3 className="text-xl font-bold">{data.name}</h3>
              <div className="text-sm text-muted-foreground mt-1">{data.id}</div>
            </div>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg border-2 ${
              score > 80 ? 'border-red-500 text-red-500 bg-red-500/10' : 
              score > 50 ? 'border-orange-500 text-orange-500 bg-orange-500/10' : 
              score > 20 ? 'border-yellow-500 text-yellow-500 bg-yellow-500/10' : 
              'border-green-500 text-green-500 bg-green-500/10'
            }`}>
              {Math.round(score)}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-muted-foreground">Country</div>
              <div className="font-medium">{data.country}</div>
            </div>
            {data.category && (
              <div>
                <div className="text-muted-foreground">Category</div>
                <div className="font-medium">{data.category}</div>
              </div>
            )}
            {data.account_age_days && (
              <div>
                <div className="text-muted-foreground">Account Age</div>
                <div className="font-medium">{data.account_age_days} days</div>
              </div>
            )}
          </div>

          {score > 50 && (
            <Button 
              className="w-full bg-blue-600 hover:bg-blue-700 text-white" 
              onClick={() => setShowAI(true)}
              disabled={showAI}
            >
              <ShieldAlert className="w-4 h-4 mr-2" />
              Launch AI Investigation
            </Button>
          )}

          {showAI && <AIInvestigator entityId={data.id} />}

          <Separator />

          <div>
            <h4 className="font-semibold mb-3 flex items-center">
              <Activity className="w-4 h-4 mr-2 text-muted-foreground" />
              Recent Transactions
            </h4>
            <div className="space-y-3">
              {data.recent_transactions.map(tx => (
                <Card key={tx.id} className="p-3 bg-background border-border">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-mono text-muted-foreground">{tx.id.substring(0, 12)}...</span>
                    <span className="font-semibold">{tx.amount} {tx.currency}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">{new Date(tx.date).toLocaleDateString()}</span>
                    {tx.is_fraud ? <Badge variant="destructive">Fraud</Badge> : <Badge variant="outline">Cleared</Badge>}
                  </div>
                </Card>
              ))}
            </div>
          </div>

        </div>
      </ScrollArea>
    </div>
  );
}
