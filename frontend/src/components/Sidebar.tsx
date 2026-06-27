"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, ShieldAlert, LayoutDashboard, Search, Database, Settings } from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/graph", label: "Transaction Graph", icon: Activity },
    { href: "/transactions", label: "Explorer", icon: Search },
    { href: "/query", label: "Query Console", icon: Database },
    { href: "/alerts", label: "Alerts", icon: ShieldAlert },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="w-64 border-r border-border bg-card flex flex-col">
      <div className="h-16 flex items-center px-6 border-b border-border">
        <Activity className="w-6 h-6 text-blue-500 mr-2" />
        <span className="font-bold text-lg tracking-tight">GraphLedger</span>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              <Icon className="w-4 h-4 mr-3" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-bold">
            IN
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium leading-none">Investigator</span>
            <span className="text-xs text-muted-foreground mt-1">AML Sandbox</span>
          </div>
        </div>
      </div>
    </div>
  );
}
