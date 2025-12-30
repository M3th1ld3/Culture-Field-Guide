import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PersonaProvider, usePersona } from "@/hooks/use-persona";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Journal from "@/pages/journal";
import Resources from "@/pages/resources";
import Tracker from "@/pages/tracker";
import Quiz from "@/pages/quiz";
import DeepDive from "@/pages/deep-dive";
import Orientation from "@/pages/orientation";
import Settings from "@/pages/settings";
import Privacy from "@/pages/privacy";
import Terms from "@/pages/terms";
import Library from "@/pages/library";
import Saved from "@/pages/saved";
import Analytics from "@/pages/analytics";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { initGA } from "./lib/analytics";
import { useAnalytics } from "./hooks/use-analytics";

function Router() {
  const { persona, isLoading } = usePersona();
  const [location, setLocation] = useLocation();
  
  // Track page views
  useAnalytics();

  const publicPaths = ["/quiz", "/privacy", "/terms", "/", "/dashboard", "/analytics"];
  useEffect(() => {
    if (!isLoading && !persona && !publicPaths.includes(location)) {
       setLocation("/quiz");
    }
  }, [persona, isLoading, location, setLocation]);

  return (
    <Switch>
      <Route path="/" component={Dashboard}/>
      <Route path="/dashboard" component={Dashboard}/>
      <Route path="/quiz" component={Quiz}/>
      <Route path="/orientation" component={Orientation}/>
      <Route path="/journal" component={Journal}/>
      <Route path="/resources" component={Resources}/>
      <Route path="/tracker" component={Tracker}/>
      <Route path="/deep-dive" component={DeepDive}/>
      <Route path="/settings" component={Settings}/>
      <Route path="/privacy" component={Privacy}/>
      <Route path="/terms" component={Terms}/>
      <Route path="/library" component={Library}/>
      <Route path="/saved" component={Saved}/>
      <Route path="/analytics" component={Analytics}/>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Initialize Google Analytics on app load
  useEffect(() => {
    if (import.meta.env.VITE_GA_MEASUREMENT_ID) {
      initGA();
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <PersonaProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </PersonaProvider>
    </QueryClientProvider>
  );
}

export default App;
