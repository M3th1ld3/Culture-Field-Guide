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
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useQueryClient } from "@tanstack/react-query";

interface ToolkitItem {
  id: string;
  title: string;
  type: string;
  duration: string;
  category: string;
  icon: any;
  description: string;
  outcome: string;
  link?: string;
  downloadFile?: string;
}

export default function Resources() {
  const [isLoading, setIsLoading] = useState(false);
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const { data: subscriptionData } = useQuery({
    queryKey: ['/api/subscription'],
    enabled: isAuthenticated,
  });
  
  const subscriptionStatus = (subscriptionData as any)?.subscription?.status;
  const hasSubscription = subscriptionStatus === 'active' || subscriptionStatus === 'trialing';

  const handleStartTrial = async () => {
    if (!isAuthenticated) {
      window.location.href = '/api/login';
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetch('/api/start-trial', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (response.ok) {
        queryClient.invalidateQueries({ queryKey: ['/api/subscription'] });
      }
    } catch (error) {
      console.error("Trial start error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const trackToolkitAction = async (itemSlug: string, action: 'view' | 'click' | 'log') => {
    try {
      await fetch(`/api/toolkit/${itemSlug}/track`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
    } catch (error) {
      console.log('Tracking failed:', error);
    }
  };

  const handleAccessItem = async (item: ToolkitItem) => {
    trackToolkitAction(item.id, 'click');
    
    if (item.category === 'Experiment') {
      // Experiments go to Field Notes with a structured prompt
      const prompt = `## Experiment: ${item.title}\n\n**Duration:** ${item.duration}\n**Goal:** ${item.outcome}\n\n### Instructions:\n${item.description}\n\n---\n\n### My Observations:\n\n**Day 1:**\n`;
      localStorage.setItem('fieldnotes_prefill', prompt);
      setLocation('/journal');
    } else if (item.downloadFile) {
      // Items with downloadFile - trigger premium download
      window.open(`/api/download/premium/${item.downloadFile}`, '_blank');
    } else {
      // Templates and Diagnostics without downloadFile - request access (notify Jamie)
      try {
        await fetch('/api/toolkit/request-access', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ 
            itemId: item.id, 
            itemTitle: item.title,
            itemType: item.type 
          }),
        });
        alert(`Thanks! Jamie will send you the ${item.title} directly. Check your email soon.`);
      } catch (error) {
        console.error("Request failed:", error);
        alert("Something went wrong. Please try again.");
      }
    }
  };

  const handleLogToFieldNotes = (item: ToolkitItem) => {
    trackToolkitAction(item.id, 'log');
    const prompt = `I'm trying the "${item.title}" from the Toolkit.\n\nMy goal: ${item.outcome}\n\nWhat I observed:\n`;
    localStorage.setItem('fieldnotes_prefill', prompt);
    setLocation('/journal');
  };

  const experiments: ToolkitItem[] = [
    {
      id: "safe-space",
      title: "The 'Safe Space' Protocol",
      type: "Experiment",
      duration: "2 weeks",
      category: "Experiment",
      icon: FlaskConical,
      description: "A 2-minute meeting opening that invites dissenting opinions safely. Watch psychological safety increase in real-time.",
      outcome: "More honest conversations in your next 5 meetings",
      link: "/journal"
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
      link: "/journal"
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
      link: "/journal"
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
      link: "/journal"
    }
  ];

  const templates: ToolkitItem[] = [
    {
      id: "culture-playbook-101",
      title: "Culture Playbook 101",
      type: "Guide",
      duration: "PDF Download",
      category: "Template",
      icon: BookOpen,
      description: "Overview of the culture playbook model, complete with examples of plays. Learn the systems approach to culture change.",
      outcome: "Understand the playbook model for culture change",
      downloadFile: "culture-playbook-101.pdf"
    },
    {
      id: "playbook-design-template",
      title: "Playbook Design Template",
      type: "Template",
      duration: "Word Doc",
      category: "Template",
      icon: Layers,
      description: "The official template for designing Process, Structure, and Technology plays.",
      outcome: "Create your first play in less than 15 minutes",
      downloadFile: "playbook-design-template.docx"
    },
    {
      id: "raci-model-framework",
      title: "RACI Model Framework",
      type: "Guide",
      duration: "PDF Download",
      category: "Template",
      icon: Users,
      description: "Explanation of the RACI decision making roles which helps a LOT with cross-functional collaboration.",
      outcome: "Clarify who decides and who doesn't",
      downloadFile: "raci-model-framework.pdf"
    },
    {
      id: "culture-team-charter",
      title: "Culture Team Charter Template",
      type: "Template",
      duration: "Word Doc",
      category: "Template",
      icon: FileText,
      description: "Write up a charter that creates an internal team to lead your culture change efforts.",
      outcome: "Make culture work official!",
      downloadFile: "culture-team-charter-template.docx"
    },
    {
      id: "meeting-guide",
      title: "The 'Meeting After the Meeting' Guide",
      type: "Guide",
      duration: "5 min read",
      category: "Template",
      icon: Eye,
      description: "How to identify when psychological safety is missing from formal spaces.",
      outcome: "Spot hidden culture signals you've been missing"
    },
    {
      id: "wats-cheatsheet",
      title: "WATS Framework Deep Dive",
      type: "Reference",
      duration: "10 pages",
      category: "Template",
      icon: FileText,
      description: "Complete guide to Words, Actions, Thoughts, and Stuff with example observations and analysis techniques.",
      outcome: "Master the observation framework"
    },
    {
      id: "culture-playbook-workbook",
      title: "Culture Change Playbook",
      type: "Workbook",
      duration: "30 pages",
      category: "Template",
      icon: BookOpen,
      description: "Jamie Notter's complete workbook for planning and executing culture change initiatives.",
      outcome: "A complete roadmap for your culture transformation"
    }
  ];

  const diagnostics: ToolkitItem[] = [
    {
      id: "maturity-assessment",
      title: "Culture Management Maturity Model",
      type: "Diagnostic",
      duration: "PDF Download",
      category: "Diagnostic",
      icon: BookOpen,
      description: "Determine how mature your organization's culture operations are on the 6-level maturity scale.",
      outcome: "Know exactly where to start building capacity",
      downloadFile: "maturity-self-assessment.pdf"
    },
    {
      id: "hidden-patterns",
      title: "Hidden Culture Patterns Diagnostic",
      type: "Diagnostic",
      duration: "PDF Download",
      category: "Diagnostic",
      icon: BrainCircuit,
      description: "Uncover the 8 common culture patterns that could be messing with your success.",
      outcome: "Instantly prioritize your culture change efforts",
      downloadFile: "culture-patterns-self-assessment.pdf"
    },
    {
      id: "network-analysis",
      title: "Organizational Network Analysis",
      type: "Diagnostic",
      duration: "Template + Guide",
      category: "Diagnostic",
      icon: Users,
      description: "Map who actually influences decisions versus the org chart.",
      outcome: "Know who to align with for maximum impact"
    }
  ];

  const allItems = [...experiments, ...templates, ...diagnostics];

  const renderToolkitCard = (item: ToolkitItem) => (
    <Card 
      key={item.id} 
      className="flex flex-col border-2 border-primary/20 hover:border-primary shadow-none hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,0.8)] transition-all duration-200 group rounded-none bg-white"
      data-testid={`card-toolkit-${item.id}`}
    >
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start mb-2">
          <Badge 
            variant="secondary" 
            className="bg-primary text-secondary hover:bg-primary font-mono rounded-none uppercase text-[10px] tracking-wider flex items-center gap-1"
          >
            <item.icon className="h-3 w-3" />
            {item.type}
          </Badge>
          <span className="text-xs text-muted-foreground font-mono">{item.duration}</span>
        </div>
        <CardTitle className="font-mono text-lg leading-tight group-hover:text-primary transition-colors">
          {!hasSubscription && <Lock className="inline h-4 w-4 mr-2 text-muted-foreground" />}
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
      </CardContent>
      <CardFooter className="pt-0 flex flex-col gap-2">
        {hasSubscription ? (
          <div className="w-full space-y-2">
            <Button 
              className="w-full bg-primary hover:bg-primary/90 text-secondary rounded-none font-mono"
              onClick={() => handleAccessItem(item)}
              data-testid={`button-access-${item.id}`}
            >
              {item.downloadFile ? (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Download {item.type}
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Start {item.type}
                </>
              )}
            </Button>
            <Button 
              variant="outline"
              onClick={() => handleLogToFieldNotes(item)}
              className="w-full border-primary/30 text-primary hover:bg-primary/5 rounded-none font-mono text-xs"
              data-testid={`button-log-${item.id}`}
            >
              <PenLine className="mr-2 h-3 w-3" />
              Log to Field Notes
            </Button>
          </div>
        ) : item.category === 'Experiment' ? (
          <p className="text-xs text-muted-foreground text-center italic">
            Subscribe to start experiments
          </p>
        ) : (
          <Button 
            variant="outline"
            onClick={() => handleAccessItem(item)}
            className="w-full border-primary/30 text-primary hover:bg-primary/5 rounded-none font-mono text-xs"
            data-testid={`button-request-${item.id}`}
          >
            <ArrowRight className="mr-2 h-3 w-3" />
            Request Access
          </Button>
        )}
      </CardFooter>
    </Card>
  );

  return (
    <Layout>
      <div className="mb-8 border-b border-dashed pb-6">
        <h1 className="font-mono text-3xl font-bold text-primary mb-2">Change Toolkit</h1>
        <p className="text-muted-foreground text-sm max-w-2xl">
          {hasSubscription 
            ? "Your complete toolkit for driving culture change. Experiments, templates, and diagnostics to turn observations into action."
            : "Start your 14-day free trial to access all experiments, templates, and diagnostics."}
        </p>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-4 rounded-none border-2 border-primary bg-transparent h-auto p-0 mb-8">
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
        </TabsList>

        <TabsContent value="all" className="space-y-10">
          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-emerald-100 p-2 rounded-sm">
                <FlaskConical className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <h2 className="font-mono text-xl font-bold text-primary">Experiments</h2>
                <p className="text-xs text-muted-foreground">Proven culture shifts you can try this week</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {experiments.map(item => renderToolkitCard(item))}
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-amber-100 p-2 rounded-sm">
                <Layers className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <h2 className="font-mono text-xl font-bold text-primary">Templates & Guides</h2>
                <p className="text-xs text-muted-foreground">Professional frameworks and structured tools</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {templates.map(item => renderToolkitCard(item))}
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-purple-100 p-2 rounded-sm">
                <BrainCircuit className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <h2 className="font-mono text-xl font-bold text-primary">Diagnostics</h2>
                <p className="text-xs text-muted-foreground">Assessments that reveal where to focus</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {diagnostics.map(item => renderToolkitCard(item))}
            </div>
          </section>
        </TabsContent>

        <TabsContent value="experiments">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {experiments.map(item => renderToolkitCard(item))}
          </div>
        </TabsContent>

        <TabsContent value="templates">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {templates.map(item => renderToolkitCard(item))}
          </div>
        </TabsContent>

        <TabsContent value="diagnostics">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {diagnostics.map(item => renderToolkitCard(item))}
          </div>
        </TabsContent>
      </Tabs>

      {!hasSubscription && (
        <div className="mt-12 border-2 border-primary bg-primary/5 p-8 text-center">
          <Crown className="h-10 w-10 text-primary mx-auto mb-4" />
          <h3 className="font-mono text-xl font-bold text-primary mb-2">
            Unlock Your Full Toolkit
          </h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Start your 14-day free trial to access all experiments, templates, and diagnostics. No credit card required.
          </p>
          <Button
            onClick={handleStartTrial}
            disabled={isLoading}
            className="bg-primary hover:bg-primary/90 text-secondary rounded-none font-mono px-8"
            data-testid="button-start-trial-cta"
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            Start Free Trial
          </Button>
        </div>
      )}
    </Layout>
  );
}
