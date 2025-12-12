import { useState } from "react";
import Layout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Lock, BookOpen, Layers, Target, ArrowRight, ExternalLink, Loader2, Lightbulb, Sparkles, Download } from "lucide-react";
import { redirectToCheckout, PRICE_IDS } from "@/lib/stripe";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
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
  const [downloadEmail, setDownloadEmail] = useState("");
  const [downloadFirstName, setDownloadFirstName] = useState("");
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const { toast } = useToast();

  const downloadMutation = useMutation({
    mutationFn: async ({ email, firstName }: { email: string; firstName: string }) => {
      const response = await apiRequest("POST", "/api/download/maturity-model", { email, firstName });
      return response.json();
    },
    onSuccess: (data) => {
      toast({ title: "Success!", description: "Your download is starting..." });
      setIsDownloadOpen(false);
      setDownloadEmail("");
      setDownloadFirstName("");
      // Trigger download
      window.open(data.downloadUrl, '_blank');
    },
    onError: () => {
      toast({ title: "Error", description: "Something went wrong. Please try again.", variant: "destructive" });
    },
  });

  const handleDownload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!downloadEmail.includes('@')) {
      toast({ title: "Invalid email", description: "Please enter a valid email address.", variant: "destructive" });
      return;
    }
    downloadMutation.mutate({ email: downloadEmail, firstName: downloadFirstName });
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
                <Link key={item.id} href="/library">
                  <Card className="border border-primary/30 hover:border-primary transition-all cursor-pointer bg-white h-full">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-2 mb-2">
                        <Lightbulb className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <h3 className="font-mono font-bold text-sm text-primary line-clamp-2">{item.title}</h3>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-3">{item.content}</p>
                    </CardContent>
                  </Card>
                </Link>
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
              </CardContent>
            </Card>
          </section>

          {/* Section 2: Maturity Model */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Layers className="h-6 w-6 text-primary" />
                <h2 className="text-2xl font-bold font-mono text-primary">The Maturity Model</h2>
              </div>
              <Dialog open={isDownloadOpen} onOpenChange={setIsDownloadOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="font-mono text-sm rounded-none border-primary" data-testid="button-download-whitepaper">
                    <Download className="h-4 w-4 mr-2" /> Download White Paper
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-none border-2 border-primary">
                  <DialogHeader>
                    <DialogTitle className="font-mono text-xl">Download: Culture Maturity Model</DialogTitle>
                    <DialogDescription>
                      Get Jamie Notter's complete white paper on professionalizing culture management with the 6-level maturity model.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleDownload} className="space-y-4 mt-4">
                    <div>
                      <Label htmlFor="firstName" className="font-mono text-sm">First Name (optional)</Label>
                      <Input 
                        id="firstName" 
                        value={downloadFirstName} 
                        onChange={(e) => setDownloadFirstName(e.target.value)}
                        placeholder="Jamie"
                        className="rounded-none mt-1"
                        data-testid="input-download-firstname"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email" className="font-mono text-sm">Email *</Label>
                      <Input 
                        id="email" 
                        type="email"
                        value={downloadEmail} 
                        onChange={(e) => setDownloadEmail(e.target.value)}
                        placeholder="you@company.com"
                        required
                        className="rounded-none mt-1"
                        data-testid="input-download-email"
                      />
                    </div>
                    <Button 
                      type="submit" 
                      className="w-full font-mono rounded-none"
                      disabled={downloadMutation.isPending}
                      data-testid="button-submit-download"
                    >
                      {downloadMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Download className="h-4 w-4 mr-2" />}
                      Get Free White Paper
                    </Button>
                    <p className="text-xs text-muted-foreground text-center">
                      We'll send occasional culture insights. Unsubscribe anytime.
                    </p>
                  </form>
                </DialogContent>
              </Dialog>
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
            
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border border-primary shadow-sm rounded-none">
                <CardHeader>
                  <CardTitle className="font-mono text-lg">Incomplete Innovation</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Committed to the <em>concept</em> of innovation (creativity, future focus) but lacking commitment to the <em>practices</em> (beta testing, failure tolerance).
                  </p>
                  <div className="bg-muted p-2 text-xs font-mono">
                    <strong>Symptom:</strong> Lots of brainstorming, zero shipping.
                  </div>
                </CardContent>
              </Card>

              <Card className="border border-dashed border-primary/40 bg-muted/20 rounded-none flex flex-col items-center justify-center p-8 text-center">
                <Lock className="h-8 w-8 text-muted-foreground mb-4" />
                <h3 className="font-bold font-mono text-lg mb-2">Unlock All 12 Patterns</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  Get the full <strong>Culture Change Toolkit</strong> including the "Hidden Patterns" report and diagnostic tool.
                </p>
                <div className="flex flex-col gap-3 w-full max-w-xs">
                  <Button 
                    className="w-full bg-primary text-secondary font-bold font-mono rounded-none uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-y-[1px]"
                    onClick={() => handleCheckout('monthly')}
                    disabled={isLoadingMonthly}
                    data-testid="button-checkout-monthly"
                  >
                    {isLoadingMonthly ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Start 14-Day Trial - $19/mo
                  </Button>
                  
                  <div className="text-center space-y-1">
                     <p className="text-[10px] text-muted-foreground font-mono uppercase">Cancel anytime</p>
                     <button 
                        onClick={() => handleCheckout('annual')}
                        disabled={isLoadingAnnual}
                        className="text-[10px] text-primary/60 hover:text-primary font-mono uppercase underline decoration-dashed underline-offset-2"
                        data-testid="button-checkout-annual"
                     >
                        {isLoadingAnnual ? "Processing..." : "Or pay annually ($199/yr) - Get 2 months free"}
                     </button>
                  </div>
                </div>
              </Card>
            </div>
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
