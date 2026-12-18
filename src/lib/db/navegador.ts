"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, cuentasActivas } from "./config";

let cliente: SupabaseClient | null = null;

/** Cliente del navegador, o null si las cuentas no están activas. */
export function clienteNavegador(): SupabaseClient | null {
  if (!cuentasActivas || typeof window === "undefined") return null;
  cliente ??= createBrowserClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  return cliente;
}
