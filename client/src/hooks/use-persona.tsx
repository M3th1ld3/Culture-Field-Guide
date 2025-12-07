import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type PersonaType = "Hacker" | "Catalyst" | "Agent" | null;

interface PersonaContextType {
  persona: PersonaType;
  setPersona: (persona: PersonaType) => void;
  resetPersona: () => void;
}

const PersonaContext = createContext<PersonaContextType | undefined>(undefined);

export function PersonaProvider({ children }: { children: ReactNode }) {
  const [persona, setPersonaState] = useState<PersonaType>(() => {
    // Try to load from local storage
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("culture_app_persona");
      return (saved as PersonaType) || null;
    }
    return null;
  });

  const setPersona = (p: PersonaType) => {
    setPersonaState(p);
    if (p) {
      localStorage.setItem("culture_app_persona", p);
    } else {
      localStorage.removeItem("culture_app_persona");
    }
  };

  const resetPersona = () => {
    setPersona(null);
  }

  return (
    <PersonaContext.Provider value={{ persona, setPersona, resetPersona }}>
      {children}
    </PersonaContext.Provider>
  );
}

export function usePersona() {
  const context = useContext(PersonaContext);
  if (context === undefined) {
    throw new Error("usePersona must be used within a PersonaProvider");
  }
  return context;
}
