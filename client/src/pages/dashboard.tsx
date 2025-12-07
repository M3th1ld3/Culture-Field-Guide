import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, CheckCircle2, Quote } from "lucide-react";
import heroBg from "@assets/generated_images/abstract_professional_background_pattern_with_teal_and_blue_fluid_shapes.png";
import { Link } from "wouter";

export default function Dashboard() {
  return (
    <Layout>
      {/* Hero / Welcome */}
      <div className="relative overflow-hidden rounded-3xl bg-primary text-primary-foreground mb-8 shadow-xl">
        <div className="absolute inset-0 opacity-20">
            <img src={heroBg} className="w-full h-full object-cover mix-blend-overlay" alt="Background pattern" />
        </div>
        <div className="relative z-10 p-8 md:p-12">
          <div className="max-w-2xl">
            <p className="text-secondary font-medium mb-2 uppercase tracking-wide text-sm">Daily Briefing</p>
            <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4 leading-tight">
              Change happens one conversation at a time.
            </h1>
            <p className="text-lg text-primary-foreground/80 mb-8 max-w-lg">
              Good morning, Alex. Your focus today is on <strong>radical transparency</strong>. Are you ready to shift the culture?
            </p>
            <div className="flex gap-4">
              <Link href="/journal">
                <Button size="lg" className="bg-accent hover:bg-accent/90 text-white border-none shadow-lg hover:shadow-xl transition-all">
                  Start Daily Journal
                </Button>
              </Link>
              <Link href="/resources">
                <Button size="lg" variant="outline" className="bg-transparent border-white/30 text-white hover:bg-white/10">
                  View Today's Prompt
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Stats Column */}
        <div className="space-y-6">
          <Card className="border-none shadow-md bg-white">
            <CardHeader>
              <CardTitle className="font-serif text-xl">Weekly Pulse</CardTitle>
              <CardDescription>Your consistency score</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between text-sm font-medium">
                  <span>Journal Entries</span>
                  <span className="text-secondary">4/5</span>
                </div>
                <Progress value={80} className="h-2 bg-muted [&>div]:bg-secondary" />
                
                <div className="flex justify-between text-sm font-medium pt-2">
                  <span>Culture Hacks</span>
                  <span className="text-accent">2/3</span>
                </div>
                <Progress value={66} className="h-2 bg-muted [&>div]:bg-accent" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-secondary/10 border-none shadow-none">
            <CardContent className="p-6 flex items-start gap-4">
              <Quote className="h-8 w-8 text-secondary shrink-0" />
              <div>
                <p className="italic text-primary font-medium text-lg leading-relaxed">
                  "Culture is not what you say, it's what you do when no one is looking."
                </p>
                <p className="text-sm text-muted-foreground mt-2">— Jamie Notter</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Feed Column */}
        <div className="md:col-span-2 space-y-6">
          <h2 className="font-serif text-2xl font-bold text-primary mb-4">Recent Shifts</h2>
          
          {[1, 2].map((i) => (
            <Card key={i} className="group hover:shadow-lg transition-all duration-300 border-none shadow-sm overflow-hidden">
              <div className="flex flex-col md:flex-row">
                <div className="w-2 bg-secondary md:w-2 shrink-0 h-2 md:h-auto" />
                <div className="p-6 flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Journal Entry • Yesterday</span>
                    <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-medium">Completed</span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-primary mb-2 group-hover:text-secondary transition-colors">
                    Addressed the silence in the marketing meeting
                  </h3>
                  <p className="text-muted-foreground line-clamp-2 mb-4">
                    I noticed that no one was speaking up about the timeline risks. I used the "Safe Space" technique to invite dissenting opinions...
                  </p>
                  <Button variant="link" className="p-0 h-auto text-secondary hover:text-primary font-semibold flex items-center gap-1">
                    Read Reflection <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}

          <Card className="border-dashed border-2 bg-muted/30 shadow-none hover:bg-muted/50 transition-colors cursor-pointer flex items-center justify-center p-8">
            <div className="text-center">
              <div className="bg-white p-3 rounded-full shadow-sm w-fit mx-auto mb-3">
                 <CheckCircle2 className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="font-medium text-muted-foreground">Log a new success story</h3>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
