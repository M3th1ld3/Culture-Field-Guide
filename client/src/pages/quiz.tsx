import { useState } from "react";
import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ArrowRight, RefreshCcw, CheckCircle2, Terminal, Zap, Briefcase } from "lucide-react";
import { motion } from "framer-motion";
import { Link, useLocation } from "wouter";
import { usePersona, PersonaType } from "@/hooks/use-persona";

type Archetype = "Hacker" | "Catalyst" | "Agent";

interface Question {
  id: number;
  text: string;
  options: {
    label: string;
    value: string;
    archetype: Archetype;
  }[];
}

const questions: Question[] = [
  {
    id: 0,
    text: "What is your primary role in the organization?",
    options: [
      { label: "Executive / Senior Leadership", value: "q0-exec", archetype: "Agent" },
      { label: "Middle Manager / Team Lead", value: "q0-manager", archetype: "Agent" },
      { label: "Individual Contributor", value: "q0-ic", archetype: "Hacker" },
      { label: "Consultant / External Partner", value: "q0-consultant", archetype: "Catalyst" },
    ],
  },
  {
    id: 1,
    text: "When you see a stupid bureaucratic rule, what is your first instinct?",
    options: [
      { label: "Find a workaround that bypasses it completely without anyone noticing.", value: "q1-workaround", archetype: "Hacker" },
      { label: "Publicly question it to create a moment of tension and awareness.", value: "q1-question", archetype: "Catalyst" },
      { label: "Propose a formal policy review to officially change it.", value: "q1-formal", archetype: "Agent" },
    ],
  },
  {
    id: 2,
    text: "How do you prefer to influence your colleagues?",
    options: [
      { label: "By planting small ideas and tools that spread virally.", value: "q2-viral", archetype: "Hacker" },
      { label: "By creating emotional experiences or shocks that shift their perspective.", value: "q2-emotional", archetype: "Catalyst" },
      { label: "By guiding them through structured workshops and frameworks.", value: "q2-structured", archetype: "Agent" },
    ],
  },
  {
    id: 3,
    text: "What is your relationship with organizational hierarchy?",
    options: [
      { label: "I ignore it. Competence matters more than rank.", value: "q3-ignore", archetype: "Hacker" },
      { label: "I disrupt it. Hierarchy often stagnates energy.", value: "q3-disrupt", archetype: "Catalyst" },
      { label: "I leverage it. You need authority to sustain change.", value: "q3-leverage", archetype: "Agent" },
    ],
  },
  {
    id: 4,
    text: "Which metaphor best describes your change style?",
    options: [
      { label: "Rewriting the code: Changing the underlying operating system.", value: "q4-code", archetype: "Hacker" },
      { label: "Starting a fire: Creating heat that forces transformation.", value: "q4-fire", archetype: "Catalyst" },
      { label: "Building a bridge: Connecting current state to future state.", value: "q4-bridge", archetype: "Agent" },
    ],
  },
  {
    id: 5,
    text: "What is your biggest fear in a change initiative?",
    options: [
      { label: "Getting caught or blocked by the 'immune system' of the org.", value: "q5-caught", archetype: "Hacker" },
      { label: "Things settling back to boring status quo too quickly.", value: "q5-status-quo", archetype: "Catalyst" },
      { label: "Chaos and lack of measurable progress.", value: "q5-chaos", archetype: "Agent" },
    ],
  },
];

const archetypes = {
  Hacker: {
    title: "The Culture Hacker",
    icon: Terminal,
    color: "text-secondary",
    description: "You are a subversive tinkerer. You don't ask for permission; you just rewrite the code of the organization from the inside. You value autonomy, clever workarounds, and bottom-up disruption.",
    quote: "The system isn't broken; it's just running outdated code.",
    strengths: ["Agility", "Subversion", "Viral Influence"],
  },
  Catalyst: {
    title: "The Culture Catalyst",
    icon: Zap,
    color: "text-orange-500",
    description: "You are a chemical accelerant. You create the heat and pressure necessary for transformation. You don't necessarily manage the change, but you spark the reaction that makes it inevitable.",
    quote: "Comfort is the enemy of progress. Let's shake things up.",
    strengths: ["Energy", "Disruption", "Emotional Resonance"],
  },
  Agent: {
    title: "The Culture Agent",
    icon: Briefcase,
    color: "text-blue-500",
    description: "You are an intentional architect. You operate with legitimacy and structure to guide the organization. You diagnose problems and implement sustainable solutions using formal levers.",
    quote: "Change requires a plan, a process, and a clear destination.",
    strengths: ["Strategy", "Legitimacy", "Sustainability"],
  },
};

