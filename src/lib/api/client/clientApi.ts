import httpClient from "../httpClient";
import { ClientResponse } from "@/types/client";
import { Client } from "@/types/client";

export async function getClient(params?: {
  page?: number;
  limit?: number;
  is_all?: boolean; // Changed from fetchAll to is_all
}): Promise<ClientResponse> {
  const searchParams = new URLSearchParams();

  // Only add is_active parameter when is_all is true
  if (params?.is_all === true) {
    searchParams.append("is_all", "true");
    searchParams.append("is_active", "1"); // Only active clients when fetching all
  }

  // For pagination mode (is_all is false or undefined)
  // We should still send page and limit parameters
  if (params?.page !== undefined) {
    searchParams.append("page", params.page.toString());
  }

  if (params?.limit !== undefined) {
    searchParams.append("page_size", params.limit.toString());
  }

  const query = searchParams.toString() ? `?${searchParams.toString()}` : "";
  const response = await httpClient.get<ClientResponse>(`/client/all${query}`);
  return response.data;
}
export async function getAllClient(
  
  is_all?: boolean
): Promise<ClientResponse> {
  const params = new URLSearchParams();
  if (is_all) {
    params.append("is_all", "true");
  }
  const response = await httpClient.get<ClientResponse>(
    `/client/all?${params.toString()}`
  );
  return response.data;
}
export async function getClientById(clientId: number): Promise<ClientResponse> {
  const response = await httpClient.get<ClientResponse>(`/client/${clientId}`);
  return response.data;
}

export async function createClient(payload: {
  company_name: string;
  display_name: string;
  gst_number: string;
  state: string;
  address: string;
  alternate_address?: string | null;
}): Promise<ClientResponse> {
  const response = await httpClient.post<ClientResponse>(
    "/client/create",
    payload
  );
  return response.data;
}

export async function updateClient(
  clientId: number,
  payload: Partial<
    Pick<
      Client,
      | "company_name"
      | "display_name"
      | "gst_number"
      | "state"
      | "address"
      | "alternate_address"
    >
  >
): Promise<ClientResponse> {
  const response = await httpClient.put<ClientResponse>(
    `/client/${clientId}`,
    payload
  );
  return response.data;
}

export async function deleteClient(clientId: number): Promise<ClientResponse> {
  const response = await httpClient.delete<ClientResponse>(
    `/client/${clientId}`
  );
  return response.data;
}
