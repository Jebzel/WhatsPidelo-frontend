import { apiRequest } from "./client";
import type { LoginResponse } from "@/lib/types";

export async function loginMerchant(
  email: string,
  password: string,
): Promise<LoginResponse> {
  return apiRequest<LoginResponse>("/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}
