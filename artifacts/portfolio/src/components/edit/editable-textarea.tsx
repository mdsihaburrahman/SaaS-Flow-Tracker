import React, { useState, useEffect, useRef } from "react";
import { useEditMode } from "@/hooks/use-edit-mode";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface EditableTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  value: string;
  onSave: (value: string) => void;
  className?: string;
  placeholder?: string;
}

export function EditableTextarea({
  value: initialValue,
  onSave,
  className,
  placeholder,
  ...props
}: EditableTextareaProps) {
  const { isEditMode } = useEditMode();
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialValue || "");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setValue(initialValue || "");
  }, [initialValue]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      // Auto-resize
      textareaRef.current.style.height = "inherit";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [isEditing]);

  const handleSave = () => {
    setIsEditing(false);
    if (value !== initialValue) {
      onSave(value);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Escape") {
      setValue(initialValue || "");
      setIsEditing(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "inherit";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  if (!isEditMode) {
    return (
      <div className={cn("whitespace-pre-wrap", className)}>
        {initialValue || <span className="opacity-50 italic">{placeholder}</span>}
      </div>
    );
  }

  if (isEditing) {
    return (
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        className={cn("min-h-[100px] resize-none overflow-hidden", className)}
        placeholder={placeholder}
        {...props}
      />
    );
  }

  return (
    <div
      className={cn(
        "cursor-pointer hover:bg-muted/50 rounded px-2 -mx-2 transition-colors border border-transparent hover:border-border whitespace-pre-wrap min-h-[40px]",
        className
      )}
      onClick={() => setIsEditing(true)}
      title="Click to edit"
    >
      {value || <span className="opacity-50 italic">{placeholder}</span>}
    </div>
  );
}
