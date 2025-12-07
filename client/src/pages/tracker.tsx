import Layout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Line, LineChart, Area, AreaChart, CartesianGrid } from "recharts";
import { TrendingUp, Award, Target, Users } from "lucide-react";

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
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-primary mb-2">Success Tracker</h1>
        <p className="text-muted-foreground">Visualize your impact on the organization over time.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-secondary/10 p-3 rounded-full text-secondary">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Culture Shift Score</p>
              <h3 className="text-2xl font-bold text-primary">85/100</h3>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-accent/10 p-3 rounded-full text-accent">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Wins Logged</p>
              <h3 className="text-2xl font-bold text-primary">12</h3>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-blue-100 p-3 rounded-full text-blue-600">
              <Target className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Current Streak</p>
              <h3 className="text-2xl font-bold text-primary">4 Days</h3>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="bg-purple-100 p-3 rounded-full text-purple-600">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">People Impacted</p>
              <h3 className="text-2xl font-bold text-primary">~25</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="activity" className="space-y-6">
        <TabsList className="bg-muted/50 p-1">
          <TabsTrigger value="activity">Daily Activity</TabsTrigger>
          <TabsTrigger value="consistency">Consistency Trend</TabsTrigger>
        </TabsList>

        <TabsContent value="activity" className="space-y-4">
          <Card className="border-none shadow-md">
            <CardHeader>
              <CardTitle className="font-serif">Weekly Engagement</CardTitle>
              <CardDescription>Journal entries vs. Reported Impact</CardDescription>
            </CardHeader>
            <CardContent className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} />
                  <Tooltip 
                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                    cursor={{fill: 'transparent'}}
                  />
                  <Bar dataKey="entries" name="Journal Entries" fill="hsl(222 47% 20%)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="impact" name="Impact Score" fill="hsl(173 58% 39%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="consistency" className="space-y-4">
          <Card className="border-none shadow-md">
            <CardHeader>
              <CardTitle className="font-serif">Growth Trajectory</CardTitle>
              <CardDescription>How your consistency is improving over time</CardDescription>
            </CardHeader>
            <CardContent className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={consistencyData}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(173 58% 39%)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(173 58% 39%)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} domain={[0, 100]} />
                  <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                  <Area type="monotone" dataKey="score" stroke="hsl(173 58% 39%)" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </Layout>
  );
}
