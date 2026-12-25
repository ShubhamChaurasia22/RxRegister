"use client";

import { useCallback, useEffect, useState } from "react";
import type { PharmacyType, UserRole } from "./types";

export interface ActiveTenant {
  id: string;
  firm_legal_name: string;
  display_name_en: string;
  display_name_hi: string | null;
  pharmacy_type: PharmacyType;
  slug: string;
  premises_address: string;
  state_code?: string;
  district_code: string;
  pincode: string;
  operating_hours: string;
  last_stock_updated_at: string;
  compliance_state: string;
  is_public_active: boolean;
}

export interface TenantContextState {
  loading: boolean;
  error: string | null;
  role: UserRole | null;
  userId: string | null;
  userEmail: string | null;
  userDisplayName: string | null;
  authProvider: "server" | null;
  isSuperAdmin: boolean;
  tenant: ActiveTenant | null;
  refresh: () => Promise<void>;
}

/**
 * Fetches active user & tenant from server-only HttpOnly session (/api/auth/me).
 * Zero localStorage, zero sessionStorage, zero client-readable auth cookies.
 */
export function useTenantContext(): TenantContextState {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userDisplayName, setUserDisplayName] = useState<string | null>(null);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [tenant, setTenant] = useState<ActiveTenant | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setUserId(null);
        setUserEmail(null);
        setRole(null);
        setIsSuperAdmin(false);
        setTenant(null);
        return;
      }
      const json = (await res.json()) as {
        user?: {
          id: string;
          email: string;
          role: UserRole;
          fullName: string;
        } | null;
        tenant?: ActiveTenant | null;
      };

      if (!json.user) {
        setUserId(null);
        setUserEmail(null);
        setUserDisplayName(null);
        setRole(null);
        setIsSuperAdmin(false);
        setTenant(null);
        return;
      }

      setUserId(json.user.id);
      setUserEmail(json.user.email);
      setUserDisplayName(json.user.fullName || json.user.email);
      setRole(json.user.role);
      setIsSuperAdmin(json.user.role === "super_admin");
      setTenant(json.tenant ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load session");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return {
    loading,
    error,
    role,
    userId,
    userEmail,
    userDisplayName,
    authProvider: userId ? "server" : null,
    isSuperAdmin,
    tenant,
    refresh: load,
  };
}
