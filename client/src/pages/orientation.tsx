import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Eye, RefreshCw, PenTool, LayoutDashboard, Target, Bell, Settings } from "lucide-react";
import { Link } from "wouter";
import { usePersona } from "@/hooks/use-persona";

export default function Orientation() {
  const { persona } = usePersona();

  const steps = [
    {
      icon: Eye,
      title: "1. Observe Patterns",
      desc: "Stop fixing. Start watching. Use the 'Field Journal' to log the difference between what your organization SAYS (Values) and what it DOES (Actions)."
    },
    {
      icon: RefreshCw,
      title: "2. Tweak the System",
      desc: "Don't launch a massive initiative. Run small, low-risk experiments (Tweaks) that disrupt the status quo without triggering the immune system—your organization's natural resistance to change."
    },
    {
      icon: Target,
      title: "3. Reinforce What Works",
      desc: "When a tweak creates a positive ripple, amplify it. When it fails, learn and pivot. Culture change is an iterative design process, not a mandate."
    }
  ];

  const mapItems = [
    {
      icon: LayoutDashboard,
      title: "Dashboard",
      desc: "Your daily hub for active experiments and status updates. You'll get a daily prompt to help you stay focused on what matters."
    },
    {
      icon: PenTool,
      title: "Field Journal",
      desc: "Your primary tool. Log observations using the WATS framework (Words, Actions, Thoughts, Stuff)."
    },
    {
      icon: Target,
      title: "Impact Tracker",
      desc: "Monitor your progress over time. See how small tweaks add up to big change."
    }
  ];

  return (
    <Layout>
      <div className="max-w-4xl mx-auto py-12">
        <div className="text-center mb-16">
          <h1 className="font-mono text-4xl md:text-5xl font-bold text-primary mb-6">Field Orientation</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Welcome to the team, fellow Culture {persona}. We're glad you're here. <br/>
            You don't need permission to change culture. You just need better data and smarter tools.
          </p>
        </div>

        {/* The Philosophy */}
        <div className="mb-16">
            <h2 className="font-mono text-2xl font-bold text-primary mb-8 border-b border-dashed pb-4">Operational Philosophy</h2>
            <div className="grid md:grid-cols-3 gap-8">
                {steps.map((step, i) => (
                    <div key={i} className="flex flex-col items-center text-center">
                        <div className="w-16 h-16 rounded-full bg-secondary/20 flex items-center justify-center mb-4 border-2 border-secondary text-primary">
                            <step.icon className="w-8 h-8" />
                        </div>
                        <h3 className="font-mono text-lg font-bold mb-2">{step.title}</h3>
                        <p className="text-muted-foreground text-sm leading-relaxed">{step.desc}</p>
                    </div>
                ))}
            </div>
        </div>

        {/* The Map */}
        <div className="mb-16">
            <h2 className="font-mono text-2xl font-bold text-primary mb-8 border-b border-dashed pb-4">System Map</h2>
            <div className="grid gap-4">
                {mapItems.map((item, i) => (
                    <Card key={i} className="border-l-4 border-l-primary rounded-none shadow-sm hover:bg-muted/30 transition-colors">
                        <CardContent className="p-6 flex items-start gap-4">
                            <div className="mt-1 bg-primary text-secondary p-2 rounded-sm">
                                <item.icon className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="font-mono font-bold text-lg">{item.title}</h3>
                                <p className="text-muted-foreground">{item.desc}</p>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
            
            {/* Notification Settings Note */}
            <div className="mt-6 p-4 bg-muted/50 border border-dashed border-primary/20 flex items-start gap-3">
                <Bell className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <p className="text-sm text-muted-foreground">
                    <strong className="text-foreground">Daily prompts</strong> will help keep you on track. You can adjust your notification preferences anytime in <Link href="/settings" className="text-primary underline underline-offset-2 hover:text-primary/80">Settings</Link>.
                </p>
            </div>
        </div>

        <div className="flex justify-center">
            <Link href="/journal">
                <Button size="lg" className="font-mono uppercase bg-primary text-secondary border-2 border-primary rounded-none shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[2px] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-primary/90 font-bold text-lg px-8 py-6" data-testid="button-start-mission">
                    Start Your Mission <ArrowRight className="ml-2 h-6 w-6" />
                </Button>
            </Link>
        </div>
      </div>
    </Layout>
  );
}
