import type { AccountMembership, AuthUser } from "@/lib/types";

export const DEV_MOCK_TOKEN = "dev-mock-merchant-token";

export function isDevMockAuthEnabled(): boolean {
  return (
    import.meta.env.DEV &&
    import.meta.env.VITE_DEV_MOCK_MERCHANT_AUTH === "true"
  );
}

export function isDevMockToken(token: string | null | undefined): boolean {
  return token === DEV_MOCK_TOKEN;
}

export function buildDevMockSession(email: string): {
  user: AuthUser;
  memberships: AccountMembership[];
  token: string;
} {
  const localPart = email.split("@")[0] ?? "merchant";
  const nameParts = localPart.replace(/[._-]/g, " ").split(/\s+/).filter(Boolean);
  const firstName = nameParts[0] ?? "Comercio";
  const lastName = nameParts.slice(1).join(" ");

  const accountId =
    import.meta.env.VITE_DEV_MOCK_ACCOUNT_ID?.trim() || "dev-mock-account-id";
  const accountName =
    import.meta.env.VITE_DEV_MOCK_ACCOUNT_NAME?.trim() || "Cuenta demo";

  return {
    token: DEV_MOCK_TOKEN,
    user: {
      userId: 0,
      username: email,
      firstName: firstName.charAt(0).toUpperCase() + firstName.slice(1),
      lastName: lastName
        ? lastName.charAt(0).toUpperCase() + lastName.slice(1)
        : "",
      email,
      roles: "owner",
    },
    memberships: [
      {
        accountId,
        role: "owner",
        accountName,
        tradeName: accountName,
      },
    ],
  };
}
