export interface Activity {
  id: string;
  name: string;
}
export interface ActivityResponse {
  code: number;
  message: string;
  success: boolean;
  data: Activity;
}
