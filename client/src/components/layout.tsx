import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Terminal, Crosshair, FileCode, LogOut, BrainCircuit, Zap, Briefcase, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePersona } from "@/hooks/use-persona";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { persona, setPersona, resetPersona } = usePersona();

  // Dynamic content based on persona
  const appConfig = {
    Hacker: {
      title: "Culture_Hacker",
      subtitle: "v1.0 // System Access: GRANTED",
      accent: "text-secondary",
      icon: Terminal,
      items: [
        { icon: LayoutDashboard, label: "Mission Control", href: "/" },
        { icon: Terminal, label: "Daily Log", href: "/journal" },
        { icon: BookOpen, label: "Deep Dive", href: "/deep-dive" },
        { icon: Crosshair, label: "Infiltration Tracker", href: "/tracker" },
        { icon: FileCode, label: "Exploit Kit", href: "/resources" },
      ]
    },
    Catalyst: {
      title: "Culture Catalyst",
      subtitle: "Igniting Change // Reaction Active",
      accent: "text-orange-500",
      icon: Zap,
      font: "font-sans",
      items: [
        { icon: LayoutDashboard, label: "Spark Dashboard", href: "/" },
        { icon: Zap, label: "Reaction Journal", href: "/journal" },
        { icon: BookOpen, label: "The Science", href: "/deep-dive" },
        { icon: Crosshair, label: "Impact Monitor", href: "/tracker" },
        { icon: FileCode, label: "Catalyst Tools", href: "/resources" },
      ]
    },
    Agent: {
      title: "Culture Agent",
      subtitle: "Authorized Personnel Only",
      accent: "text-blue-500",
      icon: Briefcase,
      font: "font-sans",
      items: [
        { icon: LayoutDashboard, label: "Command Center", href: "/" },
        { icon: Briefcase, label: "Field Report", href: "/journal" },
        { icon: BookOpen, label: "Frameworks", href: "/deep-dive" },
        { icon: Crosshair, label: "Progress Metrics", href: "/tracker" },
        { icon: FileCode, label: "Agency Resources", href: "/resources" },
      ]
    }
  };

  // Fallback to Hacker if no persona set (or during quiz)
  const config = persona ? appConfig[persona] : appConfig["Hacker"];
  
  // If on quiz page, use a minimal nav or the default
  const isQuiz = location === "/quiz";
  
  // Apply persona-specific styling wrapper
  const wrapperClass = persona === 'Hacker' ? 'font-mono' : 'font-sans';

  return (
    <div className={cn("min-h-screen bg-background flex text-foreground", wrapperClass)}>
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-card shadow-none fixed h-full z-10">
        <div className="p-6 border-b border-dashed">
          <h1 className={cn("text-2xl font-bold text-primary tracking-tighter", wrapperClass)}>
            {persona === "Hacker" ? (
               <>Culture<span className="text-secondary bg-primary px-1">_Hacker</span></>
            ) : persona === "Catalyst" ? (
               <>Culture<span className="text-orange-500">Catalyst</span></>
            ) : persona === "Agent" ? (
               <>Culture<span className="text-blue-500">Agent</span></>
            ) : (
               <>Culture<span className="text-secondary bg-primary px-1">_Hacker</span></>
            )}
          </h1>
          <p className={cn("text-xs text-muted-foreground mt-2", wrapperClass)}>{config.subtitle}</p>
        </div>

        <nav className="flex-1 px-4 space-y-2 py-4">
          {!isQuiz && (
             <>
                {config.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = location === item.href;
                    return (
                    <Link key={item.href} href={item.href}>
                        <div
                        className={cn(
                            "flex items-center gap-3 px-4 py-3 border border-transparent transition-all duration-200 cursor-pointer group text-sm",
                            isActive
                            ? "bg-muted border-primary/10 text-primary font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] translate-y-[-1px]"
                            : "text-muted-foreground hover:bg-muted/50 hover:text-foreground hover:border-border",
                            wrapperClass
                        )}
                        >
                        <Icon className={cn("h-4 w-4", isActive ? "text-primary" : "text-muted-foreground group-hover:text-primary")} />
                        <span>{item.label}</span>
                        </div>
                    </Link>
                    );
                })}
             </>
          )}
          
          <Link href="/quiz">
            <div
                className={cn(
                "flex items-center gap-3 px-4 py-3 border border-transparent transition-all duration-200 cursor-pointer group text-sm",
                isQuiz
                    ? "bg-muted border-primary/10 text-primary font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] translate-y-[-1px]"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground hover:border-border",
                wrapperClass
                )}
            >
                <BrainCircuit className={cn("h-4 w-4", isQuiz ? "text-primary" : "text-muted-foreground group-hover:text-primary")} />
                <span>Identity Check</span>
            </div>
           </Link>
        </nav>

        <div className="p-4 border-t border-dashed">
          <div className="mb-4">
            <p className="text-[10px] font-mono text-muted-foreground uppercase mb-2">Dev: Switch Persona</p>
            <div className="grid grid-cols-3 gap-1">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setPersona('Hacker')} 
                  className={cn("text-[10px] h-7 px-0 font-mono", persona === 'Hacker' && "bg-primary text-secondary border-primary")}
                >
                  Hacker
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setPersona('Catalyst')} 
                  className={cn("text-[10px] h-7 px-0 font-mono", persona === 'Catalyst' && "bg-primary text-orange-500 border-primary")}
                >
                  Catalyst
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setPersona('Agent')} 
                  className={cn("text-[10px] h-7 px-0 font-mono", persona === 'Agent' && "bg-primary text-blue-500 border-primary")}
                >
                  Agent
                </Button>
            </div>
          </div>

          <Button 
            variant="ghost" 
            onClick={() => {
                resetPersona();
                window.location.href = "/quiz";
            }}
            className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive hover:bg-destructive/10 font-mono text-xs"
          >
            <LogOut className="h-4 w-4" />
            <span>RESET_IDENTITY</span>
          </Button>
        </div>
      </aside>


      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-card border-b flex items-center justify-between px-4 z-20">
        <h1 className="font-mono text-xl font-bold text-primary">
            {persona === "Hacker" ? (
               <>Culture<span className="text-secondary bg-primary px-1">_Hacker</span></>
            ) : persona === "Catalyst" ? (
               <>Culture<span className="text-orange-500">Catalyst</span></>
            ) : persona === "Agent" ? (
               <>Culture<span className="text-blue-500">Agent</span></>
            ) : (
               <>Culture<span className="text-secondary bg-primary px-1">_Hacker</span></>
            )}
        </h1>
        
        {/* Mobile Dev Controls */}
        <div className="flex gap-1">
            <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setPersona('Hacker')} 
                className={cn("text-[10px] h-7 px-2 font-mono", persona === 'Hacker' && "bg-primary text-secondary border-primary")}
            >
                H
            </Button>
            <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setPersona('Catalyst')} 
                className={cn("text-[10px] h-7 px-2 font-mono", persona === 'Catalyst' && "bg-primary text-orange-500 border-primary")}
            >
                C
            </Button>
            <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setPersona('Agent')} 
                className={cn("text-[10px] h-7 px-2 font-mono", persona === 'Agent' && "bg-primary text-blue-500 border-primary")}
            >
                A
            </Button>
        </div>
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
