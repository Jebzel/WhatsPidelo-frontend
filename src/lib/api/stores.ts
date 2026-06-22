import { apiRequest } from "./client";
import { unwrapList } from "./unwrap";
import type { Store } from "@/lib/types";

export async function fetchStores(accountId?: string): Promise<Store[]> {
  const query = accountId ? `?accountId=${encodeURIComponent(accountId)}` : "";
  const data = await apiRequest<Store[] | { data: Store[] }>(`/stores${query}`);
  return unwrapList(data);
}

export async function fetchStore(id: string): Promise<Store> {
  return apiRequest<Store>(`/stores/${id}`);
}
