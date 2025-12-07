import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, CheckCircle2, Terminal, ShieldAlert } from "lucide-react";
import heroBg from "@assets/generated_images/minimalist_abstract_pattern_representing_a_disruption_in_a_structured_system.png";
import { Link } from "wouter";

export default function Dashboard() {
  return (
    <Layout>
      {/* Hero / Welcome */}
      <div className="relative overflow-hidden border border-primary bg-card text-card-foreground mb-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <div className="absolute inset-0 z-0">
             <img src={heroBg} className="w-full h-full object-cover opacity-10 grayscale" alt="Background pattern" />
        </div>
        <div className="relative z-10 p-8 md:p-12 flex flex-col md:flex-row gap-8 items-start">
          <div className="max-w-2xl flex-1">
            <div className="inline-flex items-center gap-2 bg-primary text-secondary px-3 py-1 text-xs font-mono font-bold mb-4">
              <span className="w-2 h-2 bg-secondary rounded-full animate-pulse"></span>
              SYSTEM STATUS: DISRUPTION IN PROGRESS
            </div>
            <h1 className="font-mono text-4xl md:text-5xl font-bold mb-4 leading-tight tracking-tighter">
              Change the system from the inside.
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-lg font-medium">
              Agent Alex, your mission today is <strong className="text-primary bg-secondary/20 px-1">radical transparency</strong>. The corporate firewall is down. Time to act.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/journal">
                <Button size="lg" className="bg-primary text-secondary hover:bg-primary/90 shadow-none border-2 border-transparent hover:border-secondary transition-all rounded-none font-bold">
                  <Terminal className="mr-2 h-4 w-4" /> Initialize Daily Log
                </Button>
              </Link>
              <Link href="/resources">
                <Button size="lg" variant="outline" className="bg-white border-2 border-primary text-primary hover:bg-muted rounded-none font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[1px] hover:shadow-none transition-all">
                  View Exploit Kit
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Stats Column */}
        <div className="space-y-6">
          <Card className="border-2 border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] bg-white rounded-none">
            <CardHeader className="pb-2 border-b border-dashed">
              <CardTitle className="font-mono text-lg uppercase tracking-wider flex items-center gap-2">
                <ShieldAlert className="h-4 w-4" /> Infiltration Level
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-4">
                <div className="flex justify-between text-xs font-mono font-bold uppercase">
                  <span>Mission Consistency</span>
                  <span className="bg-primary text-white px-1">80%</span>
                </div>
                <Progress value={80} className="h-4 rounded-none border border-primary bg-muted [&>div]:bg-primary" />
                
                <div className="flex justify-between text-xs font-mono font-bold uppercase pt-2">
                  <span>Hacks Deployed</span>
                  <span className="bg-secondary text-primary px-1">2/3</span>
                </div>
                <Progress value={66} className="h-4 rounded-none border border-primary bg-muted [&>div]:bg-secondary" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-muted border border-dashed border-primary/40 shadow-none rounded-none">
            <CardContent className="p-6">
              <div className="font-mono text-xs text-primary/60 mb-2">:: MOTD ::</div>
              <p className="font-mono text-primary font-bold text-lg leading-relaxed">
                "Culture isn't what management says it is. It's what happens when they leave the room."
              </p>
              <p className="text-xs font-mono text-muted-foreground mt-4 block text-right">-- Jamie Notter // ROOT_USER</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Feed Column */}
        <div className="md:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
             <h2 className="font-mono text-xl font-bold text-primary flex items-center gap-2">
               <span className="text-secondary">>></span> Recent Operations
             </h2>
          </div>
          
          {[1, 2].map((i) => (
            <Card key={i} className="group hover:bg-slate-50 transition-all duration-300 border border-border shadow-sm rounded-none">
              <div className="flex flex-col md:flex-row">
                <div className="w-1 bg-primary md:w-1 shrink-0 h-1 md:h-auto" />
                <div className="p-6 flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-mono font-bold text-muted-foreground uppercase tracking-wider">Log Entry_00{i} • Yesterday</span>
                    <span className="bg-green-100 border border-green-600 text-green-700 text-[10px] font-mono uppercase px-2 py-1 font-bold">Success</span>
                  </div>
                  <h3 className="font-mono text-lg font-bold text-primary mb-2 group-hover:text-secondary-foreground transition-colors">
                    Addressed the silence in the marketing meeting
                  </h3>
                  <p className="text-muted-foreground line-clamp-2 mb-4 font-sans">
                    I noticed that no one was speaking up about the timeline risks. I used the "Safe Space" technique to invite dissenting opinions...
                  </p>
                  <Button variant="link" className="p-0 h-auto text-primary font-mono text-xs font-bold uppercase flex items-center gap-1 hover:no-underline hover:bg-secondary hover:px-1 transition-all">
                    Access File <ArrowRight className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}

          <Card className="border-2 border-dashed border-primary/20 bg-transparent hover:border-primary/50 hover:bg-white transition-all cursor-pointer flex items-center justify-center p-8 rounded-none group">
            <div className="text-center">
              <div className="bg-white border border-primary p-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] w-fit mx-auto mb-3 group-hover:translate-y-[-2px] group-hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all">
                 <CheckCircle2 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-mono font-bold text-primary uppercase text-sm">Log New Operation</h3>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
