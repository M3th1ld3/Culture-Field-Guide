import { useState } from "react";
import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Bell, Mail, Clock, CreditCard, User, BarChart3 } from "lucide-react";
import { Link } from "wouter";
import { usePersona } from "@/hooks/use-persona";
import { redirectToCustomerPortal, redirectToCheckout, PRICE_IDS } from "@/lib/stripe";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";

export default function Settings() {
  const { persona } = usePersona();
  const [dailyPrompts, setDailyPrompts] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [promptTime, setPromptTime] = useState("09:00");
  const [isManagingSubscription, setIsManagingSubscription] = useState(false);
  const { toast } = useToast();

  const { data: subscriptionData } = useQuery({
    queryKey: ["/api/subscription"],
    queryFn: async () => {
      const res = await fetch("/api/subscription", { credentials: "include" });
      if (!res.ok) return null;
      return res.json();
    },
  });

  const isTrialing = subscriptionData?.trialInfo?.isTrialing;
  const hasActiveSubscription = subscriptionData?.isSubscribed && !isTrialing;

  const handleManageSubscription = async () => {
    setIsManagingSubscription(true);
    try {
      await redirectToCustomerPortal();
    } catch (error: any) {
      console.error("Error opening customer portal:", error);
      if (error?.message?.includes("400") || error?.message?.includes("No subscription")) {
        toast({
          title: "No active subscription",
          description: "Subscribe to a plan first to manage your billing.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Unable to open billing portal. Please try again.",
          variant: "destructive",
        });
      }
      setIsManagingSubscription(false);
    }
  };

  const handleSubscribe = async () => {
    setIsManagingSubscription(true);
    try {
      await redirectToCheckout(PRICE_IDS.monthly);
    } catch (error: any) {
      console.error("Error starting checkout:", error);
      toast({
        title: "Error",
        description: error?.message || "Unable to start checkout. Please try again.",
        variant: "destructive",
      });
      setIsManagingSubscription(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto py-12">
        <h1 className="font-mono text-3xl font-bold text-primary mb-2">Settings</h1>
        <p className="text-muted-foreground mb-8">Manage your preferences and account</p>

        <div className="space-y-6">
          {/* How It Works */}
          <Card className="border-2 border-primary/10 rounded-none shadow-sm bg-slate-50">
            <CardHeader>
              <CardTitle className="font-mono text-lg">How Culture Field Guide Works</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>
                <strong className="text-primary">Logging in</strong> creates your free account and saves your progress, journal entries, and preferences. You can log in anytime without paying.
              </p>
              <p>
                <strong className="text-primary">Subscribing</strong> unlocks premium content including downloadable templates, diagnostic tools, and the full Content Library. Start with a 14-day free trial — no credit card required.
              </p>
            </CardContent>
          </Card>

          {/* Profile */}
          <Card className="border-2 border-primary/10 rounded-none shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-primary" />
                <CardTitle className="font-mono text-lg">Profile</CardTitle>
              </div>
              <CardDescription>Your account information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-sm">
                <span className="text-sm text-muted-foreground">Current Persona</span>
                <span className="font-mono font-bold text-primary">{persona || "Not set"}</span>
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card className="border-2 border-primary/10 rounded-none shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Bell className="h-5 w-5 text-primary" />
                <CardTitle className="font-mono text-lg">Notifications</CardTitle>
              </div>
              <CardDescription>Choose when and how you want to be reminded</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="daily-prompts" className="font-medium">Daily Prompts</Label>
                  <p className="text-sm text-muted-foreground">Get a daily reminder to log your observations</p>
                </div>
                <Switch 
                  id="daily-prompts" 
                  checked={dailyPrompts} 
                  onCheckedChange={setDailyPrompts}
                  data-testid="switch-daily-prompts"
                />
              </div>

              {dailyPrompts && (
                <div className="flex items-center justify-between pl-4 border-l-2 border-primary/20">
                  <div className="space-y-0.5">
                    <Label htmlFor="prompt-time" className="font-medium flex items-center gap-2">
                      <Clock className="h-4 w-4" /> Prompt Time
                    </Label>
                    <p className="text-sm text-muted-foreground">When should we send your daily prompt?</p>
                  </div>
                  <input 
                    type="time" 
                    id="prompt-time"
                    value={promptTime}
                    onChange={(e) => setPromptTime(e.target.value)}
                    className="border border-primary/20 rounded-sm px-3 py-2 text-sm font-mono"
                    data-testid="input-prompt-time"
                  />
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="weekly-digest" className="font-medium flex items-center gap-2">
                    <Mail className="h-4 w-4" /> Weekly Digest
                  </Label>
                  <p className="text-sm text-muted-foreground">Receive a weekly summary of your progress</p>
                </div>
                <Switch 
                  id="weekly-digest" 
                  checked={weeklyDigest} 
                  onCheckedChange={setWeeklyDigest}
                  data-testid="switch-weekly-digest"
                />
              </div>
            </CardContent>
          </Card>

          {/* Admin Tools */}
          <Card className="border-2 border-blue-200 rounded-none shadow-sm bg-blue-50/50">
            <CardHeader>
              <div className="flex items-center gap-3">
                <BarChart3 className="h-5 w-5 text-blue-600" />
                <CardTitle className="font-mono text-lg text-blue-900">Admin Tools</CardTitle>
              </div>
              <CardDescription>Analytics and management tools</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/analytics">
                <Button 
                  variant="outline"
                  className="w-full font-mono border-blue-300 text-blue-700 hover:bg-blue-100 rounded-none"
                  data-testid="button-view-analytics"
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  View Traffic Analytics
                </Button>
              </Link>
              <p className="text-xs text-muted-foreground text-center mt-3">
                See page views, visitor stats, and conversion rates
              </p>
            </CardContent>
          </Card>

          {/* Subscription */}
          <Card className="border-2 border-primary/10 rounded-none shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-3">
                <CreditCard className="h-5 w-5 text-primary" />
                <CardTitle className="font-mono text-lg">Subscription</CardTitle>
              </div>
              <CardDescription>Manage your billing and subscription</CardDescription>
            </CardHeader>
            <CardContent>
              {isTrialing && (
                <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-sm">
                  <p className="text-sm text-amber-800">
                    You're on a free trial with {subscriptionData?.trialInfo?.daysRemaining || 0} days remaining.
                  </p>
                </div>
              )}
              
              {hasActiveSubscription ? (
                <>
                  <Button 
                    onClick={handleManageSubscription}
                    disabled={isManagingSubscription}
                    className="w-full font-mono bg-primary text-secondary rounded-none hover:bg-primary/90"
                    data-testid="button-manage-subscription"
                  >
                    {isManagingSubscription ? "Opening..." : "Manage Subscription"}
                  </Button>
                  <p className="text-xs text-muted-foreground text-center mt-3">
                    Update payment method, view invoices, or cancel subscription
                  </p>
                </>
              ) : (
                <>
                  <div className="mb-4 p-3 bg-primary/5 border border-primary/20 rounded-sm">
                    <p className="text-sm text-primary font-medium">
                      Start with a 14-day free trial — no credit card required.
                    </p>
                  </div>
                  <Button 
                    onClick={handleSubscribe}
                    disabled={isManagingSubscription}
                    className="w-full font-mono bg-primary text-secondary rounded-none hover:bg-primary/90"
                    data-testid="button-subscribe"
                  >
                    {isManagingSubscription ? "Opening..." : "Subscribe Now"}
                  </Button>
                  <p className="text-xs text-muted-foreground text-center mt-3">
                    $19/month or $199/year for full access
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
