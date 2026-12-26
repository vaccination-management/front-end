import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

// Runs the e2e suite against the Docker stack (deploy/) at https://localhost, whose certificate is Caddy's local CA.
export default defineConfig({ ...base, use: { ...base.use, baseURL: "https://localhost", ignoreHTTPSErrors: true } });
