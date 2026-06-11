import React from "react";
import { useEditMode } from "@/hooks/use-edit-mode";
import { Button } from "@/components/ui/button";
import { Edit3, Check, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function Navbar() {
  const { isEditMode, toggleEditMode } = useEditMode();
  const { theme, setTheme } = useTheme();

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/40">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="font-bold text-xl tracking-tighter text-primary">PORTFOLIO</div>
        
        <div className="hidden md:flex items-center gap-6">
          <button onClick={() => scrollTo("about")} className="text-sm font-medium hover:text-primary transition-colors">About</button>
          <button onClick={() => scrollTo("skills")} className="text-sm font-medium hover:text-primary transition-colors">Skills</button>
          <button onClick={() => scrollTo("experience")} className="text-sm font-medium hover:text-primary transition-colors">Experience</button>
          <button onClick={() => scrollTo("education")} className="text-sm font-medium hover:text-primary transition-colors">Education</button>
          <button onClick={() => scrollTo("projects")} className="text-sm font-medium hover:text-primary transition-colors">Projects</button>
          <button onClick={() => scrollTo("contact")} className="text-sm font-medium hover:text-primary transition-colors">Contact</button>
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
              <>
                <Check className="w-4 h-4" />
                Done Editing
              </>
            ) : (
              <>
                <Edit3 className="w-4 h-4" />
                Edit Portfolio
              </>
            )}
          </Button>
        </div>
      </div>
    </nav>
  );
}