export default function Quiz() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [result, setResult] = useState<Archetype | null>(null);
  const { setPersona } = usePersona();
  const [, setLocation] = useLocation();

  const handleOptionSelect = (value: string) => {
    setAnswers({ ...answers, [questions[currentQuestion].id]: value });
  };
  
  const getArchetypeFromValue = (questionId: number, value: string): Archetype => {
    const question = questions.find(q => q.id === questionId);
    const option = question?.options.find(o => o.value === value);
    return option?.archetype || "Catalyst";
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      calculateResult();
    }
  };

  const calculateResult = () => {
    const counts = { Hacker: 0, Catalyst: 0, Agent: 0 };
    Object.entries(answers).forEach(([questionId, value]) => {
      const archetype = getArchetypeFromValue(parseInt(questionId), value);
      counts[archetype]++;
    });
    
    // Find the max
    let max = 0;
    let winner: Archetype = "Catalyst"; // Default to Catalyst
    
    (Object.keys(counts) as Archetype[]).forEach((type) => {
      if (counts[type] > max) {
        max = counts[type];
        winner = type;
      }
    });
    
    setResult(winner);
    setPersona(winner);
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setAnswers({});
    setResult(null);
  };

  if (result) {
    const ArchetypeIcon = archetypes[result].icon;
    return (
      <Layout>
        <div className="max-w-3xl mx-auto py-12">
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-primary tracking-tighter mb-2">
              Culture <span className="text-emerald-600">Field Guide</span>
            </h1>
            <p className="text-sm text-muted-foreground">by Jamie Notter</p>
          </div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center mb-8"
          >
            <div className={`inline-flex items-center justify-center p-6 rounded-full bg-white border-4 border-primary shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] mb-6`}>
              <ArchetypeIcon className={`w-16 h-16 ${archetypes[result].color}`} />
            </div>
            <h2 className="font-mono text-xl text-muted-foreground uppercase tracking-widest mb-2">Identity Confirmed</h2>
            <h1 className={`font-mono text-5xl font-bold mb-6 text-primary`}>{archetypes[result].title}</h1>
            <p className="text-xl font-medium max-w-2xl mx-auto mb-8 leading-relaxed text-foreground/80">
              {archetypes[result].description}
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 mb-12 items-stretch">
            <Card className="border-2 border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-none h-full">
              <CardHeader>
                <CardTitle className="font-mono uppercase text-lg">Core Strengths</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {archetypes[result].strengths.map((s, i) => (
                    <li key={i} className="flex items-center gap-2 font-mono font-bold">
                      <CheckCircle2 className={`w-5 h-5 ${archetypes[result].color}`} />
                      {s}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="border-2 border-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-none bg-muted/30 h-full flex flex-col">
              <CardHeader>
                <CardTitle className="font-mono uppercase text-lg">Your Manifesto</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex items-center justify-center p-6">
                <blockquote className="font-serif italic text-xl md:text-2xl text-center text-primary leading-relaxed">
                  "{archetypes[result].quote}"
                </blockquote>
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-center gap-4">
            <Button onClick={resetQuiz} variant="outline" className="font-mono uppercase border-2 border-primary rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[1px] hover:shadow-none">
              <RefreshCcw className="mr-2 h-4 w-4" /> Retake Analysis
            </Button>
            <Link href="/orientation">
              <Button className="font-mono uppercase bg-primary text-secondary border-2 border-primary rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[1px] hover:shadow-none hover:bg-primary/90 font-bold">
                Access Dashboard <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-primary tracking-tighter mb-2">
            Culture <span className="text-emerald-600">Field Guide</span>
          </h1>
          <p className="text-sm text-muted-foreground">by Jamie Notter</p>
        </div>
        
        <div className="mb-8 text-center">
          <h2 className="font-mono text-2xl font-bold mb-2">System Diagnostics: Identity Check</h2>
          <p className="text-muted-foreground">Answer honestly. There are no wrong answers, only different vectors of change.</p>
        </div>

        <Card className="border-2 border-primary shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] rounded-none">
          <CardHeader className="bg-muted/30 border-b border-primary border-dashed">
            <div className="flex justify-between items-center mb-2">
              <span className="font-mono text-xs font-bold uppercase text-muted-foreground">Query {currentQuestion + 1} of {questions.length}</span>
              <span className="font-mono text-xs font-bold uppercase text-primary">Progress: {Math.round(((currentQuestion) / questions.length) * 100)}%</span>
            </div>
            <div className="w-full bg-secondary/20 h-2 rounded-none">
              <div 
                className="bg-primary h-2 transition-all duration-300"
                style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
              ></div>
            </div>
          </CardHeader>
          <CardContent className="p-8">
            <h2 className="text-xl font-bold font-mono mb-8 leading-relaxed">
              {questions[currentQuestion].text}
            </h2>

            <RadioGroup value={answers[questions[currentQuestion].id]} onValueChange={(v) => handleOptionSelect(v)}>
              {questions[currentQuestion].options.map((option, index) => (
                <div key={index} className="flex items-start space-x-3 mb-4">
                  <RadioGroupItem value={option.value} id={`q${questions[currentQuestion].id}-${index}`} className="mt-1" />
                  <Label 
                    htmlFor={`q${questions[currentQuestion].id}-${index}`}
                    className="text-base font-medium cursor-pointer leading-normal pl-2 hover:text-primary transition-colors"
                  >
                    {option.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </CardContent>
          <CardFooter className="bg-muted/30 border-t border-primary border-dashed p-6 flex justify-end">
            <Button 
              onClick={handleNext} 
              disabled={!answers[questions[currentQuestion].id]}
              className="font-mono uppercase bg-primary text-secondary font-bold rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[1px] hover:shadow-none hover:bg-primary/90 disabled:opacity-50 disabled:shadow-none"
            >
              {currentQuestion === questions.length - 1 ? "Analyze Results" : "Next Query"} <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
}
