import React from "react";
import { motion } from "framer-motion";
import {
  useListEducation,
  useCreateEducation,
  useUpdateEducation,
  useDeleteEducation,
  getListEducationQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useEditMode } from "@/hooks/use-edit-mode";
import { EditableText } from "@/components/edit/editable-text";
import { EditableTextarea } from "@/components/edit/editable-textarea";
import { EditableImage } from "@/components/edit/editable-image";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Trash2, GraduationCap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Education } from "@workspace/api-client-react";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};
const card = {
  hidden: { opacity: 0, scale: 0.93, y: 20 },
  show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring" as const, stiffness: 240, damping: 22 } },
};

export function EducationSection() {
  const { data: educationList, isLoading } = useListEducation();
  const createEducation = useCreateEducation();
  const updateEducation = useUpdateEducation();
  const deleteEducation = useDeleteEducation();
  const queryClient = useQueryClient();
  const { isEditMode } = useEditMode();
  const { toast } = useToast();

  const handleAddEducation = () => {
    createEducation.mutate(
      {
        data: {
          institution: "University Name",
          degree: "Degree Level",
          field: "Field of Study",
          year: "2024",
          description: "Relevant coursework, honors, or activities.",
          sortOrder: educationList ? educationList.length : 0,
        },
      },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListEducationQueryKey() }) }
    );
  };

  const handleUpdateEducation = (id: number, field: keyof Education, value: any) => {
    queryClient.setQueryData(getListEducationQueryKey(), (old: Education[] = []) =>
      old.map((e) => (e.id === id ? { ...e, [field]: value } : e))
    );
    updateEducation.mutate(
      { id, data: { [field]: value } },
      {
        onError: () => {
          toast({ title: "Error", description: "Failed to update education.", variant: "destructive" });
          queryClient.invalidateQueries({ queryKey: getListEducationQueryKey() });
        },
      }
    );
  };

  const handleDeleteEducation = (id: number) => {
    queryClient.setQueryData(getListEducationQueryKey(), (old: Education[] = []) =>
      old.filter((e) => e.id !== id)
    );
    deleteEducation.mutate(
      { id },
      {
        onError: () => {
          toast({ title: "Error", description: "Failed to delete education.", variant: "destructive" });
          queryClient.invalidateQueries({ queryKey: getListEducationQueryKey() });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-4 max-w-4xl">
          <Skeleton className="h-10 w-48 mb-12" />
          <div className="grid md:grid-cols-2 gap-8">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      </section>
    );
  }

  const sorted = [...(educationList || [])].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

  return (
    <section id="education" className="py-24 bg-muted/30 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-primary/5 pointer-events-none" />
      <div className="container mx-auto px-4 max-w-4xl relative">
        <div className="flex items-center justify-between mb-16">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <p className="text-sm font-semibold uppercase tracking-widest text-amber-500 dark:text-amber-400 mb-2">Academic Background</p>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">Education</h2>
          </motion.div>
          {isEditMode && (
            <Button onClick={handleAddEducation} size="sm" variant="outline" className="gap-2">
              <Plus className="w-4 h-4" /> Add Education
            </Button>
          )}
        </div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid md:grid-cols-2 gap-8"
        >
          {sorted.map((edu) => (
            <motion.div
              key={edu.id}
              variants={card}
              whileHover={{ y: -5, boxShadow: "0 16px 48px rgba(0,0,0,0.10)" }}
              transition={{ type: "spring", stiffness: 300 }}
              className="bg-card border border-border rounded-2xl p-6 shadow-sm relative group"
            >
              {isEditMode && (
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute -top-3 -right-3 h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-20"
                  onClick={() => handleDeleteEducation(edu.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}

              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 shrink-0 rounded-xl overflow-hidden bg-primary/10 text-primary flex items-center justify-center shadow-sm">
                  <EditableImage
                    src={edu.logoUrl || ""}
                    onSave={(val) => handleUpdateEducation(edu.id, "logoUrl", val)}
                    className="w-full h-full object-cover"
                    fallbackSrc=""
                  />
                  {!edu.logoUrl && !isEditMode && <GraduationCap className="w-6 h-6" />}
                </div>

                <div className="flex-1">
                  <EditableText
                    as="h3"
                    className="text-lg font-bold text-foreground leading-tight"
                    value={edu.degree}
                    onSave={(val) => handleUpdateEducation(edu.id, "degree", val)}
                    placeholder="Degree"
                  />
                  <EditableText
                    as="div"
                    className="text-sm font-semibold text-amber-500 dark:text-amber-400 mt-0.5"
                    value={edu.field || ""}
                    onSave={(val) => handleUpdateEducation(edu.id, "field", val)}
                    placeholder="Field of Study"
                  />
                </div>
              </div>

              <div className="mb-3 pl-1">
                <EditableText
                  as="div"
                  className="font-semibold text-foreground/80"
                  value={edu.institution}
                  onSave={(val) => handleUpdateEducation(edu.id, "institution", val)}
                  placeholder="Institution Name"
                />
                <EditableText
                  as="div"
                  className="text-sm text-muted-foreground mt-0.5"
                  value={edu.year}
                  onSave={(val) => handleUpdateEducation(edu.id, "year", val)}
                  placeholder="Graduation Year"
                />
              </div>

              <EditableTextarea
                className="text-sm text-muted-foreground leading-relaxed"
                value={edu.description || ""}
                onSave={(val) => handleUpdateEducation(edu.id, "description", val)}
                placeholder="Description, coursework, or honors."
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
