import Layout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Area, AreaChart, CartesianGrid } from "recharts";
import { TrendingUp, Award, Target, Users, ChevronDown, ChevronUp, Loader2, AlertCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { format } from "date-fns";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface JournalEntry {
  id: number;
  date: string;
  words: string | null;
  actions: string | null;
  thoughts: string | null;
  stuff: string | null;
  notes: string | null;
  impactRating: number | null;
  peopleAffected: number | null;
  effortMinutes: number | null;
}

interface TrackerSummary {
  shiftScore: number;
  hacksLogged: number;
  currentStreak: number;
  peopleReached: number;
  recentEntries: JournalEntry[];
  weeklyActivity: { day: string; entries: number; avgImpact: number }[];
  consistencyData: { week: string; entries: number }[];
}

function MetricCard({ 
  icon: Icon, 
  label, 
  value, 
  description,
  entries 
}: { 
  icon: any;
  label: string;
  value: string | number;
  description: string;
  entries?: JournalEntry[];
}) {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="border-2 border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-none bg-white">
        <CollapsibleTrigger className="w-full text-left">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="bg-primary p-3 text-secondary">
                <Icon className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-muted-foreground font-bold font-mono uppercase">{label}</p>
                <h3 className="text-2xl font-bold text-primary font-mono" data-testid={`metric-${label.toLowerCase().replace(/\s/g, '-')}`}>{value}</h3>
              </div>
              {entries && entries.length > 0 && (
                <div className="text-muted-foreground">
                  {isOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                </div>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-2 font-mono">{description}</p>
          </CardContent>
        </CollapsibleTrigger>
        
        {entries && entries.length > 0 && (
          <CollapsibleContent>
            <div className="border-t-2 border-dashed border-primary bg-muted/30 p-4">
              <p className="text-xs font-mono font-bold uppercase text-muted-foreground mb-3">Recent contributions:</p>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {entries.slice(0, 5).map((entry) => (
                  <div key={entry.id} className="bg-white p-3 border border-primary/20">
                    <div className="flex justify-between items-start">
                      <p className="text-sm font-mono text-primary">
                        {format(new Date(entry.date), 'MMM d, yyyy')}
                      </p>
                      {entry.impactRating && (
                        <span className="text-xs bg-secondary text-primary px-2 py-0.5 font-mono font-bold">
                          Impact: {entry.impactRating}/5
                        </span>
                      )}
                    </div>
                    {entry.words && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{entry.words}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </CollapsibleContent>
        )}
      </Card>
    </Collapsible>
  );
}

export default function Tracker() {
  const { data: summary, isLoading, error } = useQuery<TrackerSummary>({
    queryKey: ['/api/tracker-summary'],
    retry: 1,
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  const hasData = summary && (summary.hacksLogged > 0 || summary.recentEntries.length > 0);
  
  const activityData = summary?.weeklyActivity.map(d => ({
    name: d.day,
    entries: d.entries,
    impact: d.avgImpact
  })) || [];

  const consistencyData = summary?.consistencyData.map(d => ({
    name: d.week,
    score: d.entries * 15 // Scale for visualization
  })) || [];

  return (
    <Layout>
      <div className="mb-8 border-b border-dashed pb-6">
        <h1 className="font-mono text-3xl font-bold text-primary mb-2">Impact Tracker</h1>
        <p className="text-muted-foreground font-mono text-sm">Track your culture change progress over time.</p>
      </div>

      {!hasData && (
        <Card className="border-2 border-dashed border-primary/50 bg-muted/20 mb-8">
          <CardContent className="p-8 text-center">
            <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-mono font-bold text-lg text-primary mb-2">No data yet</h3>
            <p className="text-muted-foreground font-mono text-sm max-w-md mx-auto">
              Start logging your field notes to see your impact metrics here. Each entry you save with an impact rating will contribute to your dashboard.
            </p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <MetricCard
          icon={TrendingUp}
          label="Shift Score"
          value={`${summary?.shiftScore || 0}/100`}
          description="Your average impact rating scaled to 100. Higher scores mean your interventions are making a bigger difference."
          entries={summary?.recentEntries.filter(e => e.impactRating && e.impactRating >= 3)}
        />
        
        <MetricCard
          icon={Award}
          label="Hacks Logged"
          value={summary?.hacksLogged || 0}
          description="Number of entries with meaningful impact (rating 3+) or linked experiments."
          entries={summary?.recentEntries.filter(e => e.impactRating && e.impactRating >= 3)}
        />

        <MetricCard
          icon={Target}
          label="Current Streak"
          value={`${summary?.currentStreak || 0} Days`}
          description="Consecutive days you've logged field notes. Consistency builds momentum."
          entries={summary?.recentEntries.slice(0, 5)}
        />

        <MetricCard
          icon={Users}
          label="People Reached"
          value={`~${summary?.peopleReached || 0}`}
          description="Estimated total number of people affected by your culture interventions."
          entries={summary?.recentEntries.filter(e => e.peopleAffected && e.peopleAffected > 0)}
        />
      </div>

      <Tabs defaultValue="activity" className="space-y-6">
        <TabsList className="bg-transparent p-0 gap-2 border-b border-primary w-full justify-start rounded-none h-auto">
          <TabsTrigger 
            value="activity" 
            className="rounded-none border-t-2 border-l-2 border-r-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-secondary font-mono font-bold uppercase"
            data-testid="tab-activity"
          >
            Activity Log
          </TabsTrigger>
          <TabsTrigger 
            value="consistency" 
            className="rounded-none border-t-2 border-l-2 border-r-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-secondary font-mono font-bold uppercase"
            data-testid="tab-consistency"
          >
            Growth Vector
          </TabsTrigger>
        </TabsList>

        <TabsContent value="activity" className="space-y-4 pt-4">
          <Card className="border-2 border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-none">
            <CardHeader>
              <CardTitle className="font-mono uppercase text-lg">Weekly Engagement</CardTitle>
              <CardDescription className="font-mono">
                <strong>What it shows:</strong> Daily journal entries (dark bars) and average impact rating (green bars) for the past 7 days.
                <br />
                <strong>Why it matters:</strong> Regular logging with high-impact observations creates a strong foundation for culture change.
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#000', fontFamily: 'monospace'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#000', fontFamily: 'monospace'}} />
                  <Tooltip 
                    contentStyle={{borderRadius: '0px', border: '2px solid black', boxShadow: '4px 4px 0px 0px rgba(0,0,0,1)'}}
                    cursor={{fill: 'rgba(0,0,0,0.05)'}}
                    formatter={(value: number, name: string) => [
                      value,
                      name === 'entries' ? 'Journal Entries' : 'Avg Impact (1-5)'
                    ]}
                  />
                  <Bar dataKey="entries" name="entries" fill="hsl(0 0% 9%)" />
                  <Bar dataKey="impact" name="impact" fill="hsl(84 100% 59%)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="consistency" className="space-y-4 pt-4">
          <Card className="border-2 border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-none">
            <CardHeader>
              <CardTitle className="font-mono uppercase text-lg">Growth Vector</CardTitle>
              <CardDescription className="font-mono">
                <strong>What it shows:</strong> Your weekly logging consistency over the past 4 weeks.
                <br />
                <strong>Why it matters:</strong> Sustained observation builds pattern recognition skills and compounds your influence over time.
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={consistencyData}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(84 100% 59%)" stopOpacity={0.5}/>
                      <stop offset="95%" stopColor="hsl(84 100% 59%)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#000', fontFamily: 'monospace'}} />
                  <YAxis axisLine={false} tickLine={false} domain={[0, 100]} tick={{fill: '#000', fontFamily: 'monospace'}} />
                  <Tooltip 
                    contentStyle={{borderRadius: '0px', border: '2px solid black', boxShadow: '4px 4px 0px 0px rgba(0,0,0,1)'}} 
                    formatter={(value: number) => [`${Math.round(value)}`, 'Activity Score']}
                  />
                  <Area type="monotone" dataKey="score" stroke="hsl(0 0% 9%)" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </Layout>
  );
}
