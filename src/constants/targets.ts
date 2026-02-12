import { env } from "@/env";

// Application targets to automate
export const TARGETS = [
  { name: "Acme Corp", url: `${env.BASE_URL}/acme.html` },
  { name: "Globex Corporation", url: `${env.BASE_URL}/globex.html` },
] as const;
