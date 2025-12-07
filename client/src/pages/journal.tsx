import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Save, BrainCircuit, FlaskConical } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function Journal() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  
  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 border-b pb-4 border-dashed">
          <div>
            <h1 className="font-mono text-3xl font-bold text-primary tracking-tight">Daily Mission Log</h1>
            <p className="text-muted-foreground font-mono text-sm mt-1">Capture observations. Analyze experiments. Hack the culture.</p>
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

          {/* Writing Area */}
          <div className="bg-white border-2 border-primary p-6 md:p-8 space-y-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)]">
            <div className="space-y-2">
              <Label htmlFor="observation" className="text-sm font-bold text-primary uppercase font-mono bg-muted inline-block px-2 py-1">Observation / Data</Label>
              <Textarea 
                id="observation" 
                placeholder="What exactly happened? Be specific about behaviors, not just feelings..." 
                className="min-h-[100px] bg-white border-2 border-muted focus-visible:ring-0 focus-visible:border-primary text-lg resize-none rounded-none font-sans p-4" 
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="hypothesis" className="text-sm font-bold text-primary uppercase font-mono bg-muted inline-block px-2 py-1">Underlying Assumption</Label>
              <Textarea 
                id="hypothesis" 
                placeholder="What is the hidden rule or belief driving this behavior?" 
                className="min-h-[100px] bg-white border-2 border-muted focus-visible:ring-0 focus-visible:border-primary text-lg resize-none rounded-none font-sans p-4" 
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="experiment" className="text-sm font-bold text-primary uppercase font-mono bg-muted inline-block px-2 py-1">Proposed Experiment</Label>
              <Textarea 
                id="experiment" 
                placeholder="What small action could challenge this assumption tomorrow?" 
                className="min-h-[100px] bg-white border-2 border-muted focus-visible:ring-0 focus-visible:border-primary text-lg resize-none rounded-none font-sans p-4" 
              />
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <Button variant="ghost" className="text-muted-foreground font-mono hover:bg-destructive/10 hover:text-destructive">Discard Log</Button>
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-white min-w-[150px] shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] rounded-none font-mono font-bold border-2 border-transparent hover:border-secondary">
              <Save className="mr-2 h-4 w-4" /> Commit to Database
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
