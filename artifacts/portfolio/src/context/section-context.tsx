import React, { createContext, useContext, useState } from "react";

export type Section = "home" | "skills" | "experience" | "education" | "projects" | "contact";

interface SectionContextValue {
  active: Section;
  setActive: (s: Section) => void;
}

const SectionContext = createContext<SectionContextValue>({
  active: "home",
  setActive: () => {},
});

export function SectionProvider({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState<Section>("home");
  return (
    <SectionContext.Provider value={{ active, setActive }}>
      {children}
    </SectionContext.Provider>
  );
}

export function useSection() {
  return useContext(SectionContext);
}
