/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Apps Script web app URL ending in /exec (see apps-script/README.md) */
  readonly VITE_APPS_SCRIPT_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
