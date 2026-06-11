import React from "react";
import { motion } from "framer-motion";
import { 
  useListExperience, 
  useCreateExperience, 
  useUpdateExperience, 
  useDeleteExperience, 
  getListExperienceQueryKey 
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
import { Experience } from "@workspace/api-client-react/src/generated/api.schemas";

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
          sortOrder: experiences ? experiences.length : 0 
        } 
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListExperienceQueryKey() });
        }
      }
    );
  };

  const handleUpdateExperience = (id: number, field: keyof Experience, value: any) => {
    queryClient.setQueryData(getListExperienceQueryKey(), (old: Experience[] = []) => 
      old.map(e => e.id === id ? { ...e, [field]: value } : e)
    );

    updateExperience.mutate(
      { id, data: { [field]: value } },
      {
        onError: () => {
          toast({ title: "Error", description: "Failed to update experience.", variant: "destructive" });
          queryClient.invalidateQueries({ queryKey: getListExperienceQueryKey() });
        }
      }
    );
  };

  const handleDeleteExperience = (id: number) => {
    queryClient.setQueryData(getListExperienceQueryKey(), (old: Experience[] = []) => 
      old.filter(e => e.id !== id)
    );

    deleteExperience.mutate(
      { id },
      {
        onError: () => {
          toast({ title: "Error", description: "Failed to delete experience.", variant: "destructive" });
          queryClient.invalidateQueries({ queryKey: getListExperienceQueryKey() });
        }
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

  const sortedExperiences = [...(experiences || [])].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

  return (
    <section id="experience" className="py-24">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="flex items-center justify-between mb-16">
          <motion.h2 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-bold tracking-tight"
          >
            Experience
          </motion.h2>
          {isEditMode && (
            <Button onClick={handleAddExperience} size="sm" variant="outline" className="gap-2">
              <Plus className="w-4 h-4" /> Add Experience
            </Button>
          )}
        </div>

        <div className="relative border-l border-muted-foreground/20 ml-4 md:ml-6 space-y-12">
          {sortedExperiences.map((exp, idx) => (
            <motion.div 
              key={exp.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="relative pl-8 md:pl-12 group"
            >
              <div className="absolute w-4 h-4 bg-primary rounded-full -left-2 top-1.5 ring-4 ring-background" />
              
              <div className="bg-card border rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow relative">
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
                  <div className="w-16 h-16 shrink-0 rounded-lg overflow-hidden border bg-muted flex items-center justify-center">
                    <EditableImage
                      src={exp.logoUrl || ""}
                      onSave={(val) => handleUpdateExperience(exp.id, "logoUrl", val)}
                      className="w-full h-full object-cover"
                      fallbackSrc=""
                    />
                    {!exp.logoUrl && !isEditMode && <Briefcase className="w-8 h-8 text-muted-foreground/50" />}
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
                      className="text-lg font-medium text-primary mt-1"
                      value={exp.company}
                      onSave={(val) => handleUpdateExperience(exp.id, "company", val)}
                      placeholder="Company Name"
                    />
                    <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground font-medium">
                      <Calendar className="w-4 h-4" />
                      <div className="flex items-center gap-1">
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
                </div>

                <EditableTextarea
                  className="text-muted-foreground leading-relaxed mt-4"
                  value={exp.description || ""}
                  onSave={(val) => handleUpdateExperience(exp.id, "description", val)}
                  placeholder="Describe your responsibilities, achievements, and impact."
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
