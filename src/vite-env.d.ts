/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_DEV_MERCHANT_EMAIL?: string;
  readonly VITE_DEV_MERCHANT_PASSWORD?: string;
  readonly VITE_DEV_MOCK_MERCHANT_AUTH?: string;
  readonly VITE_DEV_MOCK_ACCOUNT_ID?: string;
  readonly VITE_DEV_MOCK_ACCOUNT_NAME?: string;
  readonly VITE_DEV_STAFF_EMAIL?: string;
  readonly VITE_DEV_STAFF_PASSWORD?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
