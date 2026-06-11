import React from "react";
import { motion } from "framer-motion";
import {
  useListProjects,
  useCreateProject,
  useUpdateProject,
  useDeleteProject,
  getListProjectsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useEditMode } from "@/hooks/use-edit-mode";
import { EditableText } from "@/components/edit/editable-text";
import { EditableTextarea } from "@/components/edit/editable-textarea";
import { EditableImage } from "@/components/edit/editable-image";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Trash2, ExternalLink, Github } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Project } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};
const card = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 220, damping: 22 } },
};

export function ProjectsSection() {
  const { data: projects, isLoading } = useListProjects();
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();
  const queryClient = useQueryClient();
  const { isEditMode } = useEditMode();
  const { toast } = useToast();

  const handleAddProject = () => {
    createProject.mutate(
      {
        data: {
          title: "New Project",
          description: "A description of the project.",
          tags: ["React", "TypeScript"],
          sortOrder: projects ? projects.length : 0,
        },
      },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListProjectsQueryKey() }) }
    );
  };

  const handleUpdateProject = (id: number, field: keyof Project, value: any) => {
    queryClient.setQueryData(getListProjectsQueryKey(), (old: Project[] = []) =>
      old.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
    updateProject.mutate(
      { id, data: { [field]: value } },
      {
        onError: () => {
          toast({ title: "Error", description: "Failed to update project.", variant: "destructive" });
          queryClient.invalidateQueries({ queryKey: getListProjectsQueryKey() });
        },
      }
    );
  };

  const handleDeleteProject = (id: number) => {
    queryClient.setQueryData(getListProjectsQueryKey(), (old: Project[] = []) =>
      old.filter((p) => p.id !== id)
    );
    deleteProject.mutate(
      { id },
      {
        onError: () => {
          toast({ title: "Error", description: "Failed to delete project.", variant: "destructive" });
          queryClient.invalidateQueries({ queryKey: getListProjectsQueryKey() });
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
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-80 w-full" />)}
          </div>
        </div>
      </section>
    );
  }

  const sorted = [...(projects || [])].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

  return (
    <section id="projects" className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-amber-500/5 pointer-events-none" />
      <div className="container mx-auto px-4 relative">
        <div className="flex items-center justify-between mb-16">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <p className="text-sm font-semibold uppercase tracking-widest text-amber-500 dark:text-amber-400 mb-2">Portfolio</p>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">Featured Work</h2>
          </motion.div>
          {isEditMode && (
            <Button onClick={handleAddProject} size="sm" variant="outline" className="gap-2">
              <Plus className="w-4 h-4" /> Add Project
            </Button>
          )}
        </div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {sorted.map((project, idx) => (
            <motion.div
              key={project.id}
              variants={card}
              whileHover={{ y: -6 }}
              transition={{ type: "spring", stiffness: 300 }}
              className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-shadow group flex flex-col h-full relative"
            >
              {isEditMode && (
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-20"
                  onClick={() => handleDeleteProject(project.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}

              <div className="aspect-video relative overflow-hidden bg-muted">
                <EditableImage
                  src={project.imageUrl || ""}
                  onSave={(val) => handleUpdateProject(project.id, "imageUrl", val)}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  fallbackSrc={`/project-${(idx % 3) + 1}.png`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>

              <div className="p-6 flex flex-col flex-1">
                <EditableText
                  as="h3"
                  className="text-xl font-bold mb-2 leading-tight"
                  value={project.title}
                  onSave={(val) => handleUpdateProject(project.id, "title", val)}
                  placeholder="Project Title"
                />

                <EditableTextarea
                  className="text-muted-foreground text-sm flex-1 mb-5"
                  value={project.description}
                  onSave={(val) => handleUpdateProject(project.id, "description", val)}
                  placeholder="Detailed description of the project."
                />

                <div className="space-y-4 mt-auto">
                  <div className="flex flex-wrap gap-2">
                    {isEditMode ? (
                      <Input
                        value={project.tags?.join(", ") || ""}
                        onChange={(e) =>
                          handleUpdateProject(
                            project.id,
                            "tags",
                            e.target.value.split(",").map((t) => t.trim()).filter(Boolean)
                          )
                        }
                        placeholder="Tags (comma separated)"
                        className="h-8 text-xs"
                      />
                    ) : (
                      project.tags?.map((tag, i) => (
                        <span
                          key={i}
                          className="px-3 py-1 text-xs font-semibold bg-primary/10 text-primary rounded-full"
                        >
                          {tag}
                        </span>
                      ))
                    )}
                  </div>

                  <div className="flex items-center gap-4 pt-4 border-t border-border">
                    {isEditMode ? (
                      <div className="flex-1 space-y-2">
                        <Input
                          value={project.githubUrl || ""}
                          onChange={(e) => handleUpdateProject(project.id, "githubUrl", e.target.value)}
                          placeholder="GitHub URL"
                          className="h-8 text-xs"
                        />
                        <Input
                          value={project.liveUrl || ""}
                          onChange={(e) => handleUpdateProject(project.id, "liveUrl", e.target.value)}
                          placeholder="Live URL"
                          className="h-8 text-xs"
                        />
                      </div>
                    ) : (
                      <>
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                          >
                            <Github className="w-4 h-4" /> Code
                          </a>
                        )}
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary/80 transition-colors ml-auto"
                          >
                            <ExternalLink className="w-4 h-4" /> Live Demo
                          </a>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
