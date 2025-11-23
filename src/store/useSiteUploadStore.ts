import { create } from "zustand";

interface SiteUploadState {
  step: number;
  selectedFile: File | null;
  uploadResponse: any;
  mappedColumns: Record<string, string>;
  previewData: any;
  previewResponse: any;

  // SETTERS
  setStep: (s: number) => void;
  setSelectedFile: (f: File | null) => void;
  setUploadResponse: (r: any) => void;
  setMappedColumns: (m: Record<string, string>) => void;
  setPreviewData: (d: any) => void;
  setPreviewResponse: (res: any) => void;

  resetAll: () => void;
}

export const useSiteUploadStore = create<SiteUploadState>((set) => ({
  step: 1,
  selectedFile: null,
  uploadResponse: null,
  mappedColumns: {},
  previewData: null,
  previewResponse: null,

  setStep: (s) => set({ step: s }),
  setSelectedFile: (f) => set({ selectedFile: f }),
  setUploadResponse: (r) => set({ uploadResponse: r }),
  setMappedColumns: (m) => set({ mappedColumns: m }),
  setPreviewData: (d) => set({ previewData: d }),
  setPreviewResponse: (res) => set({ previewResponse: res }),

  resetAll: () =>
    set({
      step: 1,
      selectedFile: null,
      uploadResponse: null,
      mappedColumns: {},
      previewData: null,
      previewResponse: null,
    }),
}));
