import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Save, BrainCircuit, Users, Clock, CircleDot, PenLine, Sparkles, X, Plus, ChevronRight, Lightbulb } from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Input } from "@/components/ui/input";

type ImpactLevel = 'red' | 'yellow' | 'green' | null;
type EntryType = 'prompted' | 'open' | 'suggested';

const impactConfig = {
  red: { label: "Low Impact", description: "Minimal change observed", color: "bg-slate-400", textColor: "text-slate-600", score: 1 },
  yellow: { label: "Medium Impact", description: "Some positive shift", color: "bg-blue-500", textColor: "text-blue-600", score: 3 },
  green: { label: "High Impact", description: "Significant change", color: "bg-emerald-500", textColor: "text-emerald-600", score: 5 },
};

const categoryOptions = [
  { value: "meeting_dynamics", label: "Meeting Dynamics" },
  { value: "communication_patterns", label: "Communication Patterns" },
  { value: "decision_making", label: "Decision Making" },
  { value: "leadership_behaviors", label: "Leadership Behaviors" },
  { value: "team_interactions", label: "Team Interactions" },
  { value: "process_friction", label: "Process Friction" },
  { value: "values_alignment", label: "Values Alignment" },
  { value: "change_resistance", label: "Change Resistance" },
  { value: "innovation_blockers", label: "Innovation Blockers" },
  { value: "other", label: "Other" },
];

const dailyPrompts = [
  // Values & Behavior Gaps
  "Where did you see someone protecting 'how we do things' over 'why we do things' today?",
  "What unwritten rule did you notice people following without questioning?",
  "When did someone's actions contradict what they said was important?",
  "Where did hierarchy override good ideas today?",
  "What meeting could have been an email? What does that say about your culture?",
  "What value does your organization claim but rarely demonstrate?",
  "When did 'that's just how things are done here' stop a good idea?",
  "Who got recognized today, and what does that reveal about real priorities?",
  
  // Decision Making
  "Who actually made decisions today vs. who was supposed to?",
  "What decision took too long because too many people had to approve?",
  "When did someone make a decision alone that should have involved others?",
  "What information was hoarded instead of shared today?",
  "Where did fear of being wrong prevent someone from speaking up?",
  "What decision was made in a hallway or Slack DM instead of a meeting?",
  
  // Communication Patterns
  "What went unsaid in a meeting today that everyone was thinking?",
  "When did someone's tone contradict their words?",
  "What feedback was given indirectly that should have been direct?",
  "Where did 'reply all' reveal something about power dynamics?",
  "What question did someone avoid asking to avoid conflict?",
  "When did jargon or buzzwords obscure meaning instead of creating it?",
  
  // Psychological Safety
  "Who felt safe to disagree openly today?",
  "What mistake was hidden instead of learned from?",
  "When did someone get defensive instead of curious?",
  "Where was vulnerability punished or rewarded today?",
  "What risk did someone avoid because failure wasn't safe?",
  "Who spoke up for the first time, and what made that possible?",
  
  // Innovation & Change
  "What new idea was dismissed without exploration today?",
  "Where did 'we tried that before' shut down conversation?",
  "What process is everyone frustrated with but no one is changing?",
  "When did perfectionism prevent progress?",
  "What's the smallest change that would make the biggest difference?",
  "Where is your organization solving yesterday's problems instead of tomorrow's?",
  
  // Collaboration & Silos
  "What information does another team need that they don't have?",
  "When did departments compete instead of collaborate?",
  "What work was duplicated because teams didn't talk?",
  "Where did 'not my job' prevent something good from happening?",
  "Who went out of their way to help across boundaries today?",
  "What meeting included people who didn't need to be there?",
  
  // Leadership Behaviors
  "What did a leader say vs. what did they do today?",
  "When did a manager take credit for a team's work?",
  "Where did leaders ask for feedback but not act on it?",
  "What behavior is tolerated in leaders that wouldn't be in others?",
  "When did a leader admit they didn't know something?",
  "What priority did leadership communicate that contradicted another priority?",
  
  // Time & Priorities
  "What urgent task pushed out something important?",
  "Where did 'busy' become a badge of honor?",
  "What meeting ran over because the real issue wasn't being addressed?",
  "When did someone work on the wrong thing because goals were unclear?",
  "What's celebrated: working smart or working long?",
  "Where did short-term thinking override long-term value?",
  
  // Physical Environment & Artifacts
  "What does the physical workspace say about who matters?",
  "What's on the walls that no one believes anymore?",
  "What tool or system reflects outdated thinking?",
  "Where does the org chart lie about how work actually gets done?",
  "What document exists that no one uses?",
  "What ritual has lost its meaning but continues anyway?",
];

