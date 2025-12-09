import { db } from "../server/db";
import { contentItems } from "../shared/schema";

const contentData = [
  // PATTERN SPOTTING - Culture patterns with real examples
  {
    category: "pattern_spotting",
    title: "Incomplete Innovation",
    content: "Organizations with this pattern value the concepts of innovation more than the practices. They embrace creativity and future-focus, but resist experimentation, beta testing, and sharing unfinished work for feedback.",
    example: "Your company holds monthly brainstorming sessions and celebrates 'innovative thinking,' but when someone proposes actually testing a new approach with real customers, leadership says 'we need more data first.' Lots of brainstorming, zero shipping.",
    source: "Top 5 Culture Problems",
    tags: ["innovation", "experimentation", "risk-taking"],
  },
  {
    category: "pattern_spotting",
    title: "Heavy Agility",
    content: "This pattern appears when organizations claim to value speed and adaptability but maintain bureaucratic processes that slow everything down. They talk about being nimble while requiring 6 approvals for small decisions.",
    example: "The CEO talks about 'moving fast and breaking things' at the all-hands, but your expense report still needs 4 signatures and takes 3 weeks to process. The language says agile, but the systems say 1995.",
    source: "Top 5 Culture Problems",
    tags: ["agility", "bureaucracy", "speed", "decision-making"],
  },
  {
    category: "pattern_spotting",
    title: "Awkward Collaboration",
    content: "Teams value collaboration in theory but lack the structures, tools, or trust to make it work. Cross-functional work feels forced, silos persist, and 'collaboration' means more meetings rather than better outcomes.",
    example: "Every project now has a 'cross-functional team' but people from different departments barely talk except in the weekly status meeting. Real decisions still happen within departmental silos afterward.",
    source: "Top 5 Culture Problems",
    tags: ["collaboration", "silos", "teamwork", "communication"],
  },
  {
    category: "pattern_spotting",
    title: "The Meeting After the Meeting",
    content: "When the real decisions and honest conversations happen after the official meeting ends, it reveals a culture where psychological safety is lacking and hierarchy overrides honest dialogue.",
    example: "In the leadership meeting, everyone nods along with the new initiative. In the parking lot afterward, three VPs agree it will never work and start planning workarounds. The 'real' meeting was never in the conference room.",
    source: "How Culture Really Works",
    tags: ["meetings", "psychological-safety", "transparency", "trust"],
  },
  {
    category: "pattern_spotting",
    title: "Values-Behavior Gap",
    content: "The disconnect between stated core values and actual daily behaviors. Organizations post values on walls but don't hold people accountable to them—especially leaders and high performers.",
    example: "The wall says 'Respect' but the top salesperson regularly berates support staff and nothing happens. When asked, leadership says 'well, they bring in 40% of revenue.' The real value is revenue, not respect.",
    source: "How Culture Really Works",
    tags: ["values", "accountability", "behavior", "leadership"],
  },

  // EXPERIMENTATION PROMPTS - Small experiments to try
  {
    category: "experimentation_prompt",
    title: "The 5-Minute Debrief",
    content: "After your next meeting, spend 5 minutes with one colleague discussing: What was said vs. what was meant? What was left unsaid? This small ritual surfaces hidden dynamics without requiring formal change.",
    example: "Try it after your next team meeting. Ask a trusted colleague: 'What do you think people really felt about that decision?' Compare notes. You'll be surprised what surfaces.",
    source: "Culture Management Practices",
    tags: ["meetings", "reflection", "communication"],
  },
  {
    category: "experimentation_prompt",
    title: "Decision Speed Test",
    content: "Pick one low-stakes decision that normally requires multiple approvals. Get permission to make it yourself, just this once. Document how long it takes and what happens. Use the data to propose a permanent change.",
    example: "That $50 supply order that needs 3 signatures? Ask if you can approve it yourself just once. Track the time saved. Present the math to leadership.",
    source: "Agility Practices",
    tags: ["decision-making", "autonomy", "bureaucracy"],
  },
  {
    category: "experimentation_prompt",
    title: "Invite the Outsider",
    content: "Invite someone from a completely different department to your next team meeting as a 'fresh eyes' observer. Ask them afterward: What confused you? What seemed unnecessary? What would you do differently?",
    example: "Invite someone from Finance to your Marketing team meeting. Their confusion about your processes often reveals blind spots you've stopped noticing.",
    source: "Collaboration Experiments",
    tags: ["perspective", "silos", "fresh-eyes"],
  },
  {
    category: "experimentation_prompt",
    title: "The Honest Check-In",
    content: "Start your next one-on-one by asking: 'What's one thing about how we work that frustrates you that you haven't mentioned?' Then listen without defending. Take notes. Thank them.",
    example: "Most 1:1s stay surface-level. This question cuts through. You might hear about a process that's been annoying them for months—something easily fixable that you never knew about.",
    source: "Psychological Safety Practices",
    tags: ["feedback", "trust", "one-on-one"],
  },
  {
    category: "experimentation_prompt",
    title: "Ship Something Unfinished",
    content: "Share a work-in-progress with a stakeholder before it's 'ready.' Ask for feedback explicitly. Notice: How uncomfortable does this feel? How useful was the early feedback? What assumptions did it challenge?",
    example: "Send that draft proposal when it's 70% done. Say: 'This isn't finished—I'd love your early input.' Most people find the feedback at 70% is far more useful than feedback at 100%.",
    source: "Innovation Experiments",
    tags: ["feedback", "iteration", "perfectionism"],
  },

  // MINDSET SHIFTS - Myth-busting from research
  {
    category: "mindset_shift",
    title: "Culture Is Not Perks",
    content: "Foosball tables and free snacks are not culture. Culture is the collection of words, actions, thoughts, and things that clarify 'how things work around here.' Perks are surface; culture is substance.",
    example: "A company with terrible culture can have amazing perks. A company with amazing culture might have a modest office. Don't confuse the decoration for the foundation.",
    source: "How Culture Really Works",
    tags: ["perks", "definition", "fundamentals"],
  },
  {
    category: "mindset_shift",
    title: "Culture Is Tangible and Measurable",
    content: "Culture feels 'soft' and unmeasurable, but it's not. You can observe it in behaviors, decisions, and artifacts. You can measure it through patterns. You can change it through processes. Stop treating culture like magic.",
    example: "You can literally count things: How many levels of approval for a $100 decision? How many minutes in meetings vs. doing work? These numbers reveal culture more than any values poster.",
    source: "How Culture Really Works",
    tags: ["measurement", "tangible", "data"],
  },
  {
    category: "mindset_shift",
    title: "You Don't Need Permission",
    content: "Culture change doesn't require a mandate from the CEO. It starts with individuals changing their own behaviors within their sphere of influence. You can change how YOUR team operates. Start there.",
    example: "You can't change the whole company's meeting culture. But you CAN change how YOUR meetings run. You CAN model different behavior. Culture spreads through example, not memos.",
    source: "Maturity Model",
    tags: ["agency", "permission", "bottom-up"],
  },
  {
    category: "mindset_shift",
    title: "Core Values Usually Fail",
    content: "89% of companies have documented core values, yet most employees can't name them. Generic values like 'integrity' and 'excellence' don't drive behavior because they don't specify what to actually DO differently.",
    example: "Quick test: Can you name your company's core values without looking? Can you describe a specific behavior each value demands? If not, your values aren't working.",
    source: "Maturity Model",
    tags: ["values", "behavior", "specificity"],
  },
  {
    category: "mindset_shift",
    title: "Culture Affects Everything",
    content: "Strategy and operations are important, but culture is the water they swim in. A weak culture drags down both strategy and execution. Brilliant strategy with toxic culture still fails.",
    example: "That silo conflict between Marketing and Sales? It limits strategy execution AND slows operations. You'll still hit your numbers, but you won't be amazing. Culture is the ceiling.",
    source: "Top 5 Culture Problems",
    tags: ["strategy", "execution", "fundamentals"],
  },

  // REFLECTION QUESTIONS - Self-analysis using frameworks
  {
    category: "reflection_question",
    title: "What Level Is Your Culture Management?",
    content: "Culture maturity has levels: Unintended (no conscious attention), Idealized (values on walls but disconnected from behavior), Managed (actively measured and adjusted). Where does your organization fall?",
    example: "Ask yourself: Do we have documented values? Are they connected to specific behaviors? Do we measure whether people follow them? Do we adjust based on data? Your answers reveal your level.",
    source: "Maturity Model",
    tags: ["maturity", "assessment", "levels"],
  },
  {
    category: "reflection_question",
    title: "What Do Your Artifacts Say?",
    content: "Look at the physical environment, tools, and documents in your workplace. What do they reveal about what's truly valued? The open office says 'collaboration' but the noise-canceling headphones say 'leave me alone.'",
    example: "Walk through your office (or Slack channels) with fresh eyes. What's on the walls? What tools do people use? What's the state of shared spaces? These artifacts reveal culture more honestly than any statement.",
    source: "How Culture Really Works",
    tags: ["artifacts", "observation", "physical-environment"],
  },
  {
    category: "reflection_question",
    title: "Where Does Behavior Contradict Words?",
    content: "Identify one area where what your organization SAYS differs from what it DOES. This gap is where culture problems live. The bigger the gap, the more cynicism you'll find.",
    example: "'We value work-life balance' + emails expected at 11pm = gap. 'We empower teams' + every decision needs VP approval = gap. Find your gaps.",
    source: "How Culture Really Works",
    tags: ["words-vs-actions", "gaps", "consistency"],
  },
  {
    category: "reflection_question",
    title: "What Would You Change If You Could?",
    content: "If you had complete authority for one day, what's one process or practice you would change? Now ask: What's actually stopping you from proposing or piloting this change?",
    example: "That weekly status meeting everyone hates? Why does it exist? What would happen if you proposed an alternative? Often the barriers are assumed, not real.",
    source: "Culture Change Practices",
    tags: ["agency", "barriers", "change"],
  },
  {
    category: "reflection_question",
    title: "Who Gets Rewarded Here?",
    content: "Look at who gets promoted, praised, and protected in your organization. What behaviors do they exhibit? That's your real culture—regardless of what's written on the values poster.",
    example: "The person who got the last promotion: Were they collaborative or competitive? Did they take risks or play it safe? Did they challenge leadership or agree? There's your answer.",
    source: "How Culture Really Works",
    tags: ["rewards", "promotion", "real-values"],
  },

  // MICRO-STRATEGIES - Tactical approaches
  {
    category: "micro_strategy",
    title: "Document the Gap",
    content: "When you notice a values-behavior gap, write it down specifically. 'We say X, but we do Y.' Collect these over a month. Patterns emerge that make the problem concrete and discussable.",
    example: "Keep a simple log: Date, What We Say, What We Did. After 30 days, you'll have data, not just feelings. Data opens conversations that feelings can't.",
    source: "Culture Change Practices",
    tags: ["documentation", "gaps", "evidence"],
  },
  {
    category: "micro_strategy",
    title: "Find One Ally",
    content: "You don't need company-wide buy-in to start. Find one person who shares your frustration and agrees to experiment together. Two people changing behavior is more powerful than one person complaining.",
    example: "That colleague who also rolls their eyes at the inefficient process? Approach them: 'What if we tried something different, just between us?' Start small, show results, expand.",
    source: "Bottom-Up Change",
    tags: ["allies", "coalition", "starting-small"],
  },
  {
    category: "micro_strategy",
    title: "Make It About Results",
    content: "Frame culture changes in terms of business outcomes, not feelings. 'This new meeting format will save 4 hours per week' is more persuasive than 'This will improve morale.'",
    example: "Calculate the cost: 8 people × 1-hour meeting × $75/hour = $600 per meeting. 'What if we could cut this in half?' Now you're speaking leadership's language.",
    source: "Culture Change Practices",
    tags: ["business-case", "outcomes", "persuasion"],
  },
  {
    category: "micro_strategy",
    title: "Pilot, Don't Propose",
    content: "Instead of proposing a change and waiting for approval, run a small pilot and report results. 'We tried X for two weeks and here's what happened' is harder to reject than 'Can we try X?'",
    example: "Don't ask permission to change the meeting format. Just run YOUR meeting differently once. Collect feedback. Present what you learned. Now you have evidence, not just an idea.",
    source: "Experimentation Approach",
    tags: ["pilot", "evidence", "action"],
  },
  {
    category: "micro_strategy",
    title: "Celebrate Small Wins",
    content: "When a small change works, make it visible. Share the success story. Recognition creates momentum and attracts allies. Most culture change fails because early wins go unnoticed.",
    example: "That process improvement you made? Write a short Slack post about it. 'We tried X. It saved us Y hours. Here's what we learned.' You'll be surprised who responds.",
    source: "Change Management",
    tags: ["wins", "visibility", "momentum"],
  },
];

async function seedContent() {
  console.log("Seeding content library...");
  
  try {
    // Insert all content items
    for (const item of contentData) {
      await db.insert(contentItems).values(item).onConflictDoNothing();
    }
    
    console.log(`Successfully seeded ${contentData.length} content items`);
  } catch (error) {
    console.error("Error seeding content:", error);
    throw error;
  }
}

seedContent()
  .then(() => {
    console.log("Content seeding complete!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Failed to seed content:", error);
    process.exit(1);
  });
