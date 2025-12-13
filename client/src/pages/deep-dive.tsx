import { useState } from "react";
import Layout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Lock, BookOpen, Layers, Target, ArrowRight, ExternalLink, Loader2, Lightbulb, Sparkles, Download, FileText, Crown, Zap } from "lucide-react";
import { redirectToCheckout, PRICE_IDS } from "@/lib/stripe";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import jamieHeadshot from "@/assets/jamie-headshot.jpg";

interface ContentItem {
  id: number;
  category: string;
  title: string;
  content: string;
  example: string | null;
}

export default function DeepDive() {
  const [isLoadingMonthly, setIsLoadingMonthly] = useState(false);
  const [isLoadingAnnual, setIsLoadingAnnual] = useState(false);
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();

  // Check if user has active subscription
  const { data: subscriptionData } = useQuery({
    queryKey: ['/api/subscription'],
    enabled: isAuthenticated,
  });
  
  const hasSubscription = (subscriptionData as any)?.subscription?.status === 'active';

  const handleDownload = (filename: string) => {
    if (!hasSubscription) {
      toast({ 
        title: "Premium Content", 
        description: "Subscribe to access full white papers and frameworks.",
        variant: "destructive" 
      });
      return;
    }
    window.open(`/api/download/premium/${filename}`, '_blank');
  };

  const { data: suggestedContent } = useQuery<{ data: ContentItem[] }>({
    queryKey: ['/api/content'],
    retry: 1,
  });

  // Get a variety of suggestions by sampling different categories
  const getSuggestions = () => {
    const items = suggestedContent?.data || [];
    if (items.length === 0) return [];
    
    // Group by category and pick one from each
    const byCategory: Record<string, ContentItem[]> = {};
    items.forEach(item => {
      if (!byCategory[item.category]) byCategory[item.category] = [];
      byCategory[item.category].push(item);
    });
    
    const categories = Object.keys(byCategory);
    const selected: ContentItem[] = [];
    
    // Pick one item from up to 3 different categories
    for (let i = 0; i < Math.min(3, categories.length); i++) {
      const cat = categories[i];
      const catItems = byCategory[cat];
      if (catItems.length > 0) {
        selected.push(catItems[Math.floor(Math.random() * catItems.length)]);
      }
    }
    
    return selected;
  };

  const handleCheckout = async (plan: 'monthly' | 'annual') => {
    const setLoading = plan === 'monthly' ? setIsLoadingMonthly : setIsLoadingAnnual;
    setLoading(true);
    try {
      await redirectToCheckout(plan === 'monthly' ? PRICE_IDS.monthly : PRICE_IDS.annual);
    } catch (error) {
      console.error("Checkout error:", error);
      setLoading(false);
    }
  };

  const suggestions = getSuggestions();

  return (
    <Layout>
      <div className="max-w-4xl mx-auto mb-12">
        <div className="mb-8 border-b border-primary/20 pb-6">
          <h1 className="font-mono text-3xl font-bold text-primary mb-2">Deep Dive: The Science</h1>
          <p className="text-muted-foreground font-mono text-sm">
            Core frameworks and methodologies from Jamie Notter's research.
          </p>
        </div>

        {/* Suggested Reading Section */}
        {suggestions.length > 0 && (
          <div className="mb-10 bg-secondary/10 border-2 border-secondary p-6">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="h-5 w-5 text-primary" />
              <h2 className="font-mono font-bold text-primary uppercase text-sm">Try These Next</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Based on your field notes, here are some strategies to explore:
            </p>
            <div className="grid md:grid-cols-3 gap-4">
              {suggestions.map((item) => (
                <Card 
                  key={item.id} 
                  className="border border-primary/30 hover:border-primary transition-all cursor-pointer bg-white h-full"
                  onClick={() => {
                    localStorage.setItem('fieldnotes_prefill', JSON.stringify({
                      title: item.title,
                      content: item.content,
                      source: 'deep-dive'
                    }));
                    window.location.href = '/journal';
                  }}
                  data-testid={`card-suggestion-${item.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-2 mb-2">
                      <Lightbulb className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <h3 className="font-mono font-bold text-sm text-primary line-clamp-2">{item.title}</h3>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-3">{item.content}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="mt-4 text-right">
              <Link href="/library">
                <Button variant="ghost" size="sm" className="font-mono text-xs" data-testid="link-view-library">
                  Browse full library <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </Link>
            </div>
          </div>
        )}

        <div className="space-y-12">
          {/* Section 1: Definition of Culture */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-bold font-mono text-primary">How Culture Really Works</h2>
            </div>
            <Card className="border-2 border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-none bg-white">
              <CardContent className="p-8">
                <blockquote className="text-xl font-medium leading-relaxed mb-6 border-l-4 border-secondary pl-4 italic">
                  "Organizational culture is the collection of <span className="text-secondary bg-primary px-1">words</span>, <span className="text-secondary bg-primary px-1">actions</span>, <span className="text-secondary bg-primary px-1">thoughts</span>, and <span className="text-secondary bg-primary px-1">stuff</span> that clarifies and reinforces what is truly valued inside an organization."
                </blockquote>
                
                <div className="grid md:grid-cols-2 gap-6 mt-8">
                  <div className="bg-muted/30 p-4 border border-dashed border-primary/30">
                    <h3 className="font-mono font-bold text-primary mb-2 flex items-center gap-2">
                      <span className="bg-primary text-secondary w-6 h-6 flex items-center justify-center rounded-full text-xs">W</span> 
                      Words
                    </h3>
                    <p className="text-sm text-muted-foreground">The language and stories used to communicate what the culture is. Avoid high-level metaphors like "we are a family" unless you want dysfunction.</p>
                  </div>
                  <div className="bg-muted/30 p-4 border border-dashed border-primary/30">
                    <h3 className="font-mono font-bold text-primary mb-2 flex items-center gap-2">
                      <span className="bg-primary text-secondary w-6 h-6 flex items-center justify-center rounded-full text-xs">A</span> 
                      Actions
                    </h3>
                    <p className="text-sm text-muted-foreground">Behaviors in the workplace. When behaviors differ from words, <strong className="text-primary">behaviors always win</strong>.</p>
                  </div>
                  <div className="bg-muted/30 p-4 border border-dashed border-primary/30">
                    <h3 className="font-mono font-bold text-primary mb-2 flex items-center gap-2">
                      <span className="bg-primary text-secondary w-6 h-6 flex items-center justify-center rounded-full text-xs">T</span> 
                      Thoughts
                    </h3>
                    <p className="text-sm text-muted-foreground">Deeper assumptions or beliefs about "why" we do things. Often unspoken and rarely challenged, but they drive behavior.</p>
                  </div>
                  <div className="bg-muted/30 p-4 border border-dashed border-primary/30">
                    <h3 className="font-mono font-bold text-primary mb-2 flex items-center gap-2">
                      <span className="bg-primary text-secondary w-6 h-6 flex items-center justify-center rounded-full text-xs">S</span> 
                      Stuff
                    </h3>
                    <p className="text-sm text-muted-foreground">Tangible aspects: office design, software, dress code. Your "stuff" makes a statement about what is valued.</p>
                  </div>
                </div>

                <div className="mt-8 p-4 bg-primary/5 border-l-4 border-primary">
                  <p className="text-sm font-medium text-primary mb-2">Key Insight</p>
                  <p className="text-sm text-muted-foreground">
                    Culture is not what's on your posters or in your handbook. It's what actually happens. When your stated values say "respect" but your top performer berates support staff without consequence, you've revealed what's truly valued: revenue over respect.
                  </p>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Section: Culture + Strategy */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Target className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-bold font-mono text-primary">Culture + Strategy</h2>
            </div>
            <Card className="border-2 border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-none bg-white">
              <CardContent className="p-8">
                <div className="mb-6">
                  <p className="text-lg text-muted-foreground leading-relaxed">
                    You've heard "culture eats strategy for breakfast." That's only half right. Culture <em>can</em> derail strategy, but a great culture can't fix a bad strategy either. <strong className="text-primary">Culture and strategy must be aligned.</strong>
                  </p>
                </div>

                <div className="bg-muted/30 p-6 border border-dashed border-primary/30 mb-6">
                  <h3 className="font-mono font-bold text-primary mb-3">The Zappos Example</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Zappos' legendary customer service culture wasn't an accident. In 2001, they made a <em>strategic</em> decision: go from $1M to $1B in sales in ten years by delivering WOW customer service. 
                  </p>
                  <p className="text-sm text-muted-foreground">
                    That's why every employee—regardless of job function—goes through customer service training and spends time on the phones. The culture directly serves the strategy.
                  </p>
                </div>

                <div className="bg-muted/30 p-6 border border-dashed border-primary/30">
                  <h3 className="font-mono font-bold text-primary mb-3">The Menlo Innovations Example</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    This software company uses pair programming and brings customers into their office regularly. These aren't feel-good policies—they're strategic moves that consistently bring success.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Their entire project management system is posted on the wall. Everyone can see everyone else's progress. Transparency isn't a value on a poster—it's how they make better software decisions "seven or eight moves out into the future."
                  </p>
                </div>

                <div className="mt-6 p-4 bg-secondary/20 border border-secondary">
                  <p className="text-sm font-medium text-primary">
                    Bottom line: If you make a major change to strategy, you'll also need to change culture to match. They're two sides of the same coin.
                  </p>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Section: Changing Culture From Any Level */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Zap className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-bold font-mono text-primary">Changing Culture From Any Level</h2>
            </div>
            <p className="mb-6 text-muted-foreground max-w-2xl">
              You don't need "Chief" or "VP" in your title to shape culture. Culture is brought to life by <em>everyone's</em> words, behaviors, and assumptions—not just leadership's.
            </p>
            
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border border-primary shadow-sm rounded-none">
                <CardHeader>
                  <CardTitle className="font-mono text-lg flex items-center gap-2">
                    <span className="bg-primary text-secondary w-6 h-6 flex items-center justify-center rounded-full text-xs">1</span>
                    Run Experiments
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Florence Nightingale said: <strong>"Proceed until apprehended."</strong> Don't wait for permission. Craft small experiments that produce measurable results quickly.
                  </p>
                  <div className="bg-muted p-3 text-xs">
                    <strong>Example:</strong> Start a weekly cross-functional troubleshooting meeting. When someone notices, show them the list of problems you've prevented. Leaders love results.
                  </div>
                </CardContent>
              </Card>

              <Card className="border border-primary shadow-sm rounded-none">
                <CardHeader>
                  <CardTitle className="font-mono text-lg flex items-center gap-2">
                    <span className="bg-primary text-secondary w-6 h-6 flex items-center justify-center rounded-full text-xs">2</span>
                    Make Culture Visible
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Many culture problems persist not because leaders don't "get it"—they simply <strong>don't see it</strong>. Your job: illuminate the bottlenecks.
                  </p>
                  <div className="bg-muted p-3 text-xs">
                    <strong>Example:</strong> Point out in team meetings that one department requires approval for cross-functional work while others don't. Make the pattern visible.
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="mt-6 p-4 bg-primary/5 border-l-4 border-primary">
              <p className="text-sm text-muted-foreground">
                <strong className="text-primary">Remember:</strong> The only thing you control is your own behavior. Concentrate on making culture visible and demonstrating the value of new approaches. That's how you change culture from any level.
              </p>
            </div>
          </section>

          {/* Section: The Playbook Method */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <FileText className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-bold font-mono text-primary">The Playbook Method</h2>
            </div>
            <p className="mb-6 text-muted-foreground max-w-2xl">
              Culture change isn't hard because people resist change. It's hard because we don't connect the dots clearly enough. Here's the three-step method:
            </p>
            
            <div className="space-y-4">
              <div className="flex items-start gap-4 p-6 border-2 border-primary bg-white">
                <div className="shrink-0 w-12 h-12 flex items-center justify-center font-mono font-bold text-xl bg-primary text-secondary">
                  1
                </div>
                <div>
                  <h3 className="font-bold text-lg font-mono text-primary">Define the Current State</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Don't skip this. You need credibility. When you accurately describe patterns people recognize as true, they're more willing to listen to what you say next.
                  </p>
                  <p className="text-xs text-muted-foreground mt-2 italic">
                    "We value innovation in concept, but we don't tolerate failure in practice."
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-6 border-2 border-primary/50 bg-white">
                <div className="shrink-0 w-12 h-12 flex items-center justify-center font-mono font-bold text-xl bg-primary/80 text-secondary">
                  2
                </div>
                <div>
                  <h3 className="font-bold text-lg font-mono text-primary">Show How It's Messing With Success</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Your current culture worked at some point—that's why it exists. Show what's different now. "What got you here won't get you there."
                  </p>
                  <p className="text-xs text-muted-foreground mt-2 italic">
                    "Our expert-based culture made sense when we were small. Now it creates bottlenecks and missed opportunities."
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-6 border-2 border-primary/30 bg-white">
                <div className="shrink-0 w-12 h-12 flex items-center justify-center font-mono font-bold text-xl bg-primary/60 text-secondary">
                  3
                </div>
                <div>
                  <h3 className="font-bold text-lg font-mono text-primary">Write and Run Your Plays</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Identify specific processes, structures, and behaviors to change. Each play should clearly address the pattern you identified and generate measurable results.
                  </p>
                  <p className="text-xs text-muted-foreground mt-2 italic">
                    "Add a 'heads up' Slack channel where people proactively raise issues that might impact other teams."
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-secondary/20 border border-secondary">
              <p className="text-sm text-muted-foreground">
                <strong className="text-primary">The COVID lesson:</strong> Organizations went 100% remote overnight after saying for years it was impossible. Why? Because the "why" was crystal clear—if we didn't, thousands would die. Your culture change needs that same clarity of purpose.
              </p>
            </div>
          </section>

          {/* Section 2: Maturity Model */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Layers className="h-6 w-6 text-primary" />
                <h2 className="text-2xl font-bold font-mono text-primary">The Maturity Model</h2>
              </div>
              {hasSubscription ? (
                <Button 
                  variant="outline" 
                  className="font-mono text-sm rounded-none border-primary" 
                  onClick={() => handleDownload('MaturityModel.pdf')}
                  data-testid="button-download-whitepaper"
                >
                  <Download className="h-4 w-4 mr-2" /> Download Full White Paper
                </Button>
              ) : (
                <Button 
                  variant="outline" 
                  className="font-mono text-sm rounded-none border-primary/50 hover:border-primary hover:bg-primary/5"
                  onClick={() => handleCheckout('monthly')}
                  disabled={isLoadingMonthly || isLoadingAnnual}
                  data-testid="button-download-whitepaper-locked"
                >
                  <Lock className="h-4 w-4 mr-2" /> 
                  {isLoadingMonthly ? 'Loading...' : 'Subscribe to Download White Paper'}
                </Button>
              )}
            </div>
            <p className="mb-6 text-muted-foreground max-w-2xl">
              Most organizations treat culture as "Unintended" (Level 0) or merely "Idealized" (Level 1). True high-performance cultures move to "Designed" (Level 2) and beyond.
            </p>
            
            <div className="space-y-4">
              {[
                { level: 0, name: "Unintended", desc: "Culture evolves organically. Driven by founders' defaults. Success is luck.", current: false },
                { level: 1, name: "Idealized", desc: "Values are documented (posters/slides), but often disconnected from reality.", current: false },
                { level: 2, name: "Designed", desc: "Specific processes (Plays) are changed to drive new behaviors. Budget is spent.", current: true },
                { level: 3, name: "Managed", desc: "Permanent infrastructure: Culture Project Managers, metrics, and ongoing review.", current: false },
                { level: 4, name: "Embedded", desc: "Culture is integrated into all HR and operational systems. It's how work gets done.", current: false },
                { level: 5, name: "Integrated", desc: "Culture is fully aligned with brand and customer experience. A competitive moat.", current: false },
              ].map((lvl) => (
                <div key={lvl.level} className={`flex items-start gap-4 p-4 border ${lvl.current ? 'border-2 border-primary bg-secondary/5 shadow-md' : 'border-border bg-white opacity-80'}`}>
                  <div className={`shrink-0 w-12 h-12 flex items-center justify-center font-mono font-bold text-xl ${lvl.current ? 'bg-primary text-secondary' : 'bg-muted text-muted-foreground'}`}>
                    {lvl.level}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg font-mono flex items-center gap-2">
                      {lvl.name}
                      {lvl.current && <Badge className="bg-secondary text-primary hover:bg-secondary">Target State</Badge>}
                    </h3>
                    <p className="text-sm text-muted-foreground">{lvl.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 3: Hidden Patterns (Upsell) */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Target className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-bold font-mono text-primary">Hidden Culture Patterns</h2>
            </div>
            <p className="mb-6 text-muted-foreground max-w-2xl">
              These patterns reveal the hidden dysfunctions that hold organizations back. A new pattern is featured each day.
            </p>
            
            <DailyPatternCard 
              hasSubscription={hasSubscription}
              isLoadingMonthly={isLoadingMonthly}
              isLoadingAnnual={isLoadingAnnual}
              onCheckout={handleCheckout}
            />
          </section>

          {/* Upsell / Coaching */}
          <section className="mt-16 bg-primary text-primary-foreground p-8 md:p-12 border-2 border-primary shadow-[8px_8px_0px_0px_rgba(0,0,0,0.2)]">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="flex-1">
                <h2 className="text-3xl font-mono font-bold mb-4 text-secondary">Need a Guide?</h2>
                <p className="text-lg mb-6 leading-relaxed opacity-90">
                  Reading the theory is one thing. Changing the culture of a complex organization is another. Jamie Notter works directly with leadership teams to move from <strong>Level 1 (Idealized)</strong> to <strong>Level 3 (Managed)</strong>.
                </p>
                <ul className="space-y-2 mb-8 font-mono text-sm">
                  <li className="flex items-center gap-2">
                    <ArrowRight className="h-4 w-4 text-secondary" /> Executive Strategy Sessions
                  </li>
                  <li className="flex items-center gap-2">
                    <ArrowRight className="h-4 w-4 text-secondary" /> "Hidden Patterns" Assessment
                  </li>
                  <li className="flex items-center gap-2">
                    <ArrowRight className="h-4 w-4 text-secondary" /> Culture Playbook Design
                  </li>
                </ul>
                <a href="https://jamienotter.com/#contact-jamie" target="_blank" rel="noopener noreferrer">
                  <Button size="lg" className="bg-secondary text-primary font-bold font-mono rounded-none uppercase w-full md:w-auto hover:bg-white transition-colors" data-testid="button-contact-jamie">
                    Contact Jamie Notter <ExternalLink className="ml-2 h-4 w-4" />
                  </Button>
                </a>
              </div>
              <div className="w-[150px] h-[150px] bg-white/10 flex items-center justify-center border-2 border-white/20 overflow-hidden rounded-full shrink-0">
                <img src={jamieHeadshot} alt="Jamie Notter" className="w-full h-full object-cover" />
              </div>
            </div>
          </section>
        </div>
      </div>
    </Layout>
  );
}

const CULTURE_PATTERNS = [
  {
    name: "Incomplete Innovation",
    description: "Committed to the concept of innovation (creativity, future focus) but lacking commitment to the practices (beta testing, failure tolerance).",
    symptom: "Lots of brainstorming, zero shipping."
  },
  {
    name: "Collaboration Theater",
    description: "Teamwork is celebrated in words, but individual heroics are rewarded. Cross-functional projects exist only on paper.",
    symptom: "Endless meetings about collaboration that produce nothing."
  },
  {
    name: "False Transparency",
    description: "Leadership claims open-door policies while information flows only downward. Questions are tolerated but never answered honestly.",
    symptom: "People learn important news from the grapevine first."
  },
  {
    name: "Performative Urgency",
    description: "Everything is marked urgent, but nothing actually ships faster. The culture confuses busyness with productivity.",
    symptom: "Fire drills every week, but the same problems persist for years."
  },
  {
    name: "Hierarchy Worship",
    description: "Decisions require approval from layers above, even when front-line employees have better information.",
    symptom: "Smart people waiting weeks for permission to do obvious things."
  },
  {
    name: "Risk Aversion Masquerading as Quality",
    description: "Excessive review processes branded as 'quality assurance' that actually protect decision-makers from accountability.",
    symptom: "Perfect proposals that never get approved."
  },
  {
    name: "Values-Reality Gap",
    description: "Core values are prominently displayed but regularly violated by leadership behavior without consequence.",
    symptom: "Cynical eye-rolls whenever values are mentioned."
  },
  {
    name: "Meeting Culture",
    description: "Work happens in meetings rather than between them. Calendar density is a status symbol.",
    symptom: "No time blocks available for actual work."
  },
  {
    name: "Feedback Void",
    description: "Annual reviews exist but real-time feedback is rare. People discover problems only during formal evaluations.",
    symptom: "Surprise negative reviews despite months of silence."
  },
  {
    name: "Silo Mentality",
    description: "Departments optimize for their own metrics at the expense of organizational outcomes. Information is hoarded.",
    symptom: "Duplicate projects discovered after months of parallel work."
  },
  {
    name: "Change Fatigue",
    description: "So many initiatives have failed that employees automatically assume new ones will too. Passive resistance is the norm.",
    symptom: "Enthusiastic launches followed by quiet abandonment."
  },
  {
    name: "Expertise Deference",
    description: "Tenure or credentials matter more than ideas. Junior employees with fresh perspectives are routinely dismissed.",
    symptom: "Good ideas dying because the wrong person suggested them."
  }
];

function DailyPatternCard({ 
  hasSubscription, 
  isLoadingMonthly, 
  isLoadingAnnual, 
  onCheckout 
}: { 
  hasSubscription: boolean;
  isLoadingMonthly: boolean;
  isLoadingAnnual: boolean;
  onCheckout: (plan: 'monthly' | 'annual') => void;
}) {
  const getDayOfYear = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 1);
    const diff = now.getTime() - start.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.floor(diff / oneDay);
  };
  
  const todayIndex = getDayOfYear() % CULTURE_PATTERNS.length;

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {CULTURE_PATTERNS.map((pattern, index) => {
          const isUnlocked = hasSubscription || index === todayIndex;
          const isTodaysFree = index === todayIndex && !hasSubscription;
          
          return (
            <Card 
              key={pattern.name}
              className={`rounded-none transition-all ${
                isUnlocked 
                  ? 'border-2 border-primary shadow-sm' 
                  : 'border border-dashed border-primary/30 bg-muted/10'
              }`}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className={`font-mono text-sm leading-tight ${!isUnlocked ? 'text-muted-foreground' : ''}`}>
                    {isUnlocked ? pattern.name : `Pattern ${index + 1}`}
                  </CardTitle>
                  {isTodaysFree && (
                    <Badge className="bg-secondary text-primary text-[9px] rounded-none shrink-0">
                      Today
                    </Badge>
                  )}
                  {!isUnlocked && (
                    <Lock className="h-4 w-4 text-muted-foreground shrink-0" />
                  )}
                  {hasSubscription && (
                    <Badge variant="outline" className="text-[9px] rounded-none shrink-0">
                      {index + 1}/12
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {isUnlocked ? (
                  <>
                    <p className="text-xs text-muted-foreground mb-3 line-clamp-3">
                      {pattern.description}
                    </p>
                    <div className="bg-muted p-2 text-[10px] font-mono">
                      <strong>Symptom:</strong> {pattern.symptom}
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-muted-foreground italic">
                    Subscribe to unlock this pattern, or check back when it's the daily free pattern.
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {!hasSubscription && (
        <Card className="border-2 border-primary bg-primary/5 rounded-none p-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <h3 className="font-bold font-mono text-lg mb-2">Unlock All 12 Patterns Instantly</h3>
              <p className="text-sm text-muted-foreground">
                Get the full <strong>Culture Change Toolkit</strong> including the "Hidden Patterns" report and diagnostic tool.
              </p>
            </div>
            <div className="flex flex-col gap-2 shrink-0">
              <Button 
                className="bg-primary text-secondary font-bold font-mono rounded-none uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-y-[1px]"
                onClick={() => onCheckout('monthly')}
                disabled={isLoadingMonthly}
                data-testid="button-checkout-monthly"
              >
                {isLoadingMonthly ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Start 14-Day Trial - $19/mo
              </Button>
              <button 
                onClick={() => onCheckout('annual')}
                disabled={isLoadingAnnual}
                className="text-[10px] text-primary/60 hover:text-primary font-mono uppercase underline decoration-dashed underline-offset-2 text-center"
                data-testid="button-checkout-annual"
              >
                {isLoadingAnnual ? "Processing..." : "Or $199/yr (2 months free)"}
              </button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
