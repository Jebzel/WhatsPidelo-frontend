import { useMemo } from "react";
import { useParams } from "react-router";

export function useAccountPaths() {
  const { accountId = "" } = useParams<{ accountId: string }>();

  return useMemo(() => {
    const base = `/account/${accountId}`;
    return {
      accountId,
      base,
      home: base,
      stores: `${base}/stores`,
      storesNew: `${base}/stores/new`,
      store: (storeId: string) => `${base}/stores/${storeId}`,
      team: `${base}/team`,
      teamInvite: `${base}/team/invite`,
      teamMember: (userId: string) => `${base}/team/${userId}`,
      subscriptions: `${base}/subscriptions`,
      subscription: (subscriptionId: string) =>
        `${base}/subscriptions/${subscriptionId}`,
      billing: `${base}/billing`,
      invoice: (invoiceId: string) => `${base}/billing/invoices/${invoiceId}`,
      settings: `${base}/settings`,
      select: "/account/select",
      login: "/login",
    };
  }, [accountId]);
}
