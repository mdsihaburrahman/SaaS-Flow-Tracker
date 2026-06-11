import React, { useState } from "react";
import { motion } from "framer-motion";
import { 
  useListSkills, 
  useCreateSkill, 
  useUpdateSkill, 
  useDeleteSkill, 
  getListSkillsQueryKey 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useEditMode } from "@/hooks/use-edit-mode";
import { EditableText } from "@/components/edit/editable-text";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skill } from "@workspace/api-client-react/src/generated/api.schemas";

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
      { 
        data: { 
          name: "New Skill", 
          category: "Languages", 
          level: 3, 
          sortOrder: skills ? skills.length : 0 
        } 
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListSkillsQueryKey() });
        }
      }
    );
  };

  const handleUpdateSkill = (id: number, field: keyof Skill, value: any) => {
    // Optimistic update
    queryClient.setQueryData(getListSkillsQueryKey(), (old: Skill[] = []) => 
      old.map(s => s.id === id ? { ...s, [field]: value } : s)
    );

    updateSkill.mutate(
      { id, data: { [field]: value } },
      {
        onError: () => {
          toast({ title: "Error", description: "Failed to update skill.", variant: "destructive" });
          queryClient.invalidateQueries({ queryKey: getListSkillsQueryKey() });
        }
      }
    );
  };

  const handleDeleteSkill = (id: number) => {
    // Optimistic update
    queryClient.setQueryData(getListSkillsQueryKey(), (old: Skill[] = []) => 
      old.filter(s => s.id !== id)
    );

    deleteSkill.mutate(
      { id },
      {
        onError: () => {
          toast({ title: "Error", description: "Failed to delete skill.", variant: "destructive" });
          queryClient.invalidateQueries({ queryKey: getListSkillsQueryKey() });
        }
      }
    );
  };

  if (isLoading) {
    return (
      <section className="py-24">
        <div className="container mx-auto px-4">
          <Skeleton className="h-10 w-48 mb-12" />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      </section>
    );
  }

  // Group skills by category
  const groupedSkills = (skills || []).reduce((acc, skill) => {
    const category = skill.category || "Other";
    if (!acc[category]) acc[category] = [];
    acc[category].push(skill);
    return acc;
  }, {} as Record<string, Skill[]>);

  return (
    <section id="skills" className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-16">
          <motion.h2 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-bold tracking-tight"
          >
            Expertise
          </motion.h2>
          {isEditMode && (
            <Button onClick={handleAddSkill} size="sm" variant="outline" className="gap-2">
              <Plus className="w-4 h-4" /> Add Skill
            </Button>
          )}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12">
          {Object.entries(groupedSkills).map(([category, categorySkills], idx) => (
            <motion.div 
              key={category}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="space-y-6"
            >
              <h3 className="text-xl font-semibold border-b pb-2 text-foreground/80">{category}</h3>
              <div className="flex flex-wrap gap-3">
                {categorySkills.map(skill => (
                  <div key={skill.id} className="relative group">
                    <div className="px-4 py-2 bg-background border rounded-full text-sm font-medium shadow-sm hover:shadow-md transition-all">
                      <EditableText
                        value={skill.name}
                        onSave={(val) => handleUpdateSkill(skill.id, "name", val)}
                        placeholder="Skill Name"
                        className="inline-block"
                      />
                      {isEditMode && (
                        <div className="mt-2 pt-2 border-t flex flex-col gap-2">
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
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
