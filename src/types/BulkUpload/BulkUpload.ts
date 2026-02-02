export interface BulkUploadField {
  key: string;
  label: string;
  required?: boolean;
}

export interface BulkUploadConfig {
  title: string;
  entityName: string;

  acceptedFormats: string[];
  maxFileSizeMB: number;

  mapView: {
    sectionTitle: string;
    fields: BulkUploadField[];
  };

  previewMessages: {
    ready: (ready: number, total: number) => string;
  };
}
