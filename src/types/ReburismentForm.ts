export interface Site {
  site_id: number;
  site_name: string;
  site_address: string;
}

export interface SitesByDateResponse {
  code: number;
  message: string;
  success: boolean;
  data: {
    date: string; // YYYY-MM-DD
    sites: Site[];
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

export interface CreateClaimData {
  date: string; // YYYY-MM-DD format
  type: "single_site" | "multiple_site";
  purpose: string;
  site_id: SiteId[];
  project_id: number;
  expense_category: string;
  circle_id: number;
  expense_type: ExpenseType;
  remarks: string;
}

export interface CreateClaimResponse {
  code: number;
  message: string;
  success: boolean;
  data: any;
}

