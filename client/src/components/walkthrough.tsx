import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { X, ArrowRight, ArrowLeft, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface WalkthroughStep {
  id: string;
  title: string;
  content: string;
  target?: string;
  position?: "top" | "bottom" | "left" | "right" | "center";
}

const walkthroughSteps: WalkthroughStep[] = [
  {
    id: "welcome",
    title: "Welcome to Culture Field Guide!",
    content: "Let's take a quick tour of your toolkit for driving culture change from the inside. This will only take a minute.",
    position: "center",
  },
  {
    id: "dashboard",
    title: "Your Dashboard",
    content: "This is your home base. You'll see your daily prompt, recent activity, and quick actions to keep your culture work on track.",
    target: "[href='/']",
    position: "right",
  },
  {
    id: "field-notes",
    title: "Field Notes",
    content: "Your private journal for observing workplace patterns. Use WATS prompts (Words, Actions, Thoughts, Stuff) to capture what you notice.",
    target: "[href='/journal']",
    position: "right",
  },
  {
    id: "library",
    title: "Content Library",
    content: "Browse 100+ prompts, patterns, and strategies. Save your favorites with the bookmark icon, and share insights with your network.",
    target: "[href='/library']",
    position: "right",
  },
  {
    id: "saved",
    title: "Saved Items",
    content: "Quick access to content you've bookmarked. Build your personal collection of culture-change tactics.",
    target: "[href='/saved']",
    position: "right",
  },
  {
    id: "deep-dive",
    title: "Deep Dive",
    content: "Go deeper with Jamie Notter's research-based frameworks - the Culture Maturity Model, Pattern Recognition, and more.",
    target: "[href='/deep-dive']",
    position: "right",
  },
  {
    id: "tracker",
    title: "Impact Tracker",
    content: "Log your experiments and track what's working. Small tweaks add up to big culture shifts over time.",
    target: "[href='/tracker']",
    position: "right",
  },
  {
    id: "complete",
    title: "You're Ready!",
    content: "Start by exploring today's prompt on your dashboard, or browse the library for inspiration. Remember: culture change starts with you noticing patterns others miss.",
    position: "center",
  },
];

const WALKTHROUGH_KEY = "culture-field-guide-walkthrough-complete";

export function useWalkthrough(onComplete?: () => void) {
  const [isActive, setIsActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const startWalkthrough = useCallback(() => {
    setCurrentStep(0);
    setIsActive(true);
  }, []);

  const endWalkthrough = useCallback(() => {
    setIsActive(false);
    localStorage.setItem(WALKTHROUGH_KEY, "true");
    if (onComplete) {
      onComplete();
    }
  }, [onComplete]);

  const nextStep = useCallback(() => {
    if (currentStep < walkthroughSteps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      endWalkthrough();
    }
  }, [currentStep, endWalkthrough]);

  const prevStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  }, [currentStep]);

  const shouldShowWalkthrough = useCallback(() => {
    return !localStorage.getItem(WALKTHROUGH_KEY);
  }, []);

  return {
    isActive,
    currentStep,
    totalSteps: walkthroughSteps.length,
    step: walkthroughSteps[currentStep],
    startWalkthrough,
    endWalkthrough,
    nextStep,
    prevStep,
    shouldShowWalkthrough,
  };
}

