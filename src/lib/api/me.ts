import { apiRequest } from "./client";
import type { MerchantMeResponse } from "@/lib/types";

export async function fetchMerchantMe(): Promise<MerchantMeResponse> {
  return apiRequest<MerchantMeResponse>("/me");
}
