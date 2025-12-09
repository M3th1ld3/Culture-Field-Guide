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
import { useLocation } from "wouter";
import { useEffect } from "react";

function Router() {
  const { persona } = usePersona();
  const [location, setLocation] = useLocation();

  // Simple redirect logic for prototype
  useEffect(() => {
    if (!persona && location !== "/quiz") {
       setLocation("/quiz");
    }
  }, [persona, location, setLocation]);

  return (
    <Switch>
      <Route path="/" component={Dashboard}/>
      <Route path="/quiz" component={Quiz}/>
      <Route path="/orientation" component={Orientation}/>
      <Route path="/journal" component={Journal}/>
      <Route path="/resources" component={Resources}/>
      <Route path="/tracker" component={Tracker}/>
      <Route path="/deep-dive" component={DeepDive}/>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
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
