"use client";
import { useRef, useState, useCallback } from "react";

interface UseFilePickerOptions {
  accept?: string;
  maxSizeMB?: number;
  multiple?: boolean;
}

interface FilePickerResult {
  file: File | null;
  preview: string | null;
  error: string | null;
  openPicker: () => void;
  reset: () => void;
  inputProps: {
    ref: React.RefObject<HTMLInputElement>;
    type: "file";
    accept?: string;
    multiple?: boolean;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  };
}

export const useFilePicker = (
  onSelect?: (file: File, preview: string) => void,
  options: UseFilePickerOptions = {}
): FilePickerResult => {
  const {
    accept = "image/*",
    maxSizeMB = 5,
    multiple = false,
  } = options;

  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const openPicker = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const reset = () => {
    setFile(null);
    setPreview(null);
    setError(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // 🔒 size validation
    if (selectedFile.size > maxSizeMB * 1024 * 1024) {
      setError(`File size must be under ${maxSizeMB}MB`);
      return;
    }

    // 🔒 type validation
    if (accept && !selectedFile.type.match(accept.replace("*", ".*"))) {
      setError("Invalid file type");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const previewUrl = reader.result as string;
      setFile(selectedFile);
      setPreview(previewUrl);
      setError(null);
      onSelect?.(selectedFile, previewUrl);
    };
    reader.readAsDataURL(selectedFile);
  };

  return {
    file,
    preview,
    error,
    openPicker,
    reset,
    inputProps: {
      ref: inputRef,
      type: "file",
      accept,
      multiple,
      onChange,
    },
  };
};
