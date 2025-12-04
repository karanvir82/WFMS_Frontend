import httpClient from "../httpClient";
import { ClientResponse } from "@/types/client";
import { Client } from "@/types/client";

export async function getClient(
  page: number = 0,
  limit: number = 10,
  is_all?: boolean
): Promise<ClientResponse> {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
  });
  if (is_all) {
    params.append("is_all", "true");
  }
  const response = await httpClient.get<ClientResponse>(
    `/client/all?${params.toString()}`
  );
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