export function WalkthroughOverlay({
  isActive,
  step,
  currentStep,
  totalSteps,
  onNext,
  onPrev,
  onClose,
}: {
  isActive: boolean;
  step: WalkthroughStep;
  currentStep: number;
  totalSteps: number;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
}) {
  const [position, setPosition] = useState({ top: 0, left: 0, arrowDirection: "left" as "left" | "top" });
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    if (!isActive || !step.target) {
      setTargetRect(null);
      return;
    }

    let attempts = 0;
    let retryTimer: NodeJS.Timeout;

    const updatePosition = () => {
      const target = document.querySelector(step.target!);
      if (target) {
        const rect = target.getBoundingClientRect();
        setTargetRect(rect);
        
        const cardWidth = 340;
        const cardHeight = 200;
        const padding = 16;
        
        // Position card to the right of the nav item (sidebar is on left)
        let top = rect.top;
        let left = rect.right + padding;
        let arrowDirection: "left" | "top" = "left";
        
        // If it would go off the right edge, position below instead
        if (left + cardWidth > window.innerWidth - padding) {
          left = rect.left;
          top = rect.bottom + padding;
          arrowDirection = "top";
        }
        
        // Make sure it doesn't go off the bottom
        if (top + cardHeight > window.innerHeight - padding) {
          top = window.innerHeight - cardHeight - padding;
        }
        
        // Make sure it doesn't go off the top
        if (top < padding) {
          top = padding;
        }
        
        setPosition({ top, left, arrowDirection });
      } else if (attempts < 10) {
        // Retry finding the target element after a short delay
        attempts++;
        retryTimer = setTimeout(updatePosition, 100);
      } else {
        // After max retries, skip to next step or show centered
        setTargetRect(null);
      }
    };

    // Initial delay to wait for DOM elements to render
    const initialTimer = setTimeout(updatePosition, 50);
    window.addEventListener("resize", updatePosition);
    
    return () => {
      clearTimeout(initialTimer);
      clearTimeout(retryTimer);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isActive, step, currentStep]);

  if (!isActive) return null;

  // Show centered if no target, position is center, or target element wasn't found
  const isCenter = step.position === "center" || !step.target || (step.target && !targetRect);

  return (
    <>
      {/* Semi-transparent overlay that doesn't cover the sidebar */}
      <div 
        className="fixed inset-0 z-50 pointer-events-none"
        style={{ background: 'linear-gradient(to right, transparent 256px, rgba(0,0,0,0.4) 256px)' }}
      />
      {/* Clickable area to close (only on the darkened part) */}
      <div 
        className="fixed top-0 right-0 bottom-0 z-50"
        style={{ left: '256px' }}
        onClick={onClose}
      />
      
      {/* Highlight the target element - make it pop with glow effect */}
      {step.target && targetRect && (
        <style>{`
          ${step.target} {
            position: relative;
            z-index: 51 !important;
            background: white !important;
            box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.8), 0 0 20px rgba(16, 185, 129, 0.4) !important;
            border-radius: 4px;
          }
        `}</style>
      )}

      <Card
        className={cn(
          "fixed z-[52] w-[340px] shadow-2xl border-2 border-emerald-500 rounded-none animate-in fade-in duration-200",
          isCenter && "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        )}
        style={!isCenter ? { top: position.top, left: position.left } : undefined}
        data-testid="walkthrough-card"
      >
        {/* Arrow pointer */}
        {!isCenter && (
          <div 
            className={cn(
              "absolute w-3 h-3 bg-card border-emerald-500 rotate-45",
              position.arrowDirection === "left" && "-left-1.5 top-4 border-l-2 border-b-2",
              position.arrowDirection === "top" && "left-4 -top-1.5 border-l-2 border-t-2"
            )}
          />
        )}
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <CardTitle className="font-mono text-lg">{step.title}</CardTitle>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} className="h-6 w-6" data-testid="button-close-walkthrough">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm mb-4">{step.content}</p>
          
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground font-mono">
              {currentStep + 1} / {totalSteps}
            </span>
            <div className="flex gap-2">
              {currentStep > 0 && (
                <Button variant="outline" size="sm" onClick={onPrev} className="rounded-none" data-testid="button-prev-step">
                  <ArrowLeft className="h-4 w-4 mr-1" /> Back
                </Button>
              )}
              <Button size="sm" onClick={onNext} className="rounded-none" data-testid="button-next-step">
                {currentStep === totalSteps - 1 ? "Get Started" : "Next"}
                {currentStep < totalSteps - 1 && <ArrowRight className="h-4 w-4 ml-1" />}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}

export function WalkthroughTrigger({ onClick }: { onClick: () => void }) {
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={onClick}
      className="rounded-none gap-2"
      data-testid="button-start-walkthrough"
    >
      <Sparkles className="h-4 w-4" />
      Take a Tour
    </Button>
  );
}
