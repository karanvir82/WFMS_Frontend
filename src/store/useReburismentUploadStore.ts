// store/useUploadStore.ts
import { create } from "zustand";

interface UploadState {
  step: number;
  selectedFile: File | null;
  uploadResponse: any;
  mappedColumns: Record<string, string>;
  previewData: any;

  setStep: (s: number) => void;
  setSelectedFile: (f: File | null) => void;
  setUploadResponse: (r: any) => void;
  setMappedColumns: (m: Record<string, string>) => void;
  setPreviewData: (d: any) => void;

  resetAll: () => void;
}

export const useUploadStore = create<UploadState>((set) => ({
  step: 1,
  selectedFile: null,
  uploadResponse: null,
  mappedColumns: {},
  previewData: null,

  setStep: (s) => set({ step: s }),
  setSelectedFile: (f) => set({ selectedFile: f }),
  setUploadResponse: (r) => set({ uploadResponse: r }),
  setMappedColumns: (m) => set({ mappedColumns: m }),
  setPreviewData: (d) => set({ previewData: d }),

  resetAll: () =>
    set({
      step: 1,
      selectedFile: null,
      uploadResponse: null,
      mappedColumns: {},
      previewData: null,
    }),
}));