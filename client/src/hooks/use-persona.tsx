import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type PersonaType = "Hacker" | "Catalyst" | "Agent" | null;

interface PersonaContextType {
  persona: PersonaType;
  setPersona: (persona: PersonaType) => void;
  resetPersona: () => void;
  isLoading: boolean;
}

const PersonaContext = createContext<PersonaContextType | undefined>(undefined);

export function PersonaProvider({ children }: { children: ReactNode }) {
  const [persona, setPersonaState] = useState<PersonaType>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("culture_app_persona");
      return (saved as PersonaType) || null;
    }
    return null;
  });
  const [isLoading, setIsLoading] = useState(true);

  // Load persona from user profile on mount
  useEffect(() => {
    const loadPersonaFromUser = async () => {
      try {
        const response = await fetch('/api/auth/user', { credentials: 'include' });
        if (response.ok) {
          const user = await response.json();
          if (user?.persona) {
            setPersonaState(user.persona as PersonaType);
            localStorage.setItem("culture_app_persona", user.persona);
          }
        }
      } catch (error) {
        console.log("Could not load persona from user profile");
      } finally {
        setIsLoading(false);
      }
    };
    loadPersonaFromUser();
  }, []);

  const setPersona = async (p: PersonaType) => {
    setPersonaState(p);
    if (p) {
      localStorage.setItem("culture_app_persona", p);
      // Save to database
      try {
        await fetch('/api/persona', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ persona: p }),
        });
      } catch (error) {
        console.error("Failed to save persona to database:", error);
      }
    } else {
      localStorage.removeItem("culture_app_persona");
    }
  };

  const resetPersona = () => {
    setPersona(null);
  }

  return (
    <PersonaContext.Provider value={{ persona, setPersona, resetPersona, isLoading }}>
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
