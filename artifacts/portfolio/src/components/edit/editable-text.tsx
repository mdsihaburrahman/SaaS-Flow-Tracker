import React, { useState, useEffect, useRef } from "react";
import { useEditMode } from "@/hooks/use-edit-mode";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface EditableTextProps extends React.InputHTMLAttributes<HTMLInputElement> {
  value: string;
  onSave: (value: string) => void;
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "div";
  className?: string;
  placeholder?: string;
}

export function EditableText({
  value: initialValue,
  onSave,
  as: Component = "span",
  className,
  placeholder,
  ...props
}: EditableTextProps) {
  const { isEditMode } = useEditMode();
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialValue || "");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setValue(initialValue || "");
  }, [initialValue]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  const handleSave = () => {
    setIsEditing(false);
    if (value !== initialValue) {
      onSave(value);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSave();
    } else if (e.key === "Escape") {
      setValue(initialValue || "");
      setIsEditing(false);
    }
  };

  if (!isEditMode) {
    return (
      <Component className={cn("transition-colors", className)}>
        {initialValue || <span className="opacity-50 italic">{placeholder}</span>}
      </Component>
    );
  }

  if (isEditing) {
    return (
      <Input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        className={cn("h-auto py-1 px-2", className)}
        placeholder={placeholder}
        {...props}
      />
    );
  }

  return (
    <Component
      className={cn(
        "cursor-pointer hover:bg-muted/50 rounded px-2 -mx-2 transition-colors border border-transparent hover:border-border",
        className
      )}
      onClick={() => setIsEditing(true)}
      title="Click to edit"
    >
      {value || <span className="opacity-50 italic">{placeholder}</span>}
    </Component>
  );
}
