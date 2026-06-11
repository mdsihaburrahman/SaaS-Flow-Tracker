import React from "react";
import { useSection, type Section } from "@/context/section-context";
import { useEditMode } from "@/hooks/use-edit-mode";
import { Button } from "@/components/ui/button";
import { Edit3, Check, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";

const NAV_ITEMS: { label: string; id: Section }[] = [
  { label: "About", id: "home" },
  { label: "Skills", id: "skills" },
  { label: "Experience", id: "experience" },
  { label: "Education", id: "education" },
  { label: "Projects", id: "projects" },
  { label: "Contact", id: "contact" },
];

export function Navbar() {
  const { isEditMode, toggleEditMode } = useEditMode();
  const { theme, setTheme } = useTheme();
  const { active, setActive } = useSection();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/85 backdrop-blur-md border-b border-border/40">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <button
          onClick={() => setActive("home")}
          className="font-extrabold text-xl tracking-widest uppercase select-none"
        >
          <span className="text-primary">SIHABUR</span>
          <span className="text-amber-500 dark:text-amber-400"> RAHMAN</span>
        </button>

        <div className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map(({ label, id }) => (
            <button
              key={id}
              onClick={() => setActive(id)}
              className="relative px-4 py-2 text-sm font-medium rounded-full transition-colors"
            >
              {active === id && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 bg-primary/10 rounded-full"
                  transition={{ type: "spring", stiffness: 380, damping: 34 }}
                />
              )}
              <span className={active === id ? "relative text-primary font-semibold" : "relative text-foreground/70 hover:text-foreground"}>
                {label}
              </span>
            </button>
          ))}
        </div>

        {/* Mobile nav */}
        <div className="flex md:hidden items-center gap-1 overflow-x-auto max-w-[200px]">
          {NAV_ITEMS.map(({ label, id }) => (
            <button
              key={id}
              onClick={() => setActive(id)}
              className={`text-xs px-2 py-1 rounded-full whitespace-nowrap font-medium transition-colors ${
                active === id ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="rounded-full"
          >
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          <Button
            variant={isEditMode ? "default" : "outline"}
            onClick={toggleEditMode}
            className="rounded-full gap-2 transition-all duration-300 shadow-sm"
          >
            {isEditMode ? (
              <><Check className="w-4 h-4" />Done</>
            ) : (
              <><Edit3 className="w-4 h-4" />Edit</>
            )}
          </Button>
        </div>
      </div>
    </nav>
  );
}
