import { useQuery } from "@tanstack/react-query";
import Layout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, Users, Eye, TrendingUp, MousePointer, UserPlus } from "lucide-react";

interface AnalyticsSummary {
  totalPageViews: number;
  uniqueSessions: number;
  topPages: { page: string; count: number }[];
  recentEvents: {
    id: number;
    eventType: string;
    page: string | null;
    createdAt: string;
    userId: string | null;
  }[];
}

export default function Analytics() {
  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  const { data: summary, isLoading, error } = useQuery<AnalyticsSummary>({
    queryKey: ["/api/analytics/summary"],
    enabled: !!user,
    retry: false,
  });

  if (userLoading || isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        </div>
      </Layout>
    );
  }

  if (!user) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <BarChart3 className="h-16 w-16 mx-auto text-gray-400 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Login Required</h1>
          <p className="text-gray-600 mb-6">You need to be logged in to view analytics data.</p>
          <a 
            href="/api/login" 
            className="inline-flex items-center px-6 py-3 bg-primary text-white font-medium rounded-none hover:bg-primary/90"
          >
            Log In to View Analytics
          </a>
        </div>
      </Layout>
    );
  }

  const pageViewsToday = summary?.recentEvents?.filter(e => {
    const eventDate = new Date(e.createdAt);
    const today = new Date();
    return eventDate.toDateString() === today.toDateString() && e.eventType === 'page_view';
  }).length || 0;

  const signupsCount = summary?.recentEvents?.filter(e => e.userId !== null).length || 0;
  const uniqueLoggedInUsers = new Set(summary?.recentEvents?.filter(e => e.userId).map(e => e.userId)).size;

  const pageLabels: Record<string, string> = {
    '/': 'Home',
    '/dashboard': 'Dashboard',
    '/journal': 'Field Notes',
    '/tracker': 'Impact Tracker',
    '/deep-dive': 'Deep Dive',
    '/resources': 'Toolkit',
    '/library': 'Content Library',
    '/quiz': 'Persona Quiz',
    '/settings': 'Settings',
    '/saved': 'Saved Items',
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900" data-testid="text-analytics-title">
            Traffic Analytics
          </h1>
          <p className="text-gray-600 mt-2">
            See how visitors are interacting with your app
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card data-testid="card-total-pageviews">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Page Views</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary?.totalPageViews || 0}</div>
              <p className="text-xs text-muted-foreground">All time</p>
            </CardContent>
          </Card>

          <Card data-testid="card-unique-visitors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Unique Visitors</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary?.uniqueSessions || 0}</div>
              <p className="text-xs text-muted-foreground">By session</p>
            </CardContent>
          </Card>

          <Card data-testid="card-today-views">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Views</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pageViewsToday}</div>
              <p className="text-xs text-muted-foreground">Page views today</p>
            </CardContent>
          </Card>

          <Card data-testid="card-logged-in-users">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Logged In Users</CardTitle>
              <UserPlus className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{uniqueLoggedInUsers}</div>
              <p className="text-xs text-muted-foreground">Active users</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card data-testid="card-top-pages">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Top Pages
              </CardTitle>
            </CardHeader>
            <CardContent>
              {summary?.topPages && summary.topPages.length > 0 ? (
                <div className="space-y-3">
                  {summary.topPages.map((page, index) => (
                    <div key={page.page} className="flex items-center justify-between" data-testid={`row-page-${index}`}>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-gray-500 w-6">{index + 1}.</span>
                        <span className="text-sm font-medium">
                          {pageLabels[page.page] || page.page}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div 
                          className="h-2 bg-blue-500 rounded" 
                          style={{ 
                            width: `${Math.max(20, (page.count / (summary.topPages[0]?.count || 1)) * 100)}px` 
                          }}
                        />
                        <span className="text-sm text-gray-600 w-12 text-right">{page.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No page view data yet</p>
              )}
            </CardContent>
          </Card>

          <Card data-testid="card-recent-activity">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MousePointer className="h-5 w-5" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              {summary?.recentEvents && summary.recentEvents.length > 0 ? (
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {summary.recentEvents.slice(0, 20).map((event) => (
                    <div 
                      key={event.id} 
                      className="flex items-center justify-between text-sm py-1 border-b border-gray-100 last:border-0"
                      data-testid={`row-event-${event.id}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${event.userId ? 'bg-green-500' : 'bg-gray-400'}`} />
                        <span className="text-gray-700">
                          {pageLabels[event.page || ''] || event.page || 'Unknown'}
                        </span>
                      </div>
                      <span className="text-gray-400 text-xs">
                        {new Date(event.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No activity yet</p>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6" data-testid="card-conversion-funnel">
          <CardHeader>
            <CardTitle>Conversion Funnel</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{summary?.uniqueSessions || 0}</div>
                <div className="text-sm text-gray-600">Visitors</div>
              </div>
              <div className="text-gray-400">→</div>
              <div className="flex-1 text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{uniqueLoggedInUsers}</div>
                <div className="text-sm text-gray-600">Signed Up</div>
              </div>
              <div className="text-gray-400">→</div>
              <div className="flex-1 text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {summary?.uniqueSessions ? 
                    ((uniqueLoggedInUsers / summary.uniqueSessions) * 100).toFixed(1) : 0}%
                </div>
                <div className="text-sm text-gray-600">Conversion Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <p className="text-xs text-gray-400 mt-6 text-center">
          Analytics data updates in real-time as visitors browse your app
        </p>
      </div>
    </Layout>
  );
}
