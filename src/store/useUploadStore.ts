import { create } from "zustand";

interface UploadState {
  step: number;
  selectedFile: File | null;
  uploadResponse: any;
  mappedColumns: Record<string, string>;
  previewData: any;
  previewResponse: any;
  
  setStep: (step: number) => void;
  setSelectedFile: (file: File | null) => void;
  setUploadResponse: (data: any) => void;
  setMappedColumns: (mapped: Record<string, string>) => void;
  setPreviewData: (data: any) => void;
  setPreviewResponse: (data: any) => void;
  resetAll: () => void;
}

const initialState = {
  step: 1,
  selectedFile: null,
  uploadResponse: null,
  mappedColumns: {},
  previewData: null,
  previewResponse: null,
};

export const createUploadStore = () => {
  return create<UploadState>((set) => ({
    ...initialState,
    
    setStep: (step) => set({ step }),
    setSelectedFile: (selectedFile) => set({ selectedFile }),
    setUploadResponse: (uploadResponse) => set({ uploadResponse }),
    setMappedColumns: (mappedColumns) => set({ mappedColumns }),
    setPreviewData: (previewData) => set({ previewData }),
    setPreviewResponse: (previewResponse) => set({ previewResponse }),
    resetAll: () => set(initialState),
  }));
};

// Example: Create specific stores for different entities
export const useEmployeeUploadStore = createUploadStore();
export const usePOUploadStore = createUploadStore();
