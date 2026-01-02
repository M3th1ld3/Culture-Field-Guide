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

interface PromptWithExamples {
  prompt: string;
  wordsExample: string;
  thoughtsExample: string;
  stuffExample: string;
  playbookExample: string;
}

const dailyPrompts: PromptWithExamples[] = [
  // Values & Behavior Gaps
  {
    prompt: "Where did you see someone protecting 'how we do things' over 'why we do things' today?",
    wordsExample: "In the project review, someone said 'That's not how we handle client requests' when a new approach was suggested...",
    thoughtsExample: "The team may believe that following established processes is safer than innovating, even when the old way isn't working...",
    stuffExample: "The 47-page process manual that no one has updated in 3 years but everyone references...",
    playbookExample: "Next time, I'll ask 'What problem was this process originally designed to solve?' to open discussion..."
  },
  {
    prompt: "What unwritten rule did you notice people following without questioning?",
    wordsExample: "No one schedules meetings before 10am even though it's not policy. When I asked why, people just shrugged...",
    thoughtsExample: "There might be an assumption that early meetings signal overwork, or that leadership prefers late starts...",
    stuffExample: "Looking at the calendar, all team meetings cluster between 10am-3pm despite flexible hours policy...",
    playbookExample: "I'll casually ask different team members about the 10am pattern to understand the real reason..."
  },
  {
    prompt: "When did someone's actions contradict what they said was important?",
    wordsExample: "Manager said 'work-life balance is our priority' then sent emails at 11pm expecting responses...",
    thoughtsExample: "Leadership may not realize how their behavior sets expectations regardless of stated policy...",
    stuffExample: "The Slack 'online' status showing managers active late at night, email timestamps from weekends...",
    playbookExample: "I'll use scheduled send for my own messages and mention it casually to normalize boundaries..."
  },
  {
    prompt: "Where did hierarchy override good ideas today?",
    wordsExample: "Junior developer's solution was dismissed until a senior person said the exact same thing 10 minutes later...",
    thoughtsExample: "The team may value who says something more than what is said. Ideas need 'sponsorship' to be heard...",
    stuffExample: "Meeting notes show ideas attributed to senior staff even when juniors proposed them first...",
    playbookExample: "I'll practice saying 'Building on what [junior person] said...' to credit original sources..."
  },
  {
    prompt: "What meeting could have been an email? What does that say about your culture?",
    wordsExample: "45-minute status update where 12 people listened to one person read bullet points aloud...",
    thoughtsExample: "Meetings may serve as visibility theater—people need to be 'seen' working rather than trusted to work...",
    stuffExample: "Calendar shows 6 recurring 'sync' meetings per week with no clear agendas or outcomes...",
    playbookExample: "For my next meeting, I'll send a pre-read and ask 'Do we still need to meet, or can we async this?'"
  },
  {
    prompt: "What value does your organization claim but rarely demonstrate?",
    wordsExample: "Website says 'We value transparency' but layoffs were announced with zero warning or explanation...",
    thoughtsExample: "The gap between stated values and lived values may indicate values are marketing, not operating principles...",
    stuffExample: "Values poster in lobby vs. actual performance review criteria that mention none of those values...",
    playbookExample: "I'll find one small way to model the stated value authentically this week and note what happens..."
  },
  {
    prompt: "When did 'that's just how things are done here' stop a good idea?",
    wordsExample: "Suggested a simpler approval process and was told 'We've always needed three signatures'...",
    thoughtsExample: "Historical processes may have outlived their original purpose but persist through inertia...",
    stuffExample: "The approval form still has a field for a department that was eliminated two years ago...",
    playbookExample: "I'll research when and why the three-signature rule started to understand if it's still relevant..."
  },
  {
    prompt: "Who got recognized today, and what does that reveal about real priorities?",
    wordsExample: "Employee of the month went to someone who worked 80-hour weeks, not the person who improved a process...",
    thoughtsExample: "Recognition may reward visible effort over actual impact, reinforcing hustle culture...",
    stuffExample: "Award wall shows photos of people described as 'always available' and 'first in, last out'...",
    playbookExample: "I'll publicly thank someone for a smart efficiency win to model different recognition criteria..."
  },
  
  // Decision Making
  {
    prompt: "Who actually made decisions today vs. who was supposed to?",
    wordsExample: "The team lead deferred to the VP even though the decision was supposed to be the lead's call...",
    thoughtsExample: "Decision rights may be unclear, or people may not feel empowered to use the authority they have...",
    stuffExample: "RACI chart says team lead is the 'Decider' but meeting notes show VP making final calls...",
    playbookExample: "I'll ask 'Who owns this decision?' at the start of discussions to clarify accountability..."
  },
  {
    prompt: "What decision took too long because too many people had to approve?",
    wordsExample: "Simple vendor choice took 3 weeks because it needed sign-off from 5 different stakeholders...",
    thoughtsExample: "Approval layers may exist from past mistakes, creating bottlenecks that slow everything down...",
    stuffExample: "Email chain with 47 messages just to approve a $500 software purchase...",
    playbookExample: "I'll document the time and cost of this approval process to make a case for streamlining..."
  },
  {
    prompt: "When did someone make a decision alone that should have involved others?",
    wordsExample: "Manager changed the project timeline without consulting the team who has to deliver it...",
    thoughtsExample: "Speed may be valued over buy-in, or the person may not realize who is affected by their choices...",
    stuffExample: "Slack announcement of new deadline with no discussion thread, just reactions...",
    playbookExample: "I'll ask 'Who else should weigh in on this?' before my own decisions to model inclusion..."
  },
  {
    prompt: "What information was hoarded instead of shared today?",
    wordsExample: "Found out a colleague knew about a policy change for weeks but didn't tell the team...",
    thoughtsExample: "Information may be treated as power, or sharing might not be rewarded or expected...",
    stuffExample: "Important updates buried in emails to individuals instead of posted in team channels...",
    playbookExample: "I'll start a weekly 'things I learned' share in our team channel to normalize transparency..."
  },
  {
    prompt: "Where did fear of being wrong prevent someone from speaking up?",
    wordsExample: "In post-mortem, people stayed quiet until the manager spoke first, then agreed with everything...",
    thoughtsExample: "Being wrong may carry social or career costs that outweigh the value of contributing...",
    stuffExample: "Meeting recordings show long silences after open questions, then rush to agree with first speaker...",
    playbookExample: "I'll share my own uncertainty first: 'I might be wrong, but...' to make dissent safer..."
  },
  {
    prompt: "What decision was made in a hallway or Slack DM instead of a meeting?",
    wordsExample: "Major project pivot was decided between two people over coffee, announced as fait accompli...",
    thoughtsExample: "Real decisions may happen in informal spaces, making formal meetings performative...",
    stuffExample: "DM history shows key choices made privately, then 'discussed' in meetings for show...",
    playbookExample: "I'll bring informal decisions back to the group: 'X and I discussed this—what does everyone think?'"
  },
  
  // Communication Patterns
  {
    prompt: "What went unsaid in a meeting today that everyone was thinking?",
    wordsExample: "Everyone knew the project was behind but no one mentioned it when the executive asked for updates...",
    thoughtsExample: "Bad news may be seen as career-limiting, creating a culture of optimistic reporting...",
    stuffExample: "Status reports all green even though private Slacks show red flags everywhere...",
    playbookExample: "I'll name the elephant: 'Can we talk about the timeline risk everyone's worried about?'"
  },
  {
    prompt: "When did someone's tone contradict their words?",
    wordsExample: "Manager said 'I'm open to feedback' with crossed arms and a tight smile...",
    thoughtsExample: "People may say the right things but signal through body language that they don't mean it...",
    stuffExample: "Video recording of 'open door' announcement shows closed body language, quick subject changes...",
    playbookExample: "I'll pay attention to my own tone and posture when asking for input to ensure alignment..."
  },
  {
    prompt: "What feedback was given indirectly that should have been direct?",
    wordsExample: "Instead of telling me directly, my manager told my colleague to 'mention' I should change my approach...",
    thoughtsExample: "Direct feedback may feel too confrontational, but indirect feedback creates confusion and mistrust...",
    stuffExample: "Passive-aggressive Slack messages, CC'ing managers instead of addressing issues directly...",
    playbookExample: "I'll practice direct feedback: 'I want to share something directly rather than indirectly...'"
  },
  {
    prompt: "Where did 'reply all' reveal something about power dynamics?",
    wordsExample: "Junior person's suggestion got no response until senior person replied supporting it...",
    thoughtsExample: "Email threads may show whose voice carries weight and whose gets ignored...",
    stuffExample: "Email analytics showing response rates vary dramatically by sender's title...",
    playbookExample: "I'll make a point to respond to and amplify good ideas regardless of who sends them..."
  },
  {
    prompt: "What question did someone avoid asking to avoid conflict?",
    wordsExample: "Nobody asked why we're still doing the project after the business case changed...",
    thoughtsExample: "Questioning leadership decisions may be seen as disloyal or career-limiting...",
    stuffExample: "Meeting notes show questions about 'how' but never 'why' or 'should we'...",
    playbookExample: "I'll ask the uncomfortable question with curiosity: 'Help me understand the thinking behind...'"
  },
  {
    prompt: "When did jargon or buzzwords obscure meaning instead of creating it?",
    wordsExample: "'We need to leverage our synergies to drive stakeholder value' said in a meeting with no follow-up clarity...",
    thoughtsExample: "Jargon may serve as a shield to avoid committing to specific actions or outcomes...",
    stuffExample: "Strategy document full of buzzwords but no concrete metrics or accountabilities...",
    playbookExample: "I'll practice asking 'Can you give me a specific example of what that looks like?'"
  },
  
  // Psychological Safety
  {
    prompt: "Who felt safe to disagree openly today?",
    wordsExample: "Only the VP's direct reports pushed back on the proposal; everyone else stayed silent...",
    thoughtsExample: "Safety to disagree may depend on rank, tenure, or relationship with the leader...",
    stuffExample: "Meeting transcripts show dissent only from senior staff, agreement from everyone else...",
    playbookExample: "I'll explicitly invite dissent: 'What am I missing? What could go wrong with this?'"
  },
  {
    prompt: "What mistake was hidden instead of learned from?",
    wordsExample: "Team quietly fixed a customer-facing bug without telling anyone or documenting what happened...",
    thoughtsExample: "Admitting mistakes may feel riskier than hiding them, blocking organizational learning...",
    stuffExample: "No incident reports filed this quarter despite multiple production issues everyone knows about...",
    playbookExample: "I'll share my own mistake openly: 'I messed up X. Here's what I learned...'"
  },
  {
    prompt: "When did someone get defensive instead of curious?",
    wordsExample: "When asked about the delay, project manager immediately listed excuses instead of exploring causes...",
    thoughtsExample: "Questions may feel like attacks, triggering defense mode instead of learning mode...",
    stuffExample: "Email thread shows escalating justifications rather than problem-solving...",
    playbookExample: "I'll model curiosity when questioned: 'That's a fair point. Let me think about that...'"
  },
  {
    prompt: "Where was vulnerability punished or rewarded today?",
    wordsExample: "Someone admitted they didn't understand the strategy and got a condescending explanation...",
    thoughtsExample: "Asking for help may be seen as weakness rather than strength in this culture...",
    stuffExample: "Performance reviews mention 'needs to be more independent' for people who ask questions...",
    playbookExample: "I'll reward vulnerability: 'Great question. I'm glad you asked because others probably wondered too...'"
  },
  {
    prompt: "What risk did someone avoid because failure wasn't safe?",
    wordsExample: "Team chose the 'safe' vendor even though the innovative option could have been transformative...",
    thoughtsExample: "When failure is punished, people optimize for not losing rather than winning...",
    stuffExample: "Project proposals all look similar—no bold ideas, just incremental improvements...",
    playbookExample: "I'll propose a 'safe-to-fail' experiment: small enough to learn, bounded enough to limit damage..."
  },
  {
    prompt: "Who spoke up for the first time, and what made that possible?",
    wordsExample: "New hire asked a fundamental question in a meeting and the manager thanked them warmly...",
    thoughtsExample: "First-time speakers need explicit invitation and positive reinforcement to keep contributing...",
    stuffExample: "Chat log shows quiet people participating after leader explicitly asked for their input...",
    playbookExample: "I'll ask specifically: 'Sarah, you've been quiet—I'd love to hear your perspective...'"
  },
  
  // Innovation & Change
  {
    prompt: "What new idea was dismissed without exploration today?",
    wordsExample: "Someone suggested a new tool and was told 'We don't have budget for that' without any discussion...",
    thoughtsExample: "Ideas may be killed with false constraints before their potential is even considered...",
    stuffExample: "Idea submission system with 200 entries and 2 implementations...",
    playbookExample: "I'll ask 'What would have to be true for this to work?' instead of listing obstacles..."
  },
  {
    prompt: "Where did 'we tried that before' shut down conversation?",
    wordsExample: "Proposal for flexible work was dismissed because 'we tried that in 2019 and it didn't work'...",
    thoughtsExample: "Past failures may be used to avoid present discomfort of trying again under new conditions...",
    stuffExample: "List of 'things we've tried' used as a shield against any similar-sounding proposals...",
    playbookExample: "I'll ask 'What was different then? What's different now?' to reopen closed doors..."
  },
  {
    prompt: "What process is everyone frustrated with but no one is changing?",
    wordsExample: "Everyone complains about the expense report system but submits to it weekly...",
    thoughtsExample: "The cost of complaining may feel lower than the cost of driving change...",
    stuffExample: "Slack channel dedicated to venting about the process, zero messages about fixing it...",
    playbookExample: "I'll move from complaint to proposal: 'I'm frustrated too. What if we tried...?'"
  },
  {
    prompt: "When did perfectionism prevent progress?",
    wordsExample: "Launch delayed another month because stakeholders wanted 'just a few more tweaks'...",
    thoughtsExample: "Perfect may be the enemy of good, and 'not ready' may mask fear of failure...",
    stuffExample: "Project timeline showing 3 launch dates, each pushed back for 'polish'...",
    playbookExample: "I'll ask 'What's the minimum we need to learn?' to shift from perfection to progress..."
  },
  {
    prompt: "What's the smallest change that would make the biggest difference?",
    wordsExample: "Just moving standup from 9am to 9:30am would let parents do school dropoff...",
    thoughtsExample: "Small changes may be overlooked because they seem too simple to matter...",
    stuffExample: "List of requested changes, sorted by effort—tiny items never prioritized...",
    playbookExample: "I'll identify one small change and just do it, then share the impact..."
  },
  {
    prompt: "Where is your organization solving yesterday's problems instead of tomorrow's?",
    wordsExample: "Still optimizing office space utilization when hybrid work has fundamentally changed needs...",
    thoughtsExample: "Organizations may fight the last war because it's familiar and measurable...",
    stuffExample: "Strategic plan full of 2019 priorities, no mention of AI or remote work reality...",
    playbookExample: "I'll ask 'Is this still the right problem to solve?' in my next planning session..."
  },
  
  // Collaboration & Silos
  {
    prompt: "What information does another team need that they don't have?",
    wordsExample: "Marketing launched a campaign without knowing product had changed the feature set...",
    thoughtsExample: "Teams may assume others know what they know, or not see cross-functional sharing as their job...",
    stuffExample: "Product roadmap in a folder that marketing doesn't have access to...",
    playbookExample: "I'll create a one-page summary of our work and share it proactively with adjacent teams..."
  },
  {
    prompt: "When did departments compete instead of collaborate?",
    wordsExample: "Sales and product fighting over who gets credit for a customer win instead of celebrating together...",
    thoughtsExample: "Incentives and recognition may pit teams against each other instead of aligning them...",
    stuffExample: "Bonus structure that rewards individual team metrics, not company outcomes...",
    playbookExample: "I'll publicly credit the other team's contribution to our shared success..."
  },
  {
    prompt: "What work was duplicated because teams didn't talk?",
    wordsExample: "Discovered another team built the same dashboard we just spent two weeks creating...",
    thoughtsExample: "Lack of visibility across teams may waste resources and create frustration...",
    stuffExample: "Two nearly identical tools maintained by different teams who didn't know about each other...",
    playbookExample: "I'll post what I'm working on in a cross-team channel before starting major work..."
  },
  {
    prompt: "Where did 'not my job' prevent something good from happening?",
    wordsExample: "Bug was obvious to support team but they didn't report it because 'engineering handles bugs'...",
    thoughtsExample: "Role boundaries may be drawn too tightly, preventing natural collaboration...",
    stuffExample: "Job descriptions with rigid boundaries, no mention of cross-functional contribution...",
    playbookExample: "I'll step slightly outside my role to help and see what reaction I get..."
  },
  {
    prompt: "Who went out of their way to help across boundaries today?",
    wordsExample: "Designer stayed late to help engineer understand the UX rationale, not their job...",
    thoughtsExample: "Some people naturally bridge silos—they're worth studying and celebrating...",
    stuffExample: "Slack history showing certain people consistently answer questions outside their domain...",
    playbookExample: "I'll thank the boundary-crosser publicly and specifically for their help..."
  },
  {
    prompt: "What meeting included people who didn't need to be there?",
    wordsExample: "10-person meeting where 7 people never spoke or were asked to contribute...",
    thoughtsExample: "Inclusion may be confused with involvement—people invited for visibility, not value...",
    stuffExample: "Calendar invites with 15+ attendees, RACI chart showing only 3 needed...",
    playbookExample: "I'll ask 'Who actually needs to be in this room?' before sending my next invite..."
  },
  
  // Leadership Behaviors
  {
    prompt: "What did a leader say vs. what did they do today?",
    wordsExample: "VP said 'take risks' in all-hands, then criticized a team publicly for a failed experiment...",
    thoughtsExample: "Leaders may not realize their actions teach more than their words...",
    stuffExample: "All-hands recording praising innovation next to Slack thread criticizing failure...",
    playbookExample: "I'll align my own small actions with my stated values as a model..."
  },
  {
    prompt: "When did a manager take credit for a team's work?",
    wordsExample: "In exec presentation, manager said 'I delivered this' for a project the team did...",
    thoughtsExample: "Credit-taking may be unconscious, or rewarded by a system that values individual achievement...",
    stuffExample: "Presentation deck with manager's name on work done by 5 team members...",
    playbookExample: "I'll explicitly credit team members by name when presenting shared work..."
  },
  {
    prompt: "Where did leaders ask for feedback but not act on it?",
    wordsExample: "Annual survey shows same problems for 3 years, leadership presents same action plan...",
    thoughtsExample: "Asking for feedback may be performative, creating cynicism when nothing changes...",
    stuffExample: "Survey results folder with identical themes highlighted year after year...",
    playbookExample: "I'll close the loop on feedback I receive: 'You said X. Here's what I'm doing about it...'"
  },
  {
    prompt: "What behavior is tolerated in leaders that wouldn't be in others?",
    wordsExample: "Executive regularly interrupts and no one says anything; junior person was coached for the same...",
    thoughtsExample: "Power may create behavioral immunity that undermines fairness and trust...",
    stuffExample: "Performance reviews showing different standards applied at different levels...",
    playbookExample: "I'll hold myself to the same standard I expect from my team..."
  },
  {
    prompt: "When did a leader admit they didn't know something?",
    wordsExample: "Director said 'I don't know the answer, but let's figure it out together'...",
    thoughtsExample: "Admitting uncertainty takes courage and models psychological safety for others...",
    stuffExample: "Meeting where leader's 'I don't know' led to best brainstorming session in months...",
    playbookExample: "I'll practice saying 'I don't know' when I genuinely don't, and notice the response..."
  },
  {
    prompt: "What priority did leadership communicate that contradicted another priority?",
    wordsExample: "'Move fast' Monday, 'be careful' Wednesday, no acknowledgment of the conflict...",
    thoughtsExample: "Leaders may not see how conflicting messages create paralysis and frustration...",
    stuffExample: "Email chain showing contradictory directives within the same week...",
    playbookExample: "I'll ask 'Help me prioritize—if these conflict, which wins?' to surface the tension..."
  },
  
  // Time & Priorities
  {
    prompt: "What urgent task pushed out something important?",
    wordsExample: "Strategic planning workshop cancelled because of a 'fire' that turned out to be minor...",
    thoughtsExample: "Urgency may be a habit, and 'fires' may be manufactured or tolerated to avoid important work...",
    stuffExample: "Calendar showing recurring strategic meetings cancelled, reactive meetings never...",
    playbookExample: "I'll protect time for important-not-urgent by scheduling it first and defending it..."
  },
  {
    prompt: "Where did 'busy' become a badge of honor?",
    wordsExample: "'How are you?' 'So busy!' said with pride, as if rest would be shameful...",
    thoughtsExample: "Busyness may be conflated with importance or value, discouraging efficiency...",
    stuffExample: "Slack statuses all showing variations of 'slammed,' 'swamped,' 'drowning'...",
    playbookExample: "I'll answer 'How are you?' with something other than busy: 'Focused' or 'Good, thanks'..."
  },
  {
    prompt: "What meeting ran over because the real issue wasn't being addressed?",
    wordsExample: "Hour-long debate about slide formatting when the real tension was about ownership...",
    thoughtsExample: "Surface issues may mask deeper conflicts that feel too risky to address directly...",
    stuffExample: "Meeting notes showing circular discussion, same topics recurring meeting after meeting...",
    playbookExample: "I'll ask 'What's the real issue here?' when discussion spins without resolution..."
  },
  {
    prompt: "When did someone work on the wrong thing because goals were unclear?",
    wordsExample: "Spent two weeks on a report that wasn't needed because priorities shifted without notice...",
    thoughtsExample: "Poor communication of priorities may waste talent and create frustration...",
    stuffExample: "Multiple conflicting goal documents floating around with different priorities...",
    playbookExample: "I'll clarify 'What's most important this week?' at the start of each week..."
  },
  {
    prompt: "What's celebrated: working smart or working long?",
    wordsExample: "Award went to person who pulled all-nighters, not the one who finished early by being efficient...",
    thoughtsExample: "Visible effort may be rewarded over actual results, incentivizing performance of work...",
    stuffExample: "Employee spotlights emphasizing hours worked, not outcomes achieved...",
    playbookExample: "I'll praise efficiency: 'Love how you found a faster way to get the same result...'"
  },
  {
    prompt: "Where did short-term thinking override long-term value?",
    wordsExample: "Cut the training budget to make quarterly numbers, knowing it will hurt next year...",
    thoughtsExample: "Quarterly pressure may sacrifice sustainable success for immediate metrics...",
    stuffExample: "Budget allocations showing cuts to development, investment in quick wins...",
    playbookExample: "I'll ask 'What's the long-term cost of this short-term choice?' in budget discussions..."
  },
  
  // Physical Environment & Artifacts
  {
    prompt: "What does the physical workspace say about who matters?",
    wordsExample: "Executives have offices with windows; everyone else is in an open plan with no privacy...",
    thoughtsExample: "Space allocation may reveal actual hierarchy more honestly than org charts...",
    stuffExample: "Floor plan showing corner offices for leaders, cramped desks for individual contributors...",
    playbookExample: "I'll notice where people choose to work when they have a choice, and what that signals..."
  },
  {
    prompt: "What's on the walls that no one believes anymore?",
    wordsExample: "Mission statement from 2015 still displayed, but strategy has completely changed...",
    thoughtsExample: "Outdated artifacts may create cynicism when they don't match lived experience...",
    stuffExample: "Values poster listing 'transparency' in a company known for secrecy...",
    playbookExample: "I'll suggest updating or removing one artifact that no longer fits reality..."
  },
  {
    prompt: "What tool or system reflects outdated thinking?",
    wordsExample: "Still using a time-tracking system designed for manufacturing in a creative agency...",
    thoughtsExample: "Tools may encode old assumptions that no longer serve the current reality...",
    stuffExample: "Software requiring hourly logging when work is project-based and asynchronous...",
    playbookExample: "I'll document how the tool doesn't fit our work and propose a better alternative..."
  },
  {
    prompt: "Where does the org chart lie about how work actually gets done?",
    wordsExample: "Org chart shows neat reporting lines, but all real coordination happens through informal networks...",
    thoughtsExample: "Formal structure may not reflect actual influence and information flow...",
    stuffExample: "Org chart next to a network map of who actually talks to whom...",
    playbookExample: "I'll map actual decision flows for one project to reveal the informal structure..."
  },
  {
    prompt: "What document exists that no one uses?",
    wordsExample: "The 40-page onboarding guide that every new hire ignores in favor of asking colleagues...",
    thoughtsExample: "Documents may be created to check boxes rather than to be used...",
    stuffExample: "Wiki with hundreds of pages, analytics showing single-digit views...",
    playbookExample: "I'll find one unused document and either update it to be useful or delete it..."
  },
  {
    prompt: "What ritual has lost its meaning but continues anyway?",
    wordsExample: "Monthly all-hands where the same slides are presented, no one asks questions...",
    thoughtsExample: "Rituals may persist through inertia long after they've stopped adding value...",
    stuffExample: "Calendar showing recurring events with declining attendance over time...",
    playbookExample: "I'll ask 'What do we get from this ritual?' to either revive its meaning or retire it..."
  },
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
        promptText: entryType === 'prompted' ? todaysPrompt.prompt : (suggestedExperiment ? `${suggestedExperiment.title}: ${suggestedExperiment.content}` : null),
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
      <div className="max-w-3xl mx-auto w-full overflow-hidden px-1">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b pb-4 border-dashed">
          <div className="min-w-0">
            <h1 className="font-mono text-2xl md:text-3xl font-bold text-primary tracking-tight">Daily Field Notes</h1>
            <p className="text-muted-foreground font-mono text-xs md:text-sm mt-1 break-words">Capture observations. Analyze patterns. Drive change.</p>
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
            "grid w-full rounded-none h-auto p-0 bg-transparent gap-1 md:gap-2",
            suggestedExperiment ? "grid-cols-3" : "grid-cols-2"
          )}>
            {suggestedExperiment && (
              <TabsTrigger 
                value="suggested" 
                className="rounded-none border-2 border-secondary bg-secondary/20 data-[state=active]:bg-secondary data-[state=active]:text-primary py-2 md:py-3 text-xs md:text-sm"
                data-testid="tab-suggested"
              >
                <Lightbulb className="h-4 w-4 mr-1 md:mr-2" />
                <span className="hidden sm:inline">Suggested</span>
                <span className="sm:hidden">Try</span>
              </TabsTrigger>
            )}
            <TabsTrigger 
              value="prompted" 
              className="rounded-none border-2 border-primary data-[state=active]:bg-primary data-[state=active]:text-secondary py-2 md:py-3 text-xs md:text-sm"
              data-testid="tab-prompted"
            >
              <Sparkles className="h-4 w-4 mr-1 md:mr-2" />
              <span className="hidden sm:inline">Daily Prompt</span>
              <span className="sm:hidden">Prompt</span>
            </TabsTrigger>
            <TabsTrigger 
              value="open" 
              className="rounded-none border-2 border-primary data-[state=active]:bg-primary data-[state=active]:text-secondary py-2 md:py-3 text-xs md:text-sm"
              data-testid="tab-open"
            >
              <PenLine className="h-4 w-4 mr-1 md:mr-2" />
              <span className="hidden sm:inline">Open Entry</span>
              <span className="sm:hidden">Open</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="space-y-6">
          {/* Suggested Experiment Section */}
          {entryType === 'suggested' && suggestedExperiment && (
            <div className="bg-secondary text-primary p-4 md:p-6 shadow-[4px_4px_0px_0px_rgba(200,200,200,1)] relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2 opacity-20 hidden md:block">
                <Lightbulb className="h-24 w-24" />
              </div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <span className="bg-primary text-secondary px-2 py-0.5 text-xs font-mono font-bold uppercase">Suggested Experiment</span>
                </div>
                <p className="text-base md:text-xl font-mono font-bold leading-relaxed mb-2 break-words">
                  {suggestedExperiment.title}
                </p>
                <p className="text-sm opacity-80 leading-relaxed break-words">
                  {suggestedExperiment.content}
                </p>
              </div>
            </div>
          )}

          {/* Prompt Section (only for prompted entries) */}
          {entryType === 'prompted' && (
            <div className="bg-primary text-primary-foreground p-4 md:p-6 shadow-[4px_4px_0px_0px_rgba(200,200,200,1)] relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2 opacity-20 hidden md:block">
                <BrainCircuit className="h-24 w-24" />
              </div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <span className="bg-secondary text-primary px-2 py-0.5 text-xs font-mono font-bold uppercase">Today's Prompt</span>
                </div>
                <p className="text-base md:text-xl font-mono font-medium leading-relaxed break-words">
                  "{todaysPrompt.prompt}"
                </p>
              </div>
            </div>
          )}

          {/* Open Entry Header */}
          {entryType === 'open' && (
            <div className="bg-muted/50 border-2 border-dashed border-primary/30 p-4 md:p-6">
              <div className="flex items-center gap-2 mb-2">
                <PenLine className="h-5 w-5 text-primary" />
                <span className="font-mono font-bold text-primary text-sm md:text-base">Open Journal Entry</span>
              </div>
              <p className="text-xs md:text-sm text-muted-foreground break-words">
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
              <div className="bg-white border-2 border-primary p-4 md:p-8 space-y-4 md:space-y-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)] md:shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)]">
                <div className="space-y-2">
                  <Label htmlFor="observation" className="text-sm font-bold text-primary uppercase font-mono bg-muted inline-block px-2 py-1">Words & Actions (Observation)</Label>
                  <p className="text-xs text-muted-foreground font-mono mb-2">What was actually said or done? (Be specific, no interpretations yet)</p>
                  <Textarea 
                    id="observation"
                    value={observation}
                    onChange={(e) => setObservation(e.target.value)}
                    placeholder={entryType === 'prompted' ? `e.g., ${todaysPrompt.wordsExample}` : ""} 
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
                    placeholder={entryType === 'prompted' ? `e.g., ${todaysPrompt.thoughtsExample}` : ""} 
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
                    placeholder={entryType === 'prompted' ? `e.g., ${todaysPrompt.stuffExample}` : ""} 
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
                    placeholder={entryType === 'prompted' ? `e.g., ${todaysPrompt.playbookExample}` : ""} 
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
