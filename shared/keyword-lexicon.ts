export const keywordLexicon: Record<string, string[]> = {
  "conflict": ["difficult-conversations", "psychological-safety", "tension", "disagreement", "feedback"],
  "team dynamics": ["collaboration", "trust", "team-building", "relationships", "team"],
  "team": ["collaboration", "trust", "team-building", "relationships"],
  "management": ["leadership", "supervision", "managers", "boss"],
  "manager": ["leadership", "supervision", "managers", "boss"],
  "leadership": ["leadership", "management", "influence", "vision"],
  "personality": ["self-awareness", "communication", "preferences", "styles"],
  "personality test": ["self-awareness", "communication", "preferences"],
  "communication": ["communication", "feedback", "listening", "clarity", "transparency"],
  "feedback": ["feedback", "listening", "growth", "improvement", "difficult-conversations"],
  "trust": ["trust", "psychological-safety", "vulnerability", "relationships"],
  "change": ["change-management", "innovation", "transformation", "adaptation"],
  "innovation": ["innovation", "experimentation", "creativity", "risk-taking"],
  "culture": ["culture", "values", "norms", "beliefs", "behaviors"],
  "values": ["values", "culture", "beliefs", "norms"],
  "meetings": ["meetings", "collaboration", "time", "efficiency"],
  "meeting": ["meetings", "collaboration", "time", "efficiency"],
  "motivation": ["engagement", "purpose", "recognition", "growth"],
  "engagement": ["engagement", "motivation", "purpose", "recognition"],
  "toxic": ["psychological-safety", "trust", "difficult-conversations", "boundaries"],
  "burnout": ["wellbeing", "boundaries", "sustainable", "stress"],
  "stress": ["wellbeing", "boundaries", "sustainable", "burnout"],
  "remote": ["remote-work", "flexibility", "communication", "collaboration"],
  "hybrid": ["remote-work", "flexibility", "communication"],
  "diversity": ["inclusion", "belonging", "equity", "diversity"],
  "inclusion": ["inclusion", "belonging", "equity", "diversity", "psychological-safety"],
  "onboarding": ["onboarding", "new-hire", "orientation", "culture"],
  "performance": ["feedback", "growth", "goals", "accountability"],
  "accountability": ["accountability", "ownership", "responsibility", "trust"],
  "recognition": ["recognition", "appreciation", "motivation", "feedback"],
  "hr": ["culture", "policies", "leadership", "management"],
  "human resources": ["culture", "policies", "leadership", "management"],
  "morale": ["engagement", "motivation", "wellbeing", "culture"],
  "silos": ["collaboration", "communication", "cross-functional", "relationships"],
  "hierarchy": ["power", "influence", "leadership", "structure"],
  "power": ["influence", "leadership", "hierarchy", "politics"],
  "politics": ["influence", "trust", "relationships", "transparency"],
  "transparency": ["transparency", "communication", "trust", "clarity"],
  "autonomy": ["autonomy", "empowerment", "ownership", "trust"],
  "empowerment": ["empowerment", "autonomy", "ownership", "growth"],
  "growth": ["growth", "development", "learning", "improvement"],
  "learning": ["learning", "growth", "development", "curiosity"],
  "decision making": ["decisions", "autonomy", "empowerment", "collaboration"],
  "decisions": ["decisions", "autonomy", "empowerment", "collaboration"],
};

export function expandSearchTerms(query: string): string[] {
  const normalized = query.toLowerCase().trim();
  const expansions = new Set<string>();
  
  expansions.add(normalized);
  
  const words = normalized.split(/\s+/);
  words.forEach(word => expansions.add(word));
  
  if (keywordLexicon[normalized]) {
    keywordLexicon[normalized].forEach(tag => expansions.add(tag));
  }
  
  words.forEach(word => {
    if (keywordLexicon[word]) {
      keywordLexicon[word].forEach(tag => expansions.add(tag));
    }
  });
  
  return Array.from(expansions);
}

export function findClosestKeyword(query: string): string | null {
  const normalized = query.toLowerCase().trim();
  const keywords = Object.keys(keywordLexicon);
  
  for (const keyword of keywords) {
    if (keyword.includes(normalized) || normalized.includes(keyword)) {
      return keyword;
    }
  }
  
  return null;
}
