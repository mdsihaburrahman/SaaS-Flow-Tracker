import React, { useState } from "react";
import { useEditMode } from "@/hooks/use-edit-mode";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ImagePlus } from "lucide-react";
import { cn } from "@/lib/utils";

interface EditableImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  onSave: (url: string) => void;
  className?: string;
  containerClassName?: string;
  fallbackSrc?: string;
}

export function EditableImage({
  src: initialSrc,
  onSave,
  className,
  containerClassName,
  fallbackSrc,
  alt,
  ...props
}: EditableImageProps) {
  const { isEditMode } = useEditMode();
  const [isEditing, setIsEditing] = useState(false);
  const [url, setUrl] = useState(initialSrc || "");

  const handleSave = () => {
    setIsEditing(false);
    if (url !== initialSrc) {
      onSave(url);
    }
  };

  const displaySrc = initialSrc || fallbackSrc;

  if (!isEditMode) {
    if (!displaySrc) return null;
    return (
      <div className={cn("overflow-hidden relative", containerClassName)}>
        <img src={displaySrc} alt={alt || "Image"} className={cn("object-cover w-full h-full", className)} {...props} />
      </div>
    );
  }

  return (
    <div className={cn("relative group overflow-hidden", containerClassName)}>
      {displaySrc ? (
        <img src={displaySrc} alt={alt || "Image"} className={cn("object-cover w-full h-full transition-opacity group-hover:opacity-50", className)} {...props} />
      ) : (
        <div className={cn("w-full h-full bg-muted flex items-center justify-center transition-opacity group-hover:opacity-50", className)}>
          <ImagePlus className="w-8 h-8 text-muted-foreground opacity-50" />
        </div>
      )}
      
      {isEditing ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/90 p-4 backdrop-blur-sm z-10 gap-2">
          <Input 
            value={url} 
            onChange={(e) => setUrl(e.target.value)} 
            placeholder="Image URL" 
            className="w-full text-sm"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSave();
              if (e.key === "Escape") { setUrl(initialSrc || ""); setIsEditing(false); }
            }}
          />
          <div className="flex gap-2 w-full">
            <Button size="sm" variant="default" className="flex-1" onClick={handleSave}>Save</Button>
            <Button size="sm" variant="outline" className="flex-1" onClick={() => { setUrl(initialSrc || ""); setIsEditing(false); }}>Cancel</Button>
          </div>
        </div>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10">
          <Button size="sm" variant="secondary" onClick={() => setIsEditing(true)}>Change Image</Button>
        </div>
      )}
    </div>
  );
}
