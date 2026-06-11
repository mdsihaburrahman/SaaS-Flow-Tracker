import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Navbar } from "@/components/layout/navbar";
import { HeroSection } from "@/components/sections/hero-section";
import { ContactSection } from "@/components/sections/contact-section";
import { SkillsSection } from "@/components/sections/skills-section";
import { ExperienceSection } from "@/components/sections/experience-section";
import { EducationSection } from "@/components/sections/education-section";
import { ProjectsSection } from "@/components/sections/projects-section";
import { SectionProvider, useSection } from "@/context/section-context";

const pageVariants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.38, ease: "easeOut" as const } },
  exit: { opacity: 0, y: -16, transition: { duration: 0.22, ease: "easeIn" as const } },
};

function SectionView() {
  const { active } = useSection();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-16 min-h-screen">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            {active === "home" && <HeroSection />}
            {active === "skills" && <SkillsSection />}
            {active === "experience" && <ExperienceSection />}
            {active === "education" && <EducationSection />}
            {active === "projects" && <ProjectsSection />}
            {active === "contact" && <ContactSection />}
          </motion.div>
        </AnimatePresence>
      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground border-t">
        © {new Date().getFullYear()} Sihabur Rahman · All rights reserved
      </footer>
    </div>
  );
}

export default function Home() {
  return (
    <SectionProvider>
      <SectionView />
    </SectionProvider>
  );
}
