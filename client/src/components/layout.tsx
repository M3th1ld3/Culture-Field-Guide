import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Terminal, Crosshair, ShieldAlert, LogOut, FileCode } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { icon: LayoutDashboard, label: "Mission Control", href: "/" },
    { icon: Terminal, label: "Daily Log", href: "/journal" },
    { icon: Crosshair, label: "Impact Tracker", href: "/tracker" },
    { icon: FileCode, label: "The Toolkit", href: "/resources" },
  ];

  return (
    <div className="min-h-screen bg-background flex font-sans text-foreground">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-card shadow-none fixed h-full z-10">
        <div className="p-6 border-b border-dashed">
          <h1 className="font-mono text-2xl font-bold text-primary tracking-tighter">
            Culture<span className="text-secondary bg-primary px-1">_Hacker</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-2 font-mono">v1.0 // System Access: GRANTED</p>
        </div>

        <nav className="flex-1 px-4 space-y-2 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 border border-transparent transition-all duration-200 cursor-pointer group font-mono text-sm",
                    isActive
                      ? "bg-muted border-primary/10 text-primary font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] translate-y-[-1px]"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground hover:border-border"
                  )}
                >
                  <Icon className={cn("h-4 w-4", isActive ? "text-primary" : "text-muted-foreground group-hover:text-primary")} />
                  <span>{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-dashed">
          <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive hover:bg-destructive/10 font-mono text-xs">
            <LogOut className="h-4 w-4" />
            <span>ABORT_SESSION</span>
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-card border-b flex items-center justify-between px-4 z-20">
        <h1 className="font-mono text-xl font-bold text-primary">
          Culture<span className="text-secondary bg-primary px-1">_Hacker</span>
        </h1>
      </div>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-6 md:p-12 pt-20 md:pt-12 overflow-y-auto bg-slate-50">
        <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
          {children}
        </div>
      </main>
    </div>
  );
}
