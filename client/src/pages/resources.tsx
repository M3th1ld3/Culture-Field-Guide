import { useState } from "react";
import { Link } from "wouter";
import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlayCircle, FileText, Download, Lock, FlaskConical, Eye, BrainCircuit, Zap, Layers, BookOpen, Loader2, ArrowRight } from "lucide-react";
import { redirectToCheckout, PRICE_IDS } from "@/lib/stripe";

export default function Resources() {
  const [isLoading, setIsLoading] = useState(false);

  const handleUnlock = async () => {
    setIsLoading(true);
    try {
      await redirectToCheckout(PRICE_IDS.monthly);
    } catch (error) {
      console.error("Checkout error:", error);
      setIsLoading(false);
    }
  };

  const resources = [
    {
      title: "Playbook Design Template",
      type: "Template",
      duration: "PDF",
      category: "Tools",
      icon: Layers,
      description: "The official template for designing Process, Structure, and Technology plays.",
      locked: false,
      link: "/library?category=micro_strategy"
    },
    {
      title: "The 'Meeting After the Meeting'",
      type: "Guide",
      duration: "5 min read",
      category: "Pattern Spotting",
      icon: Eye,
      description: "How to identify when psychological safety is missing from formal spaces.",
      locked: false,
      link: "/library?category=pattern"
    },
    {
      title: "Culture Maturity Assessment",
      type: "Diagnostic",
      duration: "10 min",
      category: "Assessment",
      icon: BookOpen,
      description: "Determine if your organization is Unintended, Designed, or Managed.",
      locked: true
    },
    {
      title: "The 'Safe Space' Protocol",
      type: "Tactic",
      duration: "Interactive",
      category: "Micro-Strategy",
      icon: Zap,
      description: "A 2-minute opening for meetings to invite dissenting opinions safely.",
      locked: true
    },
    {
      title: "Organizational Network Analysis",
      type: "Tool",
      duration: "Template",
      category: "Pattern Spotting",
      icon: Eye,
      description: "Map out who actually influences decisions versus the org chart.",
      locked: true
    },
    {
      title: "The 'Feedback Fast'",
      type: "Experiment",
      duration: "2 weeks",
      category: "Experiment Bank",
      icon: FlaskConical,
      description: "Stop giving feedback and start asking questions only. See what happens.",
      locked: true
    }
  ];

  return (
    <Layout>
      <div className="mb-8 border-b border-dashed pb-6">
        <h1 className="font-mono text-3xl font-bold text-primary mb-2">The Toolkit</h1>
        <p className="text-muted-foreground font-mono text-sm">Tools, templates, and guides for the modern workplace.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {resources.map((resource, i) => (
          <Card key={i} className="flex flex-col border-2 border-primary shadow-none hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all duration-200 group rounded-none bg-white">
            <CardHeader>
              <div className="flex justify-between items-start mb-2">
                <Badge variant="secondary" className="bg-primary text-secondary hover:bg-primary font-mono rounded-none uppercase text-[10px] tracking-wider flex items-center gap-1">
                  <resource.icon className="h-3 w-3" />
                  {resource.category}
                </Badge>
                <span className="text-xs text-muted-foreground font-mono font-bold">{resource.duration}</span>
              </div>
              <CardTitle className="font-mono text-lg leading-tight group-hover:text-primary transition-colors mt-2">
                {resource.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1">
              <CardDescription className="text-sm font-sans text-foreground/80">
                {resource.description}
              </CardDescription>
            </CardContent>
            <CardFooter className="pt-0">
              {resource.locked ? (
                <Button 
                  disabled={isLoading}
                  onClick={handleUnlock}
                  className="w-full bg-muted text-muted-foreground hover:bg-muted/80 hover:text-primary border border-transparent rounded-none font-mono transition-colors cursor-pointer"
                  data-testid={`button-resource-${i}`}
                >
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Lock className="mr-2 h-4 w-4" />
                  )}
                  Unlock Toolkit ($19/mo)
                </Button>
              ) : (
                <Link href={resource.link || "/library"} className="w-full">
                  <Button 
                    className="w-full bg-white border-2 border-primary hover:bg-primary hover:text-white text-primary rounded-none font-mono font-bold transition-colors"
                    data-testid={`button-resource-${i}`}
                  >
                    <ArrowRight className="mr-2 h-4 w-4" />
                    Access {resource.type}
                  </Button>
                </Link>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    </Layout>
  );
}
