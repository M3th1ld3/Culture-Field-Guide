import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Terminal, Crosshair, FileCode, LogOut, LogIn, BrainCircuit, Zap, Briefcase, BookOpen, Settings, Library, Bookmark, User, Sparkles, Clock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePersona } from "@/hooks/use-persona";
import { useWalkthrough, WalkthroughOverlay, WalkthroughTrigger } from "@/components/walkthrough";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { persona, setPersona, resetPersona } = usePersona();
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const walkthrough = useWalkthrough(() => {
    setLocation("/journal");
  });
  const isQuizPage = location === "/quiz";

  // Subscription query
  const { data: subscriptionData } = useQuery({
    queryKey: ['/api/subscription'],
    enabled: isAuthenticated,
  });
  
  const hasSubscription = (subscriptionData as any)?.subscription?.status === 'active' || 
                          (subscriptionData as any)?.subscription?.status === 'trialing';
  const trialInfo = (subscriptionData as any)?.trialInfo;
  
  const [showTrialDialog, setShowTrialDialog] = useState(false);
  const [isStartingTrial, setIsStartingTrial] = useState(false);
  
  const handleStartTrial = async () => {
    setIsStartingTrial(true);
    try {
      const response = await fetch('/api/start-trial', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (response.ok) {
        setShowTrialDialog(false);
        queryClient.invalidateQueries({ queryKey: ['/api/subscription'] });
      }
    } catch (error) {
      console.error('Failed to start trial:', error);
    } finally {
      setIsStartingTrial(false);
    }
  };

  useEffect(() => {
    if (walkthrough.shouldShowWalkthrough() && !isQuizPage && persona) {
      const timer = setTimeout(() => {
        walkthrough.startWalkthrough();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [persona, isQuizPage]);
  
  useEffect(() => {
    if (isAuthenticated && !hasSubscription && subscriptionData !== undefined) {
      const hasSeenTrialDialog = sessionStorage.getItem('trialDialogShown');
      if (!hasSeenTrialDialog) {
        const timer = setTimeout(() => {
          setShowTrialDialog(true);
          sessionStorage.setItem('trialDialogShown', 'true');
        }, 500);
        return () => clearTimeout(timer);
      }
    }
  }, [isAuthenticated, hasSubscription, subscriptionData]);

  // Dynamic content based on persona
  const appConfig = {
    Hacker: {
      title: "Culture Field Guide",
      subtitle: "Field Notes // Hacker Mode",
      accent: "text-secondary",
      icon: Terminal,
      items: [
        { icon: LayoutDashboard, label: "Overview", href: "/" },
        { icon: BookOpen, label: "Deep Dive", href: "/deep-dive" },
        { icon: Terminal, label: "Field Notes", href: "/journal", primary: true },
        { icon: Crosshair, label: "Impact Tracker", href: "/tracker" },
        { icon: Library, label: "Content Library", href: "/library" },
        { icon: Bookmark, label: "Saved Items", href: "/saved" },
        { icon: FileCode, label: "Change Toolkit", href: "/resources" },
        { icon: Settings, label: "Settings", href: "/settings" },
      ]
    },
    Catalyst: {
      title: "Culture Field Guide",
      subtitle: "Field Notes // Catalyst Mode",
      accent: "text-orange-500",
      icon: Zap,
      font: "font-sans",
      items: [
        { icon: LayoutDashboard, label: "Overview", href: "/" },
        { icon: BookOpen, label: "The Science", href: "/deep-dive" },
        { icon: Zap, label: "Field Notes", href: "/journal", primary: true },
        { icon: Crosshair, label: "Impact Tracker", href: "/tracker" },
        { icon: Library, label: "Content Library", href: "/library" },
        { icon: Bookmark, label: "Saved Items", href: "/saved" },
        { icon: FileCode, label: "Change Toolkit", href: "/resources" },
        { icon: Settings, label: "Settings", href: "/settings" },
      ]
    },
    Agent: {
      title: "Culture Field Guide",
      subtitle: "Field Notes // Agent Mode",
      accent: "text-blue-500",
      icon: Briefcase,
      font: "font-sans",
      items: [
        { icon: LayoutDashboard, label: "Overview", href: "/" },
        { icon: BookOpen, label: "Frameworks", href: "/deep-dive" },
        { icon: Briefcase, label: "Field Notes", href: "/journal", primary: true },
        { icon: Crosshair, label: "Impact Tracker", href: "/tracker" },
        { icon: Library, label: "Content Library", href: "/library" },
        { icon: Bookmark, label: "Saved Items", href: "/saved" },
        { icon: FileCode, label: "Change Toolkit", href: "/resources" },
        { icon: Settings, label: "Settings", href: "/settings" },
      ]
    }
  };

  // Fallback to Catalyst if no persona set (or during quiz)
  const config = persona ? appConfig[persona] : appConfig["Catalyst"];
  
  // If on quiz page, use a minimal nav or the default
  const isQuiz = isQuizPage;
  
    
  // Apply persona-specific styling wrapper
  const wrapperClass = persona === 'Hacker' ? 'font-mono' : 'font-sans';

  return (
    <div className={cn("min-h-screen bg-background flex text-foreground", wrapperClass)}>
      <WalkthroughOverlay
        isActive={walkthrough.isActive}
        step={walkthrough.step}
        currentStep={walkthrough.currentStep}
        totalSteps={walkthrough.totalSteps}
        onNext={walkthrough.nextStep}
        onPrev={walkthrough.prevStep}
        onClose={walkthrough.endWalkthrough}
      />
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-card shadow-none fixed h-full z-10">
        <div className="p-6 border-b border-dashed">
          <h1 className={cn("text-2xl font-bold text-primary tracking-tighter", wrapperClass)}>
            Culture <span className="text-emerald-600">Field Guide</span>
          </h1>
          <p className={cn("text-xs text-muted-foreground mt-2", wrapperClass)}>{config.subtitle}</p>
        </div>

        <nav className="flex-1 px-4 space-y-1 py-4">
          {!isQuiz && (
             <>
                {config.items.map((item, index) => {
                    const Icon = item.icon;
                    const isActive = location === item.href;
                    const isPrimary = (item as any).primary;
                    const isSecondary = item.label === "Settings";
                    return (
                    <div key={item.href}>
                      {index === config.items.length - 1 && (
                        <div className="border-t border-dashed border-muted-foreground/20 my-3" />
                      )}
                      <Link href={item.href}>
                        <div
                        className={cn(
                            "flex items-center gap-3 px-4 py-3 border border-transparent transition-all duration-200 cursor-pointer group text-sm",
                            isActive
                            ? "bg-muted border-primary/10 text-primary font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] translate-y-[-1px]"
                            : "text-muted-foreground hover:bg-muted/50 hover:text-foreground hover:border-border",
                            isPrimary && !isActive && "bg-primary/5 border-primary/20 text-foreground font-medium",
                            isSecondary && "text-xs py-2",
                            wrapperClass
                        )}
                        >
                        <Icon className={cn("h-4 w-4", isActive ? "text-primary" : isPrimary ? "text-primary" : "text-muted-foreground group-hover:text-primary", isSecondary && "h-3.5 w-3.5")} />
                        <span>{item.label}</span>
                        {isPrimary && !isActive && <span className="ml-auto text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded font-mono">START</span>}
                        </div>
                      </Link>
                    </div>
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
          {isAuthenticated ? (
            <div className="mb-4 p-3 bg-muted/50 border border-border">
              <div className="flex items-center gap-2 mb-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={(user as any)?.profileImageUrl} />
                  <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium truncate">{(user as any)?.firstName || (user as any)?.email || 'User'}</span>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full text-xs font-mono" 
                data-testid="button-logout"
                onClick={() => window.location.href = '/api/logout'}
              >
                <LogOut className="h-3 w-3 mr-2" /> Log Out
              </Button>
            </div>
          ) : (
            <Button 
              className="w-full font-mono mb-4" 
              data-testid="button-login"
              onClick={() => window.location.href = '/api/login'}
            >
              <LogIn className="h-4 w-4 mr-2" /> Log In / Sign Up
            </Button>
          )}
          <div className="mb-4">
            <WalkthroughTrigger onClick={walkthrough.startWalkthrough} />
          </div>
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

          <Link href="/quiz">
            <Button 
              variant="ghost" 
              onClick={() => {
                  resetPersona();
                  localStorage.removeItem("walkthrough_completed");
              }}
              className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive hover:bg-destructive/10 font-mono text-xs"
            >
              <LogOut className="h-4 w-4" />
              <span>RESET_IDENTITY</span>
            </Button>
          </Link>
        </div>
      </aside>


      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-card border-b flex items-center justify-between px-4 z-20">
        <h1 className="font-mono text-xl font-bold text-primary">
            Culture <span className="text-emerald-600">Field Guide</span>
        </h1>
        
        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src={(user as any)?.profileImageUrl} />
                <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
              </Avatar>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-xs font-mono"
                onClick={() => window.location.href = '/api/logout'}
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Button 
              size="sm" 
              className="text-xs font-mono"
              onClick={() => window.location.href = '/api/login'}
            >
              <LogIn className="h-4 w-4 mr-1" /> Login
            </Button>
          )}
        </div>
      </div>

      {/* Trial Dialog Popup */}
      <Dialog open={showTrialDialog} onOpenChange={setShowTrialDialog}>
        <DialogContent className="sm:max-w-md border-2 border-primary rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,0.8)]">
          <DialogHeader>
            <DialogTitle className="font-mono text-xl text-primary flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              Welcome to Culture Field Guide
            </DialogTitle>
            <DialogDescription className="text-sm pt-2">
              Start your <span className="font-bold text-primary">14-day free trial</span> to unlock all features — experiments, templates, diagnostics, and more.
            </DialogDescription>
          </DialogHeader>
          <div className="bg-emerald-50 border border-emerald-200 p-3 my-2">
            <ul className="text-sm text-emerald-800 space-y-1">
              <li className="flex items-center gap-2"><Clock className="h-4 w-4" /> Full access for 14 days</li>
              <li className="flex items-center gap-2"><Sparkles className="h-4 w-4" /> No credit card required</li>
            </ul>
          </div>
          <p className="text-xs text-center text-muted-foreground">
            After your trial: <span className="font-semibold">$19/month</span> or <span className="font-semibold">$199/year</span>
          </p>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button 
              variant="outline" 
              onClick={() => setShowTrialDialog(false)}
              className="rounded-none font-mono"
            >
              Maybe Later
            </Button>
            <Button 
              onClick={handleStartTrial}
              disabled={isStartingTrial}
              className="bg-primary text-secondary hover:bg-primary/90 font-mono font-bold rounded-none"
              data-testid="button-start-trial-dialog"
            >
              {isStartingTrial ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Starting...</>
              ) : (
                "Start Free Trial"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-6 md:p-12 pt-20 md:pt-12 overflow-y-auto bg-slate-50 flex flex-col min-h-screen">
        <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 flex-1">
          {children}
        </div>
        
        {/* Footer */}
        <footer className="max-w-5xl mx-auto w-full mt-16 pt-8 border-t border-dashed border-primary/20">
          <div className="flex flex-col gap-6">
            <nav className="flex flex-wrap items-center justify-center gap-4 text-sm font-mono">
              <Link href="/dashboard" className="hover:text-primary transition-colors text-muted-foreground">Overview</Link>
              <Link href="/journal" className="hover:text-primary transition-colors text-muted-foreground">Field Notes</Link>
              <Link href="/tracker" className="hover:text-primary transition-colors text-muted-foreground">Impact Tracker</Link>
              <Link href="/deep-dive" className="hover:text-primary transition-colors text-muted-foreground">Deep Dive</Link>
              <Link href="/library" className="hover:text-primary transition-colors text-muted-foreground">Content Library</Link>
              <Link href="/resources" className="hover:text-primary transition-colors text-muted-foreground">Toolkit</Link>
            </nav>
            <p className="text-xs text-center text-muted-foreground">
              All contents of this app are based on the research of{' '}
              <a 
                href="https://jamienotter.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline font-medium"
              >
                Jamie Notter
              </a>
            </p>
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-4">
                <a 
                  href="https://jamienotter.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-primary transition-colors"
                >
                  &copy; {new Date().getFullYear()} Jamie Notter
                </a>
              </div>
              <div className="flex items-center gap-4 font-mono">
                <Link href="/privacy" className="hover:text-primary transition-colors">
                  Privacy Policy
                </Link>
                <span className="text-primary/30">|</span>
                <Link href="/terms" className="hover:text-primary transition-colors">
                  Terms of Use
                </Link>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
