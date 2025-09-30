import { ClientResponse } from "@/types/client";
import httpClient from "../httpClient";

export async function getClient(): Promise<ClientResponse> {
  const response = await httpClient.get<ClientResponse>("/client/all");
  return response.data;
}
