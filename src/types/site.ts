export interface Site {
  id: number;
  site_id: string;
  name: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  circle: {
    id: number;
    code: string;
    name: string;
  } | null;
  project: {
    id: number;
    name: string;
  } | null;
  is_active: number;
  added_by: {
    id: number;
    name: string;
  } | null;
  created_at: string;
}

export interface SiteData {
  page: number;
  page_size: number;
  total_count: number;
  total_records: number;
  total_pages: number;
  sites: Site[];
}

export interface SiteResponse {
  code: number;
  message: string;
  data: SiteData;
  success: boolean;
}