export default function Journal() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [entryType, setEntryType] = useState<EntryType>('prompted');
  const [observation, setObservation] = useState("");
  const [hypothesis, setHypothesis] = useState("");
  const [stuff, setStuff] = useState("");
  const [playbook, setPlaybook] = useState("");
  const [category, setCategory] = useState<string>("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [impactLevel, setImpactLevel] = useState<ImpactLevel>(null);
  const [peopleAffected, setPeopleAffected] = useState<string>("");
  const [effortMinutes, setEffortMinutes] = useState<string>("");
  const [showImpactStep, setShowImpactStep] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [suggestedExperiment, setSuggestedExperiment] = useState<{title: string; content: string} | null>(null);
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  // Get prompt based on selected date (rotate based on day of year)
  const selectedDate = date || new Date();
  const dayOfYear = Math.floor((selectedDate.getTime() - new Date(selectedDate.getFullYear(), 0, 0).getTime()) / 86400000);
  const todaysPrompt = dailyPrompts[dayOfYear % dailyPrompts.length];

  // Check for prefill data from toolkit or restored draft after login
  useEffect(() => {
    // First check for restored draft after login
    const savedDraft = localStorage.getItem('journal_draft');
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft);
        if (draft.observation) setObservation(draft.observation);
        if (draft.hypothesis) setHypothesis(draft.hypothesis);
        if (draft.stuff) setStuff(draft.stuff);
        if (draft.playbook) setPlaybook(draft.playbook);
        if (draft.category) setCategory(draft.category);
        if (draft.tags) setTags(draft.tags);
        if (draft.entryType) setEntryType(draft.entryType);
        localStorage.removeItem('journal_draft');
        toast({
          title: "Draft restored!",
          description: "Your notes have been restored. You can now save them.",
        });
        return;
      } catch (e) {
        localStorage.removeItem('journal_draft');
      }
    }
    
    // Then check for prefill from toolkit or deep dive
    const prefillRaw = localStorage.getItem('fieldnotes_prefill');
    if (prefillRaw) {
      localStorage.removeItem('fieldnotes_prefill');
      try {
        const prefill = JSON.parse(prefillRaw);
        if (prefill.title && prefill.content && prefill.source === 'deep-dive') {
          // Set as suggested experiment - shows at top like a prompt, fields stay blank
          setSuggestedExperiment({ title: prefill.title, content: prefill.content });
          setEntryType('suggested');
          toast({
            title: "Suggested Experiment",
            description: "Try this strategy and record your observations below.",
          });
        } else if (prefill.title && prefill.content) {
          // Toolkit prefill - goes into observation field
          setObservation(`${prefill.title}\n\n${prefill.content}`);
          setEntryType('open');
          toast({
            title: "Ready to log!",
            description: "We've pre-filled your entry from the Toolkit.",
          });
        }
      } catch (e) {
        // Handle legacy format (plain string)
        setObservation(prefillRaw);
        setEntryType('open');
        toast({
          title: "Ready to log!",
          description: "We've pre-filled your entry from the Toolkit.",
        });
      }
    }
  }, []);

  // Fetch today's entries
  const { data: journalData } = useQuery({
    queryKey: ['/api/journal'],
    retry: 1,
  });

  const todaysEntries = (journalData as any)?.filter?.((entry: any) => {
    const entryDate = new Date(entry.date);
    const today = new Date();
    return entryDate.toDateString() === today.toDateString();
  }) || [];

  const saveMutation = useMutation({
    mutationFn: async (entry: any) => {
      const response = await apiRequest("POST", "/api/journal", entry);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tracker-summary'] });
      queryClient.invalidateQueries({ queryKey: ['/api/journal'] });
    }
  });

  const addTag = () => {
    const trimmed = tagInput.trim().toLowerCase();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput("");
    }
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const handleContinueToImpact = () => {
    if (!observation.trim() && !hypothesis.trim() && !stuff.trim() && !playbook.trim()) {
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
      // Map 'suggested' to 'open' for the database since schema only allows 'prompted' or 'open'
      const dbEntryType = entryType === 'suggested' ? 'open' : entryType;
      
      await saveMutation.mutateAsync({
        date: (date || new Date()).toISOString(),
        entryType: dbEntryType,
        category: category || null,
        tags: tags.length > 0 ? tags : null,
        promptText: entryType === 'prompted' ? todaysPrompt : (suggestedExperiment ? `${suggestedExperiment.title}: ${suggestedExperiment.content}` : null),
        words: observation,
        thoughts: hypothesis,
        stuff: stuff,
        notes: playbook,
        impactRating: impactConfig[impactLevel].score,
        peopleAffected: peopleAffected ? parseInt(peopleAffected) : null,
        effortMinutes: effortMinutes ? parseInt(effortMinutes) : null,
      });
      
      toast({
        title: "Entry saved!",
        description: "Your field notes have been committed to the database.",
      });
      
      // Clear form
      resetForm();
      
      // Navigate to Impact Tracker after a brief delay
      setTimeout(() => {
        setLocation("/tracker");
      }, 1000);
    } catch (error: any) {
      console.error("Journal save error:", error);
      const isAuthError = error?.message?.includes('401') || error?.message?.includes('Unauthorized');
      if (isAuthError) {
        localStorage.setItem('journal_draft', JSON.stringify({
          observation, hypothesis, stuff, playbook, category, tags, entryType
        }));
        toast({
          title: "Login required",
          description: "Please log in to save your field notes. Your draft will be preserved.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error saving",
          description: error?.message || "Something went wrong. Please try again.",
          variant: "destructive",
        });
      }
    }
    
    setIsSaving(false);
  };

  const resetForm = () => {
    setObservation("");
    setHypothesis("");
    setStuff("");
    setPlaybook("");
    setCategory("");
    setTags([]);
    setTagInput("");
    setImpactLevel(null);
    setPeopleAffected("");
    setEffortMinutes("");
    setShowImpactStep(false);
  };

  const handleDiscard = () => {
    resetForm();
    toast({
      title: "Entry discarded",
      description: "Your draft has been cleared.",
    });
  };
  
  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b pb-4 border-dashed">
          <div>
            <h1 className="font-mono text-3xl font-bold text-primary tracking-tight">Daily Field Notes</h1>
            <p className="text-muted-foreground font-mono text-sm mt-1">Capture observations. Analyze patterns. Drive change.</p>
          </div>
          
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "w-[200px] justify-start text-left font-normal border-2 border-primary rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[1px] hover:shadow-none font-mono",
                  !date && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, "MMM d, yyyy") : <span>Select Date</span>}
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

        {/* Today's Entries Summary */}
        {todaysEntries.length > 0 && (
          <div className="mb-6 bg-muted/30 border border-dashed border-primary/30 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-sm font-bold text-primary">Today's Entries ({todaysEntries.length})</span>
              <Button variant="ghost" size="sm" onClick={() => setLocation("/tracker")} className="text-xs font-mono">
                View all <ChevronRight className="h-3 w-3 ml-1" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {todaysEntries.slice(0, 3).map((entry: any) => (
                <Badge key={entry.id} variant="outline" className="rounded-none text-xs">
                  {entry.entryType === 'prompted' ? <Sparkles className="h-3 w-3 mr-1" /> : <PenLine className="h-3 w-3 mr-1" />}
                  {format(new Date(entry.date), 'h:mm a')}
                  {entry.impactRating && (
                    <span className={cn(
                      "ml-1 w-2 h-2 rounded-full inline-block",
                      entry.impactRating >= 4 ? "bg-green-500" : entry.impactRating >= 2 ? "bg-yellow-500" : "bg-amber-400"
                    )} />
                  )}
                </Badge>
              ))}
              {todaysEntries.length > 3 && (
                <Badge variant="secondary" className="rounded-none text-xs">+{todaysEntries.length - 3} more</Badge>
              )}
            </div>
          </div>
        )}

        {/* Entry Type Tabs - show 3 tabs if suggested experiment, otherwise 2 */}
        <Tabs value={entryType} onValueChange={(v) => {
          setEntryType(v as EntryType);
          // Clear suggested experiment if switching away from it
          if (v !== 'suggested') {
            setSuggestedExperiment(null);
          }
        }} className="mb-6">
          <TabsList className={cn(
            "grid w-full rounded-none h-auto p-0 bg-transparent gap-2",
            suggestedExperiment ? "grid-cols-3" : "grid-cols-2"
          )}>
            {suggestedExperiment && (
              <TabsTrigger 
                value="suggested" 
                className="rounded-none border-2 border-secondary bg-secondary/20 data-[state=active]:bg-secondary data-[state=active]:text-primary py-3"
                data-testid="tab-suggested"
              >
                <Lightbulb className="h-4 w-4 mr-2" />
                Suggested
              </TabsTrigger>
            )}
            <TabsTrigger 
              value="prompted" 
              className="rounded-none border-2 border-primary data-[state=active]:bg-primary data-[state=active]:text-secondary py-3"
              data-testid="tab-prompted"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Daily Prompt
            </TabsTrigger>
            <TabsTrigger 
              value="open" 
              className="rounded-none border-2 border-primary data-[state=active]:bg-primary data-[state=active]:text-secondary py-3"
              data-testid="tab-open"
            >
              <PenLine className="h-4 w-4 mr-2" />
              Open Entry
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="space-y-6">
          {/* Suggested Experiment Section */}
          {entryType === 'suggested' && suggestedExperiment && (
            <div className="bg-secondary text-primary p-6 shadow-[4px_4px_0px_0px_rgba(200,200,200,1)] relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2 opacity-20">
                <Lightbulb className="h-24 w-24" />
              </div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <span className="bg-primary text-secondary px-2 py-0.5 text-xs font-mono font-bold uppercase">Suggested Experiment</span>
                </div>
                <p className="text-xl font-mono font-bold leading-relaxed mb-2">
                  {suggestedExperiment.title}
                </p>
                <p className="text-sm opacity-80 leading-relaxed">
                  {suggestedExperiment.content}
                </p>
              </div>
            </div>
          )}

          {/* Prompt Section (only for prompted entries) */}
          {entryType === 'prompted' && (
            <div className="bg-primary text-primary-foreground p-6 shadow-[4px_4px_0px_0px_rgba(200,200,200,1)] relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2 opacity-20">
                <BrainCircuit className="h-24 w-24" />
              </div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <span className="bg-secondary text-primary px-2 py-0.5 text-xs font-mono font-bold uppercase">Today's Prompt</span>
                </div>
                <p className="text-xl font-mono font-medium leading-relaxed">
                  "{todaysPrompt}"
                </p>
              </div>
            </div>
          )}

          {/* Open Entry Header */}
          {entryType === 'open' && (
            <div className="bg-muted/50 border-2 border-dashed border-primary/30 p-6">
              <div className="flex items-center gap-2 mb-2">
                <PenLine className="h-5 w-5 text-primary" />
                <span className="font-mono font-bold text-primary">Open Journal Entry</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Record any culture observation, experiment, or insight. Use the category and tags to organize your entries.
              </p>
            </div>
          )}

          {!showImpactStep ? (
            <>
              {/* Category and Tags (for open entries, optional for prompted) */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-bold text-primary uppercase font-mono bg-muted inline-block px-2 py-1">Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger className="rounded-none border-2 border-primary/30 focus:border-primary" data-testid="select-category">
                      <SelectValue placeholder="Select a category..." />
                    </SelectTrigger>
                    <SelectContent className="rounded-none">
                      {categoryOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-bold text-primary uppercase font-mono bg-muted inline-block px-2 py-1">Tags</Label>
                  <div className="flex gap-2">
                    <Input
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                      placeholder="Add a tag..."
                      className="rounded-none border-2 border-primary/30 focus:border-primary"
                      data-testid="input-tag"
                    />
                    <Button type="button" onClick={addTag} variant="outline" className="rounded-none border-2 border-primary/30" data-testid="button-add-tag">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="rounded-none text-xs flex items-center gap-1">
                          {tag}
                          <button onClick={() => removeTag(tag)} className="hover:text-destructive" data-testid={`button-remove-tag-${tag}`}>
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Writing Area */}
              <div className="bg-white border-2 border-primary p-6 md:p-8 space-y-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)]">
                <div className="space-y-2">
                  <Label htmlFor="observation" className="text-sm font-bold text-primary uppercase font-mono bg-muted inline-block px-2 py-1">Words & Actions (Observation)</Label>
                  <p className="text-xs text-muted-foreground font-mono mb-2">What was actually said or done? (Be specific, no interpretations yet)</p>
                  <Textarea 
                    id="observation"
                    value={observation}
                    onChange={(e) => setObservation(e.target.value)}
                    placeholder={entryType === 'prompted' ? "e.g., In the project review, Sarah said 'we value speed,' but then the team spent 45 minutes debating the font choice..." : ""} 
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
                    placeholder={entryType === 'prompted' ? "e.g., The team assumes that making a mistake is more dangerous than missing a deadline..." : ""} 
                    className="min-h-[100px] bg-white border-2 border-muted focus-visible:ring-0 focus-visible:border-primary text-lg resize-none rounded-none font-sans p-4"
                    data-testid="input-hypothesis"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="stuff" className="text-sm font-bold text-primary uppercase font-mono bg-muted inline-block px-2 py-1">Stuff (Physical Evidence)</Label>
                  <p className="text-xs text-muted-foreground font-mono mb-2">What physical artifacts, tools, spaces, or processes reveal this culture pattern?</p>
                  <Textarea 
                    id="stuff"
                    value={stuff}
                    onChange={(e) => setStuff(e.target.value)}
                    placeholder={entryType === 'prompted' ? "e.g., The seating chart puts executives on a separate floor, the decision template requires 5 signatures..." : ""} 
                    className="min-h-[80px] bg-white border-2 border-muted focus-visible:ring-0 focus-visible:border-primary text-lg resize-none rounded-none font-sans p-4"
                    data-testid="input-stuff"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="playbook" className="text-sm font-bold text-primary uppercase font-mono bg-muted inline-block px-2 py-1">Playbook (Your Intervention)</Label>
                  <p className="text-xs text-muted-foreground font-mono mb-2">What small experiment or action will you try to shift this pattern?</p>
                  <Textarea 
                    id="playbook"
                    value={playbook}
                    onChange={(e) => setPlaybook(e.target.value)}
                    placeholder={entryType === 'prompted' ? "e.g., I will introduce a 'Good Enough for Now' checklist at the start of the next review meeting..." : ""} 
                    className="min-h-[80px] bg-white border-2 border-muted focus-visible:ring-0 focus-visible:border-primary text-lg resize-none rounded-none font-sans p-4"
                    data-testid="input-playbook"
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
                  Discard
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
                  <p className="text-muted-foreground text-sm">How would you rate the impact of this observation or intervention?</p>
                </div>

                {/* Red-Yellow-Green Selector */}
                <div className="space-y-4">
                  <Label className="text-sm font-bold text-primary uppercase font-mono bg-muted inline-block px-2 py-1">Impact Level (Required)</Label>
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

              <div className="flex flex-col sm:flex-row justify-between gap-4">
                <Button 
                  variant="outline" 
                  onClick={() => setShowImpactStep(false)}
                  className="font-mono border-2 border-primary/50 hover:border-primary"
                  data-testid="button-back"
                >
                  ← Back to Notes
                </Button>
                <div className="flex gap-4 justify-end">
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
              </div>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
