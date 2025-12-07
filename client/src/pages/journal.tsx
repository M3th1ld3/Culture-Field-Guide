import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Save, Sparkles } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function Journal() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  
  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-serif text-3xl font-bold text-primary">Daily Reflection</h1>
            <p className="text-muted-foreground">Capture your thoughts and track your cultural impact.</p>
          </div>
          
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "w-[240px] justify-start text-left font-normal border-primary/20",
                  !date && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, "PPP") : <span>Pick a date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </header>

        <div className="space-y-8">
          {/* Prompt Section */}
          <div className="bg-secondary/5 rounded-xl p-6 border border-secondary/20">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-5 w-5 text-secondary" />
              <h2 className="font-bold text-lg text-primary">Today's Prompt</h2>
            </div>
            <p className="text-xl font-serif text-primary/90 leading-relaxed">
              "Identify one moment today where a process or rule got in the way of common sense. What did you do about it?"
            </p>
          </div>

          {/* Writing Area */}
          <div className="bg-white rounded-xl shadow-sm border p-6 md:p-8 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="situation" className="text-base font-semibold text-primary">The Situation</Label>
              <Textarea 
                id="situation" 
                placeholder="Describe what happened..." 
                className="min-h-[100px] bg-muted/30 border-none focus-visible:ring-1 focus-visible:ring-secondary text-lg resize-none" 
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="action" className="text-base font-semibold text-primary">My Action</Label>
              <Textarea 
                id="action" 
                placeholder="What specific step did you take to shift the culture?" 
                className="min-h-[100px] bg-muted/30 border-none focus-visible:ring-1 focus-visible:ring-secondary text-lg resize-none" 
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="impact" className="text-base font-semibold text-primary">The Impact</Label>
              <Textarea 
                id="impact" 
                placeholder="What was the result? How did others react?" 
                className="min-h-[100px] bg-muted/30 border-none focus-visible:ring-1 focus-visible:ring-secondary text-lg resize-none" 
              />
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <Button variant="ghost" className="text-muted-foreground">Save Draft</Button>
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-white min-w-[150px] shadow-lg">
              <Save className="mr-2 h-4 w-4" /> Log Entry
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
