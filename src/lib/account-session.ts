const ACTIVE_ACCOUNT_KEY = "whatspidelo_active_account_id";
const ACTIVE_STORE_KEY = "whatspidelo_active_store_id";

export function getActiveAccountId(): string | null {
  return localStorage.getItem(ACTIVE_ACCOUNT_KEY);
}

export function setActiveAccountId(accountId: string) {
  localStorage.setItem(ACTIVE_ACCOUNT_KEY, accountId);
}

export function clearActiveAccountId() {
  localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
}

export function getActiveStoreId(): string | null {
  return localStorage.getItem(ACTIVE_STORE_KEY);
}

export function setActiveStoreId(storeId: string) {
  localStorage.setItem(ACTIVE_STORE_KEY, storeId);
}

export function clearActiveStoreId() {
  localStorage.removeItem(ACTIVE_STORE_KEY);
}
