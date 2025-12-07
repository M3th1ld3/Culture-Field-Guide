import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { LayoutDashboard, BookOpen, Lightbulb, TrendingUp, Settings, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/" },
    { icon: BookOpen, label: "Daily Journal", href: "/journal" },
    { icon: TrendingUp, label: "Success Tracker", href: "/tracker" },
    { icon: Lightbulb, label: "Culture Hacks", href: "/resources" },
  ];

  return (
    <div className="min-h-screen bg-background flex font-sans text-foreground">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-card shadow-sm fixed h-full z-10">
        <div className="p-6">
          <h1 className="font-serif text-2xl font-bold text-primary tracking-tight">
            Culture<span className="text-secondary">Catalyst</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-1">Powered by Jamie Notter</p>
        </div>

        <nav className="flex-1 px-4 space-y-2 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-md transition-all duration-200 cursor-pointer group",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className={cn("h-5 w-5", isActive ? "text-secondary" : "group-hover:text-primary")} />
                  <span className="font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t">
          <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive">
            <LogOut className="h-5 w-5" />
            <span>Sign Out</span>
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-card border-b flex items-center justify-between px-4 z-20">
        <h1 className="font-serif text-xl font-bold text-primary">
          Culture<span className="text-secondary">Catalyst</span>
        </h1>
        {/* Mobile menu trigger would go here - simplified for mockup */}
      </div>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-6 md:p-12 pt-20 md:pt-12 overflow-y-auto">
        <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
          {children}
        </div>
      </main>
    </div>
  );
}
