import React from "react";
import { motion } from "framer-motion";
import {
  useListExperience,
  useCreateExperience,
  useUpdateExperience,
  useDeleteExperience,
  getListExperienceQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useEditMode } from "@/hooks/use-edit-mode";
import { EditableText } from "@/components/edit/editable-text";
import { EditableTextarea } from "@/components/edit/editable-textarea";
import { EditableImage } from "@/components/edit/editable-image";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Trash2, Calendar, Briefcase } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Experience } from "@workspace/api-client-react";

export function ExperienceSection() {
  const { data: experiences, isLoading } = useListExperience();
  const createExperience = useCreateExperience();
  const updateExperience = useUpdateExperience();
  const deleteExperience = useDeleteExperience();
  const queryClient = useQueryClient();
  const { isEditMode } = useEditMode();
  const { toast } = useToast();

  const handleAddExperience = () => {
    createExperience.mutate(
      {
        data: {
          company: "New Company",
          role: "Job Title",
          startDate: "2023",
          endDate: "Present",
          description: "Describe your responsibilities and achievements.",
          sortOrder: experiences ? experiences.length : 0,
        },
      },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListExperienceQueryKey() }) }
    );
  };

  const handleUpdateExperience = (id: number, field: keyof Experience, value: any) => {
    queryClient.setQueryData(getListExperienceQueryKey(), (old: Experience[] = []) =>
      old.map((e) => (e.id === id ? { ...e, [field]: value } : e))
    );
    updateExperience.mutate(
      { id, data: { [field]: value } },
      {
        onError: () => {
          toast({ title: "Error", description: "Failed to update experience.", variant: "destructive" });
          queryClient.invalidateQueries({ queryKey: getListExperienceQueryKey() });
        },
      }
    );
  };

  const handleDeleteExperience = (id: number) => {
    queryClient.setQueryData(getListExperienceQueryKey(), (old: Experience[] = []) =>
      old.filter((e) => e.id !== id)
    );
    deleteExperience.mutate(
      { id },
      {
        onError: () => {
          toast({ title: "Error", description: "Failed to delete experience.", variant: "destructive" });
          queryClient.invalidateQueries({ queryKey: getListExperienceQueryKey() });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <section className="py-24">
        <div className="container mx-auto px-4 max-w-4xl">
          <Skeleton className="h-10 w-48 mb-12" />
          <div className="space-y-8">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      </section>
    );
  }

  const sorted = [...(experiences || [])].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

  return (
    <section id="experience" className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-tl from-primary/5 via-transparent to-amber-500/5 pointer-events-none" />
      <div className="container mx-auto px-4 max-w-4xl relative">
        <div className="flex items-center justify-between mb-16">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <p className="text-sm font-semibold uppercase tracking-widest text-amber-500 dark:text-amber-400 mb-2">Career Path</p>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">Experience</h2>
          </motion.div>
          {isEditMode && (
            <Button onClick={handleAddExperience} size="sm" variant="outline" className="gap-2">
              <Plus className="w-4 h-4" /> Add Experience
            </Button>
          )}
        </div>

        <div className="relative border-l-2 border-primary/20 ml-4 md:ml-6 space-y-12">
          {sorted.map((exp, idx) => (
            <motion.div
              key={exp.id}
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.12, type: "spring", stiffness: 200, damping: 24 }}
              className="relative pl-8 md:pl-12 group"
            >
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.12 + 0.1, type: "spring", stiffness: 300 }}
                className="absolute w-5 h-5 bg-primary rounded-full -left-[11px] top-1.5 ring-4 ring-background shadow-md"
              />

              <motion.div
                whileHover={{ y: -3, boxShadow: "0 10px 40px rgba(0,0,0,0.12)" }}
                transition={{ type: "spring", stiffness: 300 }}
                className="bg-card border border-border rounded-2xl p-6 shadow-sm relative"
              >
                {isEditMode && (
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute -top-3 -right-3 h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-20"
                    onClick={() => handleDeleteExperience(exp.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}

                <div className="flex flex-col md:flex-row md:items-start gap-4 mb-4">
                  <div className="w-14 h-14 shrink-0 rounded-xl overflow-hidden border bg-muted flex items-center justify-center">
                    <EditableImage
                      src={exp.logoUrl || ""}
                      onSave={(val) => handleUpdateExperience(exp.id, "logoUrl", val)}
                      className="w-full h-full object-cover"
                      fallbackSrc=""
                    />
                    {!exp.logoUrl && !isEditMode && <Briefcase className="w-7 h-7 text-muted-foreground/40" />}
                  </div>

                  <div className="flex-1">
                    <EditableText
                      as="h3"
                      className="text-xl font-bold text-foreground"
                      value={exp.role}
                      onSave={(val) => handleUpdateExperience(exp.id, "role", val)}
                      placeholder="Role / Job Title"
                    />
                    <EditableText
                      as="div"
                      className="text-base font-semibold text-primary mt-0.5"
                      value={exp.company}
                      onSave={(val) => handleUpdateExperience(exp.id, "company", val)}
                      placeholder="Company Name"
                    />
                    <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground font-medium">
                      <Calendar className="w-4 h-4 text-amber-500" />
                      <EditableText
                        value={exp.startDate}
                        onSave={(val) => handleUpdateExperience(exp.id, "startDate", val)}
                        placeholder="Start Date"
                      />
                      <span>—</span>
                      <EditableText
                        value={exp.endDate || "Present"}
                        onSave={(val) => handleUpdateExperience(exp.id, "endDate", val)}
                        placeholder="End Date"
                      />
                    </div>
                  </div>
                </div>

                <EditableTextarea
                  className="text-muted-foreground leading-relaxed mt-2"
                  value={exp.description || ""}
                  onSave={(val) => handleUpdateExperience(exp.id, "description", val)}
                  placeholder="Describe your responsibilities, achievements, and impact."
                />
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
