import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Save, BrainCircuit, Users, Clock, CircleDot } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";

type ImpactLevel = 'red' | 'yellow' | 'green' | null;

const impactConfig = {
  red: { label: "Low Impact", description: "Minimal change observed", color: "bg-red-500", textColor: "text-red-600", score: 1 },
  yellow: { label: "Medium Impact", description: "Some positive shift", color: "bg-yellow-500", textColor: "text-yellow-600", score: 3 },
  green: { label: "High Impact", description: "Significant change", color: "bg-green-500", textColor: "text-green-600", score: 5 },
};

export default function Journal() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [observation, setObservation] = useState("");
  const [hypothesis, setHypothesis] = useState("");
  const [experiment, setExperiment] = useState("");
  const [impactLevel, setImpactLevel] = useState<ImpactLevel>(null);
  const [peopleAffected, setPeopleAffected] = useState<string>("");
  const [effortMinutes, setEffortMinutes] = useState<string>("");
  const [showImpactStep, setShowImpactStep] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: async (entry: any) => {
      return await apiRequest("POST", "/api/journal", entry);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tracker-summary'] });
      queryClient.invalidateQueries({ queryKey: ['/api/journal'] });
    }
  });

  const handleContinueToImpact = () => {
    if (!observation.trim() && !hypothesis.trim() && !experiment.trim()) {
      toast({
        title: "Nothing to save",
        description: "Please add some observations before continuing.",
        variant: "destructive",
      });
      return;
    }
    setShowImpactStep(true);
  };

  const handleSave = async () => {
    if (!impactLevel) {
      toast({
        title: "Impact rating required",
        description: "Please select an impact level (red, yellow, or green) before saving.",
        variant: "destructive",
      });
      return;
    }
    
    setIsSaving(true);
    
    try {
      await saveMutation.mutateAsync({
        date: date?.toISOString(),
        words: observation,
        thoughts: hypothesis,
        stuff: experiment,
        impactRating: impactLevel ? impactConfig[impactLevel].score : null,
        peopleAffected: peopleAffected ? parseInt(peopleAffected) : null,
        effortMinutes: effortMinutes ? parseInt(effortMinutes) : null,
      });
      
      toast({
        title: "Entry saved!",
        description: "Your field notes have been committed to the database.",
      });
      
      // Clear form
      setObservation("");
      setHypothesis("");
      setExperiment("");
      setImpactLevel(null);
      setPeopleAffected("");
      setEffortMinutes("");
      setShowImpactStep(false);
      
      // Navigate to Impact Tracker after a brief delay
      setTimeout(() => {
        setLocation("/tracker");
      }, 1000);
    } catch (error) {
      toast({
        title: "Error saving",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    }
    
    setIsSaving(false);
  };

  const handleDiscard = () => {
    setObservation("");
    setHypothesis("");
    setExperiment("");
    setImpactLevel(null);
    setPeopleAffected("");
    setEffortMinutes("");
    setShowImpactStep(false);
    toast({
      title: "Entry discarded",
      description: "Your draft has been cleared.",
    });
  };
  
  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 border-b pb-4 border-dashed">
          <div>
            <h1 className="font-mono text-3xl font-bold text-primary tracking-tight">Daily Field Notes</h1>
            <p className="text-muted-foreground font-mono text-sm mt-1">Capture observations. Analyze patterns. Drive change.</p>
          </div>
          
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "w-[240px] justify-start text-left font-normal border-2 border-primary rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[1px] hover:shadow-none font-mono",
                  !date && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, "PPP") : <span>Select Date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 rounded-none border-2 border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]" align="end">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                initialFocus
                className="rounded-none"
              />
            </PopoverContent>
          </Popover>
        </header>

        <div className="space-y-8">
          {/* Prompt Section */}
          <div className="bg-primary text-primary-foreground p-6 shadow-[4px_4px_0px_0px_rgba(200,200,200,1)] relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2 opacity-20">
               <BrainCircuit className="h-24 w-24" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-3">
                <span className="bg-secondary text-primary px-2 py-0.5 text-xs font-mono font-bold uppercase">Reflection Question</span>
              </div>
              <p className="text-xl font-mono font-medium leading-relaxed">
                "Where did you see someone protecting 'how we do things' over 'why we do things' today?"
              </p>
            </div>
          </div>

          {!showImpactStep ? (
            <>
              {/* Writing Area */}
              <div className="bg-white border-2 border-primary p-6 md:p-8 space-y-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)]">
                <div className="space-y-2">
                  <Label htmlFor="observation" className="text-sm font-bold text-primary uppercase font-mono bg-muted inline-block px-2 py-1">Words & Actions (Observation)</Label>
                  <p className="text-xs text-muted-foreground font-mono mb-2">What was actually said or done? (Be specific, no interpretations yet)</p>
                  <Textarea 
                    id="observation"
                    value={observation}
                    onChange={(e) => setObservation(e.target.value)}
                    placeholder="e.g., In the project review, Sarah said 'we value speed,' but then the team spent 45 minutes debating the font choice..." 
                    className="min-h-[100px] bg-white border-2 border-muted focus-visible:ring-0 focus-visible:border-primary text-lg resize-none rounded-none font-sans p-4"
                    data-testid="input-observation"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="hypothesis" className="text-sm font-bold text-primary uppercase font-mono bg-muted inline-block px-2 py-1">Thoughts & Assumptions (Analysis)</Label>
                  <p className="text-xs text-muted-foreground font-mono mb-2">What is the underlying belief driving this mismatch?</p>
                  <Textarea 
                    id="hypothesis"
                    value={hypothesis}
                    onChange={(e) => setHypothesis(e.target.value)}
                    placeholder="e.g., The team assumes that making a mistake is more dangerous than missing a deadline..." 
                    className="min-h-[100px] bg-white border-2 border-muted focus-visible:ring-0 focus-visible:border-primary text-lg resize-none rounded-none font-sans p-4"
                    data-testid="input-hypothesis"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="experiment" className="text-sm font-bold text-primary uppercase font-mono bg-muted inline-block px-2 py-1">Stuff & Playbook (Intervention)</Label>
                  <p className="text-xs text-muted-foreground font-mono mb-2">What process or tool (Stuff) can you change to shift this?</p>
                  <Textarea 
                    id="experiment"
                    value={experiment}
                    onChange={(e) => setExperiment(e.target.value)}
                    placeholder="e.g., I will introduce a 'Good Enough for Now' checklist at the start of the next review meeting..." 
                    className="min-h-[100px] bg-white border-2 border-muted focus-visible:ring-0 focus-visible:border-primary text-lg resize-none rounded-none font-sans p-4"
                    data-testid="input-experiment"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-4">
                <Button 
                  variant="ghost" 
                  onClick={handleDiscard}
                  className="text-muted-foreground font-mono hover:bg-destructive/10 hover:text-destructive"
                  data-testid="button-discard"
                >
                  Discard Log
                </Button>
                <Button 
                  size="lg" 
                  onClick={handleContinueToImpact}
                  className="bg-primary hover:bg-primary/90 text-white min-w-[150px] shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] rounded-none font-mono font-bold border-2 border-transparent hover:border-secondary"
                  data-testid="button-continue-impact"
                >
                  Continue to Impact Rating
                </Button>
              </div>
            </>
          ) : (
            <>
              {/* Impact Reflection Step */}
              <div className="bg-white border-2 border-primary p-6 md:p-8 space-y-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)]">
                <div>
                  <h2 className="font-mono text-xl font-bold text-primary mb-2">Rate Your Impact</h2>
                  <p className="text-muted-foreground text-sm">How would you rate the impact of today's observation or intervention?</p>
                </div>

                {/* Red-Yellow-Green Selector */}
                <div className="space-y-4">
                  <Label className="text-sm font-bold text-primary uppercase font-mono bg-muted inline-block px-2 py-1">Impact Level</Label>
                  <div className="grid grid-cols-3 gap-4">
                    {(['red', 'yellow', 'green'] as const).map((level) => {
                      const config = impactConfig[level];
                      const isSelected = impactLevel === level;
                      return (
                        <button
                          key={level}
                          onClick={() => setImpactLevel(level)}
                          className={cn(
                            "p-4 border-2 transition-all flex flex-col items-center gap-2",
                            isSelected 
                              ? `border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] ${config.color} text-white` 
                              : "border-primary/30 hover:border-primary bg-white"
                          )}
                          data-testid={`button-impact-${level}`}
                        >
                          <CircleDot className={cn("h-8 w-8", isSelected ? "text-white" : config.textColor)} />
                          <span className={cn("font-mono font-bold text-sm", isSelected ? "text-white" : "text-primary")}>
                            {config.label}
                          </span>
                          <span className={cn("text-xs text-center", isSelected ? "text-white/80" : "text-muted-foreground")}>
                            {config.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* People Affected */}
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-primary uppercase font-mono bg-muted inline-block px-2 py-1 flex items-center gap-2">
                    <Users className="h-4 w-4" /> People Affected
                  </Label>
                  <p className="text-xs text-muted-foreground font-mono mb-2">Estimate how many colleagues were impacted (directly or indirectly)</p>
                  <Input
                    type="number"
                    min="0"
                    value={peopleAffected}
                    onChange={(e) => setPeopleAffected(e.target.value)}
                    placeholder="e.g., 5"
                    className="max-w-[200px] rounded-none border-2 border-primary/30 focus:border-primary"
                    data-testid="input-people-affected"
                  />
                </div>

                {/* Time Spent */}
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-primary uppercase font-mono bg-muted inline-block px-2 py-1 flex items-center gap-2">
                    <Clock className="h-4 w-4" /> Time Invested
                  </Label>
                  <p className="text-xs text-muted-foreground font-mono mb-2">How many minutes did you spend on this observation or intervention?</p>
                  <Input
                    type="number"
                    min="0"
                    value={effortMinutes}
                    onChange={(e) => setEffortMinutes(e.target.value)}
                    placeholder="e.g., 15"
                    className="max-w-[200px] rounded-none border-2 border-primary/30 focus:border-primary"
                    data-testid="input-effort-minutes"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-4">
                <Button 
                  variant="ghost" 
                  onClick={() => setShowImpactStep(false)}
                  className="text-muted-foreground font-mono"
                  data-testid="button-back"
                >
                  Back to Notes
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={handleDiscard}
                  className="text-muted-foreground font-mono hover:bg-destructive/10 hover:text-destructive"
                  data-testid="button-discard-impact"
                >
                  Discard
                </Button>
                <Button 
                  size="lg" 
                  onClick={handleSave}
                  disabled={isSaving}
                  className="bg-primary hover:bg-primary/90 text-white min-w-[150px] shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] rounded-none font-mono font-bold border-2 border-transparent hover:border-secondary"
                  data-testid="button-save"
                >
                  {isSaving ? (
                    <>Saving...</>
                  ) : (
                    <><Save className="mr-2 h-4 w-4" /> Commit to Database</>
                  )}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
