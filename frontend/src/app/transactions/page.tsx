"use client";
import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, ArrowRightLeft } from "lucide-react";

interface Transaction {
  id: string;
  source_id: string;
  target_id: string;
  amount: number;
  currency: string;
  date: string;
  is_fraud: boolean;
  fraud_pattern: string | null;
}

export default function TransactionsExplorer() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetch("http://localhost:8000/api/transactions?limit=200")
      .then(res => res.json())
      .then(data => {
        setTransactions(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const filteredTransactions = transactions.filter(tx => 
    tx.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.source_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.target_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (tx.fraud_pattern && tx.fraud_pattern.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="flex flex-col h-full">
      <Header title="Transaction Explorer" />
      <div className="p-6 flex-1 overflow-hidden flex flex-col space-y-4">
        
        <div className="flex items-center space-x-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by ID, Account, or Pattern..." 
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Badge variant="outline" className="px-4 py-2 font-normal text-sm cursor-pointer hover:bg-accent">
            <Filter className="w-4 h-4 mr-2" />
            All Risks
          </Badge>
          <Badge variant="outline" className="px-4 py-2 font-normal text-sm cursor-pointer hover:bg-accent">
            <Filter className="w-4 h-4 mr-2" />
            Any Date
          </Badge>
        </div>

        <Card className="flex-1 overflow-hidden flex flex-col">
          <div className="overflow-auto flex-1">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase bg-muted/50 text-muted-foreground sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="px-6 py-4 font-medium">Transaction ID</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium">Flow</th>
                  <th className="px-6 py-4 font-medium">Amount</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Pattern</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">Loading transactions...</td>
                  </tr>
                ) : filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs">{tx.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-muted-foreground">
                      {new Date(tx.date).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2 text-xs font-mono">
                        <span className="truncate w-24" title={tx.source_id}>{tx.source_id}</span>
                        <ArrowRightLeft className="w-3 h-3 text-muted-foreground" />
                        <span className="truncate w-24" title={tx.target_id}>{tx.target_id}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-semibold whitespace-nowrap">
                      {tx.amount.toFixed(2)} {tx.currency}
                    </td>
                    <td className="px-6 py-4">
                      {tx.is_fraud ? (
                        <Badge variant="destructive">Suspicious</Badge>
                      ) : (
                        <Badge variant="outline" className="text-green-500 border-green-500/20 bg-green-500/10">Cleared</Badge>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs">
                      {tx.fraud_pattern ? (
                        <span className="text-red-400 font-medium">{tx.fraud_pattern}</span>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
