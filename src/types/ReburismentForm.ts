import { ExpenseItem } from "./travelMode";

export interface Sites {
  site_id: number;
  site_name: string;
  site_address: string;
  project_id: number;
  project_name: string;
  circle_id: number;
  circle_name: string;
  circle_code?: string;
  work_site_id?: number;
}

export interface SitesByDateResponse {
  code: number;
  message: string;
  success: boolean;
  data: {
    date: string; // YYYY-MM-DD
    sites: Sites[];
  };
}


//////////////////////////////////////////

interface Attachment {
  fileKey: string;
}

interface TravellingWithPerson {
  id: number;
  name: string;
}

interface TravelEntry {
  travel_mode: string;
  amount: number;
  travelling_with: TravellingWithPerson[];
  start_location: string;
  end_location: string;
  attachments: Attachment[];
}

interface DaEntry {
  amount: number;
  attachments: Attachment[];
}

interface OtherEntry {
  category: string;
  amount: number;
  attachments: Attachment[];
}

interface hotelEntry {
  amount: number;
  attachments: Attachment[];
}

interface ExpenseType {
  travel: TravelEntry[];
  da: DaEntry[];
  other: OtherEntry[];
  hotel:hotelEntry[];
}

interface SiteId {
  id: number;
}

// src/types/ReburismentForm.ts
export interface CreateClaimData {
  date: string;
  type: "single_site" | "multiple_site";
  sites: number[];
  project_id: number;
  purpose: string;
  circle_id: number;
  expenses: ExpenseItem[];
  remarks: string;
  claim_category?: "local" | "outstation"; // ← add this
}


export interface CreateClaimResponse {
  code: number;
  message: string;
  success: boolean;
  data: any;
}

export interface UploadResponse {
  data: {
    file_id: string;
    required_columns: string[];
    optional_columns: string[];
    mapped_columns: Record<string, string>;
    file_columns: string[];
  };
  message: string;
  success: boolean;
  code: number;
}
