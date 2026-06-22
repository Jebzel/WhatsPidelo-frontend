import { apiRequest } from "./client";
import { unwrapList } from "./unwrap";
import type { PlatformAccount } from "@/lib/types";

export async function fetchAccount(id: string): Promise<PlatformAccount> {
  return apiRequest<PlatformAccount>(`/platform-accounts/${id}`);
}

export async function fetchAccounts(): Promise<PlatformAccount[]> {
  const data = await apiRequest<PlatformAccount[] | { data: PlatformAccount[] }>(
    "/platform-accounts",
  );
  return unwrapList(data);
}
