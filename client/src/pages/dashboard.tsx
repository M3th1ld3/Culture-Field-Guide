import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, CheckCircle2, Terminal, ShieldAlert, Sparkles, Zap, BrainCircuit, Eye, Briefcase, Lightbulb, Brain, HelpCircle, Loader2, BookOpen, Target, TrendingUp } from "lucide-react";
import heroBg from "@assets/generated_images/minimalist_abstract_pattern_representing_a_disruption_in_a_structured_system.png";
import { Link } from "wouter";
import { usePersona } from "@/hooks/use-persona";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";

const categoryIcons: Record<string, typeof Eye> = {
  pattern_spotting: Eye,
  experimentation_prompt: Lightbulb,
  mindset_shift: Brain,
  reflection_question: HelpCircle,
  micro_strategy: Zap,
};

const categoryLabels: Record<string, string> = {
  pattern_spotting: "Pattern Spotting",
  experimentation_prompt: "Today's Experiment",
  mindset_shift: "Mindset Shift",
  reflection_question: "Reflection",
  micro_strategy: "Micro-Strategy",
};

export default function Dashboard() {
  const { persona } = usePersona();
  const { isAuthenticated } = useAuth();

  // Content personalization map
  const content = {
    Hacker: {
        status: "SYSTEM STATUS: OPPORTUNITY DETECTED",
        statusColor: "text-secondary",
        statusBg: "bg-primary",
        tagline: "Don't wait for permission.",
        greeting: "Agent Alex, welcome back. Today's focus is radical transparency. The system is ready for an update.",
        primaryAction: "Log Observation",
        secondaryAction: "View Toolkit",
        statsTitle: "Impact Level",
        statsSub: "Mission Consistency",
        quote: "Culture isn't what management says it is. It's what happens when they leave the room.",
        author: "-- Jamie Notter // Culture Hacker"
    },
    Catalyst: {
        status: "CATALYST STATUS: REACTION PRIMED",
        statusColor: "text-orange-500",
        statusBg: "bg-primary",
        tagline: "Be the spark that starts the reaction.",
        greeting: "Catalyst Alex, the organization is stagnant. It needs a spark. Today's focus: Radical Transparency.",
        primaryAction: "Log Reaction",
        secondaryAction: "Catalyst Tools",
        statsTitle: "Reaction Momentum",
        statsSub: "Spark Frequency",
        quote: "You are the accelerant. Without you, the potential energy of this team remains dormant.",
        author: "-- Jamie Notter // Chief Catalyst"
    },
    Agent: {
        status: "MISSION STATUS: ON TRACK",
        statusColor: "text-blue-500",
        statusBg: "bg-primary",
        tagline: "Work the system from within.",
        greeting: "Agent Alex, your directive is clear. Implement Radical Transparency protocols to align the team.",
        primaryAction: "File Report",
        secondaryAction: "Agency Resources",
        statsTitle: "Mission Progress",
        statsSub: "Protocol Adherence",
        quote: "Change is not an accident. It is a designed outcome of intentional leadership.",
        author: "-- Jamie Notter // Director of Change"
    }
  };

  const activeContent = persona ? content[persona] : content["Hacker"];

  // Fetch daily prompt from API (returns null if not authenticated)
  const { data: dailyPrompt, isLoading: promptLoading } = useQuery<{
    category: string;
    title: string;
    content: string;
    example: string;
  } | null>({
    queryKey: ["/api/daily-prompt"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  // Fallback content if no prompt loaded
  const dailyContent = dailyPrompt ? {
    type: categoryLabels[dailyPrompt.category] || "Daily Insight",
    icon: categoryIcons[dailyPrompt.category] || Eye,
    title: dailyPrompt.title,
    content: dailyPrompt.content,
    action: dailyPrompt.example,
  } : {
    type: "Pattern Spotting",
    icon: Eye,
    title: "The 'Meeting After the Meeting'",
    content: "Notice when the real decisions happen in the hallway or Slack DM after the formal meeting ends. This pattern reveals a lack of psychological safety in the formal space.",
    action: "Call it out: 'I sense we have more to say on this. Let's take 5 minutes to write down our real concerns anonymously.'"
  };

  return (
    <Layout>
      {/* Journal Cover Header */}
      <div className="relative overflow-hidden border-2 border-primary mb-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]" style={{ backgroundColor: '#171717' }}>
        <div className="absolute inset-0 z-0">
             <img src={heroBg} className="w-full h-full object-cover opacity-5 invert" alt="Background pattern" />
        </div>
        <div className="relative z-10 p-8 md:p-12 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.3em] mb-2" style={{ color: '#fbbf24' }}>Your Personal</p>
          <h1 className="font-mono text-4xl md:text-5xl font-bold mb-3 tracking-tight" style={{ color: '#ffffff' }}>Culture Field Guide</h1>
          <p className="text-lg max-w-xl mx-auto" style={{ color: '#cbd5e1' }}>
            Observe patterns. Run experiments. Change your workplace from the inside.{persona && (
              <span style={{ 
                color: persona === 'Hacker' ? '#22c55e' : persona === 'Catalyst' ? '#f97316' : '#3b82f6' 
              }}> {activeContent.tagline}</span>
            )}
          </p>
        </div>
      </div>

      {/* CTA for non-authenticated users */}
      {!isAuthenticated && (
        <div className="mb-8 border-2 border-primary bg-gradient-to-r from-amber-50 to-orange-50 p-6 md:p-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <div className="text-center mb-6">
            <h2 className="font-mono text-2xl font-bold text-primary mb-2">Start Your Free 14-Day Trial</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Get daily prompts, proven frameworks, and practical tools to change your workplace culture — no credit card required.
            </p>
            <p className="text-sm text-primary font-medium mt-2">
              Then just $19/month or $199/year
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="flex items-start gap-3 bg-white/60 p-4 border border-primary/20">
              <BookOpen className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-mono font-bold text-sm text-primary">Daily Field Notes</p>
                <p className="text-xs text-muted-foreground">Guided prompts to spot culture patterns</p>
              </div>
            </div>
            <div className="flex items-start gap-3 bg-white/60 p-4 border border-primary/20">
              <Target className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-mono font-bold text-sm text-primary">Change Toolkit</p>
                <p className="text-xs text-muted-foreground">Experiments & templates that work</p>
              </div>
            </div>
            <div className="flex items-start gap-3 bg-white/60 p-4 border border-primary/20">
              <TrendingUp className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-mono font-bold text-sm text-primary">Impact Tracker</p>
                <p className="text-xs text-muted-foreground">See your progress over time</p>
              </div>
            </div>
          </div>
          
          <div className="text-center">
            <Button 
              size="lg" 
              className="bg-primary text-secondary hover:bg-primary/90 rounded-none font-mono font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[1px] hover:shadow-none transition-all px-8"
              onClick={() => window.location.href = '/api/login'}
              data-testid="button-start-trial-hero"
            >
              Start Free Trial <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <p className="text-xs text-muted-foreground mt-3">No credit card required. Cancel anytime.</p>
          </div>
        </div>
      )}

      {/* Daily Insight */}
      <div className="relative overflow-hidden border border-primary bg-card text-card-foreground mb-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <div className="relative z-10 p-6 md:p-8">
          <div className={`inline-flex items-center gap-2 ${activeContent.statusBg} ${activeContent.statusColor} px-3 py-1 text-xs font-mono font-bold mb-4`}>
            <span className={`w-2 h-2 ${activeContent.statusColor} bg-current rounded-full animate-pulse`}></span>
            {activeContent.status}
          </div>
          
          <div className="mb-6">
              {promptLoading ? (
                <div className="flex items-center gap-2 py-8">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  <span className="font-mono text-sm text-muted-foreground">Loading today's insight...</span>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-2">
                      <dailyContent.icon className="h-5 w-5 text-primary" />
                      <span className="font-mono text-sm font-bold uppercase text-primary/70">{dailyContent.type}</span>
                  </div>
                  <h2 className="font-mono text-2xl md:text-3xl font-bold mb-4 leading-tight tracking-tighter">
                  {dailyContent.title}
                  </h2>
                  <p className="text-base text-muted-foreground mb-4 max-w-xl font-medium">
                  {dailyContent.content}
                  </p>
                  {dailyContent.action && (
                    <div className="bg-secondary/10 border-l-4 border-secondary p-4 mb-6">
                        <p className="font-bold text-primary text-sm font-mono uppercase mb-1">Try This:</p>
                        <p className="italic text-primary/80">{dailyContent.action}</p>
                    </div>
                  )}
                </>
              )}
          </div>

          <div className="flex flex-wrap gap-4">
            <Link href="/journal">
              <Button size="lg" className="bg-primary text-secondary hover:bg-primary/90 shadow-none border-2 border-transparent hover:border-secondary transition-all rounded-none font-bold">
                <Terminal className="mr-2 h-4 w-4" /> {activeContent.primaryAction}
              </Button>
            </Link>
            <Link href="/resources">
              <Button size="lg" variant="outline" className="bg-white border-2 border-primary text-primary hover:bg-muted rounded-none font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[1px] hover:shadow-none transition-all">
                {activeContent.secondaryAction}
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Stats Column */}
        <div className="space-y-6">
          <Card className="border-2 border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] bg-white rounded-none">
            <CardHeader className="pb-2 border-b border-dashed">
              <CardTitle className="font-mono text-lg uppercase tracking-wider flex items-center gap-2">
                <ShieldAlert className="h-4 w-4" /> {activeContent.statsTitle}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-4">
                <div className="flex justify-between text-xs font-mono font-bold uppercase">
                  <span>{activeContent.statsSub}</span>
                  <span className="bg-primary text-white px-1">80%</span>
                </div>
                <Progress value={80} className="h-4 rounded-none border border-primary bg-muted [&>div]:bg-primary" />
                
                <div className="flex justify-between text-xs font-mono font-bold uppercase pt-2">
                  <span>Patterns Spotted</span>
                  <span className="bg-secondary text-primary px-1">12</span>
                </div>
                <Progress value={66} className="h-4 rounded-none border border-primary bg-muted [&>div]:bg-secondary" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-muted border border-dashed border-primary/40 shadow-none rounded-none">
            <CardContent className="p-6">
              <div className="font-mono text-xs text-primary/60 mb-2 flex items-center gap-2">
                  <BrainCircuit className="h-3 w-3" />
                  :: MINDSET SHIFT ::
              </div>
              <p className="font-mono text-primary font-bold text-lg leading-relaxed">
                "{activeContent.quote}"
              </p>
              <p className="text-xs font-mono text-muted-foreground mt-4 block text-right">{activeContent.author}</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Feed Column */}
        <div className="md:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
             <h2 className="font-mono text-xl font-bold text-primary flex items-center gap-2">
               <span className="text-secondary">{">>"}</span> Active Experiments
             </h2>
          </div>
          
          <Link href="/tracker">
            <Card className="group hover:bg-slate-50 transition-all duration-300 border border-border shadow-sm rounded-none cursor-pointer">
              <div className="flex flex-col md:flex-row">
                <div className="w-1 bg-secondary md:w-1 shrink-0 h-1 md:h-auto" />
                <div className="p-6 flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-mono font-bold text-muted-foreground uppercase tracking-wider">Experiment #204 • In Progress</span>
                    <span className="bg-yellow-100 border border-yellow-600 text-yellow-700 text-[10px] font-mono uppercase px-2 py-1 font-bold">Running</span>
                  </div>
                  <h3 className="font-mono text-lg font-bold text-primary mb-2 group-hover:text-secondary-foreground transition-colors">
                    The "No Agenda, No Meeting" Policy
                  </h3>
                  <p className="text-muted-foreground line-clamp-2 mb-4 font-sans">
                    Declining all meetings without a clear purpose statement for one week to see if efficiency improves.
                  </p>
                  <span className="p-0 h-auto text-primary font-mono text-xs font-bold uppercase flex items-center gap-1" data-testid="button-update-status">
                    Update Status <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </Card>
          </Link>

          <Link href="/journal">
            <Card className="group hover:bg-slate-50 transition-all duration-300 border border-border shadow-sm rounded-none cursor-pointer">
              <div className="flex flex-col md:flex-row">
                <div className="w-1 bg-primary md:w-1 shrink-0 h-1 md:h-auto" />
                <div className="p-6 flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-mono font-bold text-muted-foreground uppercase tracking-wider">Reflection • Yesterday</span>
                    <span className="bg-green-100 border border-green-600 text-green-700 text-[10px] font-mono uppercase px-2 py-1 font-bold">Complete</span>
                  </div>
                  <h3 className="font-mono text-lg font-bold text-primary mb-2 group-hover:text-secondary-foreground transition-colors">
                    Analyzing the "Hero Complex"
                  </h3>
                  <p className="text-muted-foreground line-clamp-2 mb-4 font-sans">
                    Reflected on how we reward people for fixing fires they started, rather than preventing them.
                  </p>
                  <span className="p-0 h-auto text-primary font-mono text-xs font-bold uppercase flex items-center gap-1" data-testid="button-read-log">
                    Read Log <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </Card>
          </Link>

          <Link href="/journal">
            <Card className="border-2 border-dashed border-primary/20 bg-transparent hover:border-primary/50 hover:bg-white transition-all cursor-pointer flex items-center justify-center p-8 rounded-none group" data-testid="card-start-experiment">
              <div className="text-center">
                <div className="bg-white border border-primary p-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] w-fit mx-auto mb-3 group-hover:translate-y-[-2px] group-hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all">
                   <Zap className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-mono font-bold text-primary uppercase text-sm">Start New Experiment</h3>
              </div>
            </Card>
          </Link>
        </div>
      </div>
    </Layout>
  );
}
