import { useState } from "react";
import { Link, useLocation } from "wouter";
import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  PlayCircle, FileText, Download, Lock, FlaskConical, Eye, BrainCircuit, 
  Zap, Layers, BookOpen, Loader2, ArrowRight, PenLine, Target, 
  CheckCircle2, Users, Clock, Crown, Sparkles, ChevronRight
} from "lucide-react";
import { redirectToCheckout, PRICE_IDS } from "@/lib/stripe";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";

interface ToolkitItem {
  id: string;
  title: string;
  type: string;
  duration: string;
  category: string;
  icon: any;
  description: string;
  outcome: string;
  locked: boolean;
  link?: string;
  usersHelped?: number;
}

export default function Resources() {
  const [isLoading, setIsLoading] = useState(false);
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();

  const { data: subscriptionData } = useQuery({
    queryKey: ['/api/subscription'],
    enabled: isAuthenticated,
  });
  
  const hasSubscription = (subscriptionData as any)?.subscription?.status === 'active';

  const handleUnlock = async () => {
    setIsLoading(true);
    try {
      await redirectToCheckout(PRICE_IDS.monthly);
    } catch (error) {
      console.error("Checkout error:", error);
      setIsLoading(false);
    }
  };

  const handleLogToFieldNotes = (item: ToolkitItem) => {
    const prompt = `I'm trying the "${item.title}" from the Toolkit.\n\nMy goal: ${item.outcome}\n\nWhat I observed:\n`;
    localStorage.setItem('fieldnotes_prefill', prompt);
    setLocation('/journal');
  };

  // FREE: Experiments - actionable things users can try immediately
  const freeExperiments: ToolkitItem[] = [
    {
      id: "safe-space",
      title: "The 'Safe Space' Protocol",
      type: "Experiment",
      duration: "2 weeks",
      category: "Experiment",
      icon: FlaskConical,
      description: "A 2-minute meeting opening that invites dissenting opinions safely. Watch psychological safety increase in real-time.",
      outcome: "More honest conversations in your next 5 meetings",
      locked: false,
      link: "/journal",
      usersHelped: 312
    },
    {
      id: "feedback-fast",
      title: "The 'Feedback Fast'",
      type: "Experiment",
      duration: "2 weeks",
      category: "Experiment",
      icon: FlaskConical,
      description: "Stop giving feedback and start asking questions only. A powerful reset that transforms how your team communicates.",
      outcome: "Break the feedback loop that's not working",
      locked: false,
      link: "/journal",
      usersHelped: 203
    },
    {
      id: "decision-audit",
      title: "The Decision Audit",
      type: "Experiment",
      duration: "1 week",
      category: "Experiment",
      icon: Target,
      description: "Track every decision for a week: who made it, how, and what happened. Reveals the real decision culture.",
      outcome: "Concrete data on how decisions actually get made",
      locked: false,
      link: "/journal",
      usersHelped: 178
    },
    {
      id: "values-reality",
      title: "Values vs. Reality Check",
      type: "Experiment",
      duration: "1 week",
      category: "Experiment",
      icon: Eye,
      description: "Compare stated values to observed behaviors. Document the gaps. Build the case for change.",
      outcome: "Evidence-based insights for leadership conversations",
      locked: false,
      link: "/journal",
      usersHelped: 234
    }
  ];

  // PREMIUM: Templates - structured tools and frameworks
  const premiumTemplates: ToolkitItem[] = [
    {
      id: "playbook-template",
      title: "Playbook Design Template",
      type: "Template",
      duration: "PDF Download",
      category: "Template",
      icon: Layers,
      description: "The official template for designing Process, Structure, and Technology plays. Used by culture consultants worldwide.",
      outcome: "Create your first culture play in under 30 minutes",
      locked: true,
      usersHelped: 421
    },
    {
      id: "meeting-guide",
      title: "The 'Meeting After the Meeting' Guide",
      type: "Guide",
      duration: "5 min read",
      category: "Template",
      icon: Eye,
      description: "How to identify when psychological safety is missing from formal spaces. Includes intervention scripts.",
      outcome: "Spot hidden culture signals you've been missing",
      locked: true,
      usersHelped: 287
    },
    {
      id: "wats-cheatsheet",
      title: "WATS Framework Deep Dive",
      type: "Reference",
      duration: "10 pages",
      category: "Template",
      icon: FileText,
      description: "Complete guide to Words, Actions, Thoughts, and Stuff with 50+ example observations and analysis techniques.",
      outcome: "Master the observation framework professionals use",
      locked: true,
      usersHelped: 356
    },
    {
      id: "culture-playbook",
      title: "Culture Change Playbook",
      type: "Workbook",
      duration: "30 pages",
      category: "Template",
      icon: BookOpen,
      description: "Jamie Notter's complete workbook for planning and executing culture change initiatives. Step-by-step guidance.",
      outcome: "A complete roadmap for your culture transformation",
      locked: true,
      usersHelped: 189
    }
  ];

  // PREMIUM: Diagnostics - assessments that reveal insights
  const premiumDiagnostics: ToolkitItem[] = [
    {
      id: "maturity-assessment",
      title: "Culture Maturity Assessment",
      type: "Diagnostic",
      duration: "10 min",
      category: "Diagnostic",
      icon: BookOpen,
      description: "Determine where your organization sits on the 6-level maturity scale. Get personalized recommendations for your next move.",
      outcome: "Know exactly where to focus your culture change efforts",
      locked: true,
      usersHelped: 247
    },
    {
      id: "hidden-patterns",
      title: "Hidden Patterns Diagnostic",
      type: "Diagnostic",
      duration: "15 min",
      category: "Diagnostic",
      icon: BrainCircuit,
      description: "Uncover the 12 common culture patterns that silently undermine organizations. Which ones are affecting yours?",
      outcome: "Identify the invisible forces blocking change",
      locked: true,
      usersHelped: 189
    },
    {
      id: "network-analysis",
      title: "Organizational Network Analysis",
      type: "Diagnostic",
      duration: "Template + Guide",
      category: "Diagnostic",
      icon: Users,
      description: "Map who actually influences decisions versus the org chart. Find the hidden power centers.",
      outcome: "Know who to align with for maximum impact",
      locked: true,
      usersHelped: 156
    }
  ];

  const renderToolkitCard = (item: ToolkitItem, showLogButton = true) => (
    <Card 
      key={item.id} 
      className="flex flex-col border-2 border-primary/20 hover:border-primary shadow-none hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,0.8)] transition-all duration-200 group rounded-none bg-white"
      data-testid={`card-toolkit-${item.id}`}
    >
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start mb-2">
          <Badge 
            variant="secondary" 
            className={`${item.locked ? 'bg-amber-100 text-amber-800' : 'bg-primary text-secondary'} hover:bg-primary font-mono rounded-none uppercase text-[10px] tracking-wider flex items-center gap-1`}
          >
            <item.icon className="h-3 w-3" />
            {item.type}
          </Badge>
          <span className="text-xs text-muted-foreground font-mono">{item.duration}</span>
        </div>
        <CardTitle className="font-mono text-lg leading-tight group-hover:text-primary transition-colors">
          {item.locked && <Lock className="inline h-4 w-4 mr-2 text-amber-600" />}
          {item.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 space-y-3">
        <CardDescription className="text-sm text-foreground/80">
          {item.description}
        </CardDescription>
        <div className="bg-emerald-50 border border-emerald-200 p-2 rounded-sm">
          <p className="text-xs font-medium text-emerald-800 flex items-start gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            <span>{item.outcome}</span>
          </p>
        </div>
        {item.usersHelped && (
          <p className="text-[10px] text-muted-foreground font-mono flex items-center gap-1">
            <Users className="h-3 w-3" />
            {item.usersHelped} people have used this
          </p>
        )}
      </CardContent>
      <CardFooter className="pt-0 flex flex-col gap-2">
        {item.locked && !hasSubscription ? (
          <Button 
            disabled={isLoading}
            onClick={handleUnlock}
            className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white border-none rounded-none font-mono transition-colors"
            data-testid={`button-unlock-${item.id}`}
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Crown className="mr-2 h-4 w-4" />
            )}
            Unlock with Premium
          </Button>
        ) : item.locked && hasSubscription ? (
          <div className="w-full space-y-2">
            <Button 
              className="w-full bg-primary hover:bg-primary/90 text-secondary rounded-none font-mono"
              data-testid={`button-access-${item.id}`}
            >
              <Sparkles className="mr-2 h-4 w-4" />
              Start {item.type}
            </Button>
            {showLogButton && (
              <Button 
                variant="outline"
                onClick={() => handleLogToFieldNotes(item)}
                className="w-full border-primary/30 text-primary hover:bg-primary/5 rounded-none font-mono text-xs"
                data-testid={`button-log-${item.id}`}
              >
                <PenLine className="mr-2 h-3 w-3" />
                Log to Field Notes
              </Button>
            )}
          </div>
        ) : (
          <div className="w-full space-y-2">
            <Link href={item.link || "/library"} className="w-full block">
              <Button 
                className="w-full bg-white border-2 border-primary hover:bg-primary hover:text-white text-primary rounded-none font-mono font-bold transition-colors"
                data-testid={`button-access-${item.id}`}
              >
                <ArrowRight className="mr-2 h-4 w-4" />
                Access {item.type}
              </Button>
            </Link>
            {showLogButton && (
              <Button 
                variant="ghost"
                onClick={() => handleLogToFieldNotes(item)}
                className="w-full text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-none font-mono text-xs"
                data-testid={`button-log-${item.id}`}
              >
                <PenLine className="mr-2 h-3 w-3" />
                Log to Field Notes
              </Button>
            )}
          </div>
        )}
      </CardFooter>
    </Card>
  );

  return (
    <Layout>
      <div className="mb-8 border-b border-dashed pb-6">
        <h1 className="font-mono text-3xl font-bold text-primary mb-2">Change Toolkit</h1>
        <p className="text-muted-foreground text-sm max-w-2xl">
          Practical tools to turn your observations into action. Start with free quick-wins, then unlock premium diagnostics and experiments when you're ready to go deeper.
        </p>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-5 rounded-none border-2 border-primary bg-transparent h-auto p-0 mb-8">
          <TabsTrigger 
            value="all" 
            className="rounded-none font-mono text-xs py-3 data-[state=active]:bg-primary data-[state=active]:text-secondary"
            data-testid="tab-all"
          >
            All
          </TabsTrigger>
          <TabsTrigger 
            value="experiments" 
            className="rounded-none font-mono text-xs py-3 data-[state=active]:bg-primary data-[state=active]:text-secondary"
            data-testid="tab-experiments"
          >
            Experiments
          </TabsTrigger>
          <TabsTrigger 
            value="templates" 
            className="rounded-none font-mono text-xs py-3 data-[state=active]:bg-primary data-[state=active]:text-secondary"
            data-testid="tab-templates"
          >
            Templates
          </TabsTrigger>
          <TabsTrigger 
            value="diagnostics" 
            className="rounded-none font-mono text-xs py-3 data-[state=active]:bg-primary data-[state=active]:text-secondary"
            data-testid="tab-diagnostics"
          >
            Diagnostics
          </TabsTrigger>
          <TabsTrigger 
            value="free" 
            className="rounded-none font-mono text-xs py-3 data-[state=active]:bg-primary data-[state=active]:text-secondary"
            data-testid="tab-free"
          >
            Free Only
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-10">
          {/* Free Experiments Section */}
          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-emerald-100 p-2 rounded-sm">
                <FlaskConical className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <h2 className="font-mono text-xl font-bold text-primary">Experiments</h2>
                <p className="text-xs text-muted-foreground">Try these proven culture shifts - no subscription required</p>
              </div>
              <Badge className="bg-emerald-100 text-emerald-800 font-mono rounded-none ml-auto">
                Free
              </Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {freeExperiments.map(item => renderToolkitCard(item))}
            </div>
          </section>

          {/* Premium Templates Section */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-amber-100 p-2 rounded-sm">
                  <Layers className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <h2 className="font-mono text-xl font-bold text-primary">Templates & Guides</h2>
                  <p className="text-xs text-muted-foreground">Professional frameworks and structured tools</p>
                </div>
              </div>
              {!hasSubscription && (
                <Badge className="bg-amber-100 text-amber-800 font-mono rounded-none">
                  <Crown className="h-3 w-3 mr-1" /> Premium
                </Badge>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {premiumTemplates.map(item => renderToolkitCard(item))}
            </div>
          </section>

          {/* Premium Diagnostics Section */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-purple-100 p-2 rounded-sm">
                  <BrainCircuit className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <h2 className="font-mono text-xl font-bold text-primary">Diagnostics</h2>
                  <p className="text-xs text-muted-foreground">Assessments that reveal where to focus</p>
                </div>
              </div>
              {!hasSubscription && (
                <Badge className="bg-amber-100 text-amber-800 font-mono rounded-none">
                  <Crown className="h-3 w-3 mr-1" /> Premium
                </Badge>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {premiumDiagnostics.map(item => renderToolkitCard(item))}
            </div>
          </section>
        </TabsContent>

        <TabsContent value="free">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {freeExperiments.map(item => renderToolkitCard(item))}
          </div>
        </TabsContent>

        <TabsContent value="diagnostics">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {premiumDiagnostics.map(item => renderToolkitCard(item))}
          </div>
        </TabsContent>

        <TabsContent value="templates">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {premiumTemplates.map(item => renderToolkitCard(item))}
          </div>
        </TabsContent>

        <TabsContent value="experiments">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {freeExperiments.map(item => renderToolkitCard(item))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Subscribe CTA for non-subscribers */}
      {!hasSubscription && (
        <section className="mt-12 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground p-8 border-2 border-primary">
          <div className="max-w-2xl mx-auto text-center">
            <Crown className="h-10 w-10 mx-auto mb-4 text-secondary" />
            <h2 className="text-2xl font-mono font-bold mb-3 text-secondary">
              Unlock the Full Toolkit
            </h2>
            <p className="text-sm opacity-90 mb-6">
              Get access to all diagnostics, experiments, and premium content. Join hundreds of culture change agents who are making real impact.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button 
                onClick={handleUnlock}
                disabled={isLoading}
                size="lg"
                className="bg-secondary text-primary hover:bg-white font-mono font-bold rounded-none"
                data-testid="button-subscribe-cta"
              >
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                Start Free Trial - $19/mo
              </Button>
              <Button 
                variant="outline"
                size="lg"
                className="border-secondary text-secondary hover:bg-secondary/10 font-mono rounded-none"
                onClick={() => setLocation('/deep-dive')}
                data-testid="button-learn-more"
              >
                Learn More <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
            <p className="text-[10px] mt-4 opacity-70 font-mono">
              Cancel anytime. 14-day free trial included.
            </p>
          </div>
        </section>
      )}
    </Layout>
  );
}
