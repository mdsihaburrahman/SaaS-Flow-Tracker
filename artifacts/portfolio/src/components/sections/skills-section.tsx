import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  useListSkills,
  useCreateSkill,
  useUpdateSkill,
  useDeleteSkill,
  getListSkillsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useEditMode } from "@/hooks/use-edit-mode";
import { EditableText } from "@/components/edit/editable-text";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skill } from "@workspace/api-client-react";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 260, damping: 22 } },
};

export function SkillsSection() {
  const { data: skills, isLoading } = useListSkills();
  const createSkill = useCreateSkill();
  const updateSkill = useUpdateSkill();
  const deleteSkill = useDeleteSkill();
  const queryClient = useQueryClient();
  const { isEditMode } = useEditMode();
  const { toast } = useToast();

  const handleAddSkill = () => {
    createSkill.mutate(
      { data: { name: "New Skill", category: "Languages", level: 3, sortOrder: skills ? skills.length : 0 } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListSkillsQueryKey() }) }
    );
  };

  const handleUpdateSkill = (id: number, field: keyof Skill, value: any) => {
    queryClient.setQueryData(getListSkillsQueryKey(), (old: Skill[] = []) =>
      old.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
    updateSkill.mutate(
      { id, data: { [field]: value } },
      {
        onError: () => {
          toast({ title: "Error", description: "Failed to update skill.", variant: "destructive" });
          queryClient.invalidateQueries({ queryKey: getListSkillsQueryKey() });
        },
      }
    );
  };

  const handleDeleteSkill = (id: number) => {
    queryClient.setQueryData(getListSkillsQueryKey(), (old: Skill[] = []) => old.filter((s) => s.id !== id));
    deleteSkill.mutate(
      { id },
      {
        onError: () => {
          toast({ title: "Error", description: "Failed to delete skill.", variant: "destructive" });
          queryClient.invalidateQueries({ queryKey: getListSkillsQueryKey() });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <section className="py-24">
        <div className="container mx-auto px-4">
          <Skeleton className="h-10 w-48 mb-12" />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-48 w-full" />)}
          </div>
        </div>
      </section>
    );
  }

  const groupedSkills = (skills || []).reduce((acc, skill) => {
    const cat = skill.category || "Other";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {} as Record<string, Skill[]>);

  return (
    <section id="skills" className="py-24 bg-muted/30 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-amber-500/5 pointer-events-none" />
      <div className="container mx-auto px-4 relative">
        <div className="flex items-center justify-between mb-16">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <p className="text-sm font-semibold uppercase tracking-widest text-amber-500 dark:text-amber-400 mb-2">What I Know</p>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">Expertise</h2>
          </motion.div>
          {isEditMode && (
            <Button onClick={handleAddSkill} size="sm" variant="outline" className="gap-2">
              <Plus className="w-4 h-4" /> Add Skill
            </Button>
          )}
        </div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-10"
        >
          {Object.entries(groupedSkills).map(([category, categorySkills]) => (
            <motion.div key={category} variants={item} className="space-y-5">
              <h3 className="text-base font-bold uppercase tracking-widest text-primary border-b-2 border-primary/30 pb-2">
                {category}
              </h3>
              <div className="flex flex-wrap gap-3">
                {categorySkills.map((skill) => (
                  <motion.div
                    key={skill.id}
                    whileHover={{ scale: 1.07, y: -2 }}
                    className="relative group"
                  >
                    <div className="px-4 py-2 bg-background border border-border rounded-full text-sm font-semibold shadow-sm hover:border-primary hover:text-primary hover:shadow-md transition-all duration-200">
                      <EditableText
                        value={skill.name}
                        onSave={(val) => handleUpdateSkill(skill.id, "name", val)}
                        placeholder="Skill Name"
                        className="inline-block"
                      />
                      {isEditMode && (
                        <div className="mt-2 pt-2 border-t">
                          <EditableText
                            value={skill.category}
                            onSave={(val) => handleUpdateSkill(skill.id, "category", val)}
                            placeholder="Category"
                            className="text-xs text-muted-foreground"
                          />
                        </div>
                      )}
                    </div>
                    {isEditMode && (
                      <button
                        onClick={() => handleDeleteSkill(skill.id)}
                        className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
