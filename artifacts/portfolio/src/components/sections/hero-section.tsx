import React from "react";
import { motion } from "framer-motion";
import { useGetProfile, useUpdateProfile, getGetProfileQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { EditableImage } from "@/components/edit/editable-image";
import { EditableTextarea } from "@/components/edit/editable-textarea";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Github, Linkedin, FileText, ArrowDown } from "lucide-react";
import { SiFacebook } from "react-icons/si";
import { useToast } from "@/hooks/use-toast";
import { useEditMode } from "@/hooks/use-edit-mode";
import { useSection } from "@/context/section-context";

function TwoColorName({ name }: { name: string }) {
  const parts = name.trim().split(" ");
  const first = parts[0] ?? "";
  const rest = parts.slice(1).join(" ");
  return (
    <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight px-6 md:px-10">
      <span className="text-primary">{first}</span>
      {rest && (
        <>
          {" "}
          <span className="text-foreground">{rest}</span>
        </>
      )}
    </h1>
  );
}

export function HeroSection() {
  const { data: profile, isLoading } = useGetProfile();
  const updateProfile = useUpdateProfile();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { isEditMode } = useEditMode();
  const { setActive } = useSection();

  const handleUpdate = (field: string, value: string) => {
    if (!profile) return;
    queryClient.setQueryData(getGetProfileQueryKey(), (old: any) => ({
      ...old,
      [field]: value,
    }));
    updateProfile.mutate(
      { data: { [field]: value } },
      {
        onSuccess: () => {
          toast({ title: "Saved", description: "Profile updated successfully.", duration: 2000 });
        },
        onError: () => {
          toast({ title: "Error", description: "Failed to update profile.", variant: "destructive" });
          queryClient.invalidateQueries({ queryKey: getGetProfileQueryKey() });
        },
      }
    );
  };

  const scrollToContact = () => setActive("contact");

  if (isLoading) {
    return (
      <section className="min-h-screen flex items-center justify-center pt-16">
        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <Skeleton className="h-16 w-3/4" />
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-24 w-full" />
          </div>
          <div className="flex justify-center">
            <Skeleton className="w-64 h-64 md:w-96 md:h-96 rounded-full" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="hero" className="min-h-screen flex items-center pt-16 relative overflow-hidden">
      <div className="absolute top-1/4 -left-64 w-96 h-96 bg-primary/20 rounded-full blur-3xl opacity-50 pointer-events-none mix-blend-multiply" />
      <div className="absolute bottom-1/4 -right-64 w-96 h-96 bg-accent/20 rounded-full blur-3xl opacity-50 pointer-events-none mix-blend-multiply" />

      <div className="container mx-auto px-4 z-10">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="space-y-8"
          >
            <div className="space-y-4">
              {isEditMode ? (
                <input
                  className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight bg-transparent border-b-2 border-primary outline-none w-full px-6 md:px-10 text-foreground"
                  defaultValue={profile?.name ?? ""}
                  onBlur={(e) => handleUpdate("name", e.target.value)}
                  data-testid="input-name"
                />
              ) : (
                <TwoColorName name={profile?.name ?? "SIHABUR RAHMAN"} />
              )}

              {isEditMode ? (
                <input
                  className="text-2xl md:text-3xl font-medium bg-transparent border-b border-muted-foreground outline-none w-full text-muted-foreground"
                  defaultValue={profile?.title ?? ""}
                  onBlur={(e) => handleUpdate("title", e.target.value)}
                  data-testid="input-title"
                />
              ) : (
                <h2 className="text-2xl md:text-3xl font-medium text-muted-foreground">
                  {profile?.title}
                </h2>
              )}
            </div>

            <EditableTextarea
              className="text-lg text-foreground/80 max-w-lg leading-relaxed"
              value={profile?.bio || ""}
              onSave={(val) => handleUpdate("bio", val)}
              placeholder="A brief, impactful introduction about who you are and what you do."
            />

            <div className="flex flex-wrap gap-4 pt-4">
              <Button size="lg" className="rounded-full font-semibold px-8" onClick={scrollToContact}>
                Contact Me
              </Button>
              {profile?.resumeUrl && (
                <Button size="lg" variant="outline" className="rounded-full font-semibold px-8" asChild>
                  <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">
                    <FileText className="mr-2 h-4 w-4" /> View Resume
                  </a>
                </Button>
              )}
            </div>

            <div className="flex gap-4 pt-8">
              {profile?.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="link-github"
                  className="p-3 rounded-full bg-muted hover:bg-primary hover:text-primary-foreground transition-colors"
                >
                  <Github className="w-5 h-5" />
                </a>
              )}
              {profile?.linkedinUrl && (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="link-linkedin"
                  className="p-3 rounded-full bg-muted hover:bg-[#0A66C2] hover:text-white transition-colors"
                >
                  <Linkedin className="w-5 h-5" />
                </a>
              )}
              {profile?.websiteUrl && (
                <a
                  href={profile.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="link-facebook"
                  className="p-3 rounded-full bg-muted hover:bg-[#1877F2] hover:text-white transition-colors"
                >
                  <SiFacebook className="w-5 h-5" />
                </a>
              )}
              {isEditMode && (
                <div className="flex flex-col gap-2 text-xs text-muted-foreground">
                  <label className="flex items-center gap-2">
                    GitHub URL:
                    <input
                      className="bg-muted rounded px-2 py-1 text-foreground text-sm border border-border outline-none"
                      defaultValue={profile?.githubUrl ?? ""}
                      onBlur={(e) => handleUpdate("githubUrl", e.target.value)}
                      data-testid="input-github-url"
                    />
                  </label>
                  <label className="flex items-center gap-2">
                    Facebook URL:
                    <input
                      className="bg-muted rounded px-2 py-1 text-foreground text-sm border border-border outline-none"
                      defaultValue={profile?.websiteUrl ?? ""}
                      onBlur={(e) => handleUpdate("websiteUrl", e.target.value)}
                      data-testid="input-facebook-url"
                    />
                  </label>
                </div>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="flex justify-center md:justify-end"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent rounded-full blur-2xl" />
              <EditableImage
                src={profile?.photoUrl || ""}
                onSave={(val) => handleUpdate("photoUrl", val)}
                containerClassName="w-64 h-64 md:w-96 md:h-96 rounded-full border-4 border-background shadow-2xl overflow-hidden relative z-10"
                fallbackSrc="/profile-placeholder.png"
              />
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce hidden md:block text-muted-foreground"
        >
          <ArrowDown className="w-6 h-6" />
        </motion.div>
      </div>
    </section>
  );
}
