import Layout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Line, LineChart, Area, AreaChart, CartesianGrid } from "recharts";
import { TrendingUp, Award, Target, Users, Terminal } from "lucide-react";

const activityData = [
  { name: "Mon", entries: 1, impact: 2 },
  { name: "Tue", entries: 1, impact: 3 },
  { name: "Wed", entries: 0, impact: 0 },
  { name: "Thu", entries: 1, impact: 4 },
  { name: "Fri", entries: 1, impact: 3 },
  { name: "Sat", entries: 0, impact: 1 },
  { name: "Sun", entries: 0, impact: 0 },
];

const consistencyData = [
  { name: "Week 1", score: 65 },
  { name: "Week 2", score: 72 },
  { name: "Week 3", score: 68 },
  { name: "Week 4", score: 85 },
];

export default function Tracker() {
  return (
    <Layout>
      <div className="mb-8 border-b border-dashed pb-6">
        <h1 className="font-mono text-3xl font-bold text-primary mb-2">Impact Tracker</h1>
        <p className="text-muted-foreground font-mono text-sm">Visualizing system infiltration and cultural shifts.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card className="border-2 border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-none bg-white">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-primary p-3 text-secondary">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-bold font-mono uppercase">Shift Score</p>
              <h3 className="text-2xl font-bold text-primary font-mono">85/100</h3>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-2 border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-none bg-white">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-primary p-3 text-secondary">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-bold font-mono uppercase">Hacks Logged</p>
              <h3 className="text-2xl font-bold text-primary font-mono">12</h3>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-none bg-white">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-primary p-3 text-secondary">
              <Target className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-bold font-mono uppercase">Current Streak</p>
              <h3 className="text-2xl font-bold text-primary font-mono">4 Days</h3>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-none bg-white">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-primary p-3 text-secondary">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-bold font-mono uppercase">Users Affected</p>
              <h3 className="text-2xl font-bold text-primary font-mono">~25</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="activity" className="space-y-6">
        <TabsList className="bg-transparent p-0 gap-2 border-b border-primary w-full justify-start rounded-none h-auto">
          <TabsTrigger 
            value="activity" 
            className="rounded-none border-t-2 border-l-2 border-r-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-secondary font-mono font-bold uppercase"
          >
            Activity Log
          </TabsTrigger>
          <TabsTrigger 
            value="consistency" 
            className="rounded-none border-t-2 border-l-2 border-r-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-secondary font-mono font-bold uppercase"
          >
            Growth Vector
          </TabsTrigger>
        </TabsList>

        <TabsContent value="activity" className="space-y-4 pt-4">
          <Card className="border-2 border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-none">
            <CardHeader>
              <CardTitle className="font-mono uppercase text-lg">Weekly Engagement</CardTitle>
              <CardDescription>Journal entries vs. Reported Impact</CardDescription>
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
                  />
                  <Bar dataKey="entries" name="Journal Entries" fill="hsl(0 0% 9%)" />
                  <Bar dataKey="impact" name="Impact Score" fill="hsl(84 100% 59%)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="consistency" className="space-y-4 pt-4">
          <Card className="border-2 border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-none">
            <CardHeader>
              <CardTitle className="font-mono uppercase text-lg">Growth Vector</CardTitle>
              <CardDescription>Consistency trajectory over time</CardDescription>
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
                  <Tooltip contentStyle={{borderRadius: '0px', border: '2px solid black', boxShadow: '4px 4px 0px 0px rgba(0,0,0,1)'}} />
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
