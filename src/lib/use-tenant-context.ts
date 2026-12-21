"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@workos-inc/authkit-nextjs/components";
import { createClient, isSupabaseConfigured } from "./supabase/client";
import type { PharmacyType, UserRole } from "./types";

export interface ActiveTenant {
  id: string;
  firm_legal_name: string;
  display_name_en: string;
  display_name_hi: string | null;
  pharmacy_type: PharmacyType;
  slug: string;
  premises_address: string;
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
  authProvider: "workos" | "supabase" | null;
  isSuperAdmin: boolean;
  tenant: ActiveTenant | null;
  refresh: () => Promise<void>;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function useTenantContext(): TenantContextState {
  const { user: workosUser, loading: workosLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userDisplayName, setUserDisplayName] = useState<string | null>(null);
  const [authProvider, setAuthProvider] = useState<"workos" | "supabase" | null>(null);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [tenant, setTenant] = useState<ActiveTenant | null>(null);

  const checkSuperAdmin = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/me", { cache: "no-store" });
      if (!res.ok) {
        setIsSuperAdmin(false);
        return;
      }
      const json = (await res.json()) as { isSuperAdmin?: boolean };
      setIsSuperAdmin(Boolean(json.isSuperAdmin));
    } catch {
      setIsSuperAdmin(false);
    }
  }, []);

  const load = useCallback(async () => {
    if (workosLoading) return;

    // 1. WorkOS AuthKit session takes priority when signed in via WorkOS
    if (workosUser) {
      setError(null);
      setAuthProvider("workos");
      setUserId(workosUser.id);
      setUserEmail(workosUser.email ?? null);
      const name = [workosUser.firstName, workosUser.lastName]
        .filter(Boolean)
        .join(" ")
        .trim();
      setUserDisplayName(name || workosUser.email || "Pharmacy Owner");
      await checkSuperAdmin();

      // Only query user_profiles by user_id when the ID is UUID-compatible
      // (WorkOS IDs like user_01... are text strings).
      if (isSupabaseConfigured() && UUID_RE.test(workosUser.id)) {
        try {
          const supabase = createClient();
          const { data: profile } = await supabase
            .from("user_profiles")
            .select("tenant_id, role")
            .eq("user_id", workosUser.id)
            .maybeSingle();

          if (profile?.tenant_id) {
            setRole((profile.role as UserRole) ?? null);
            const { data: tRow } = await supabase
              .from("tenants")
              .select(
                "id, firm_legal_name, display_name_en, display_name_hi, pharmacy_type, slug, premises_address, district_code, pincode, operating_hours, last_stock_updated_at, compliance_state, is_public_active"
              )
              .eq("id", profile.tenant_id)
              .maybeSingle();
            setTenant((tRow as ActiveTenant) ?? null);
          } else {
            setTenant(null);
          }
        } catch {
          setTenant(null);
        }
      } else {
        setTenant(null);
      }

      setLoading(false);
      return;
    }

    // 2. Fallback to Supabase Auth session
    if (!isSupabaseConfigured()) {
      setError("Supabase environment variables are missing.");
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      const {
        data: { user },
        error: userErr,
      } = await supabase.auth.getUser();

      if (userErr || !user) {
        setError("Please sign in to access your pharmacy dashboard.");
        setLoading(false);
        return;
      }

      setError(null);
      setAuthProvider("supabase");
      setUserId(user.id);
      setUserEmail(user.email ?? null);
      setUserDisplayName(
        (user.user_metadata?.full_name as string | undefined) ||
          user.email ||
          "Pharmacy Owner"
      );
      await checkSuperAdmin();

      const { data: profile, error: profErr } = await supabase
        .from("user_profiles")
        .select("tenant_id, role")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profErr) {
        const msg = profErr.message.toLowerCase();
        const tableMissing =
          profErr.code === "PGRST205" ||
          msg.includes("schema cache") ||
          msg.includes("does not exist");
        if (tableMissing) {
          // Database migration hasn't been executed yet — keep Control Room usable
          setTenant(null);
          setLoading(false);
          return;
        }
        setError(profErr.message);
        setLoading(false);
        return;
      }

      if (!profile || !profile.tenant_id) {
        setRole((profile?.role as UserRole) ?? null);
        setTenant(null);
        setLoading(false);
        return;
      }

      setRole(profile.role as UserRole);

      const { data: tRow, error: tErr } = await supabase
        .from("tenants")
        .select(
          "id, firm_legal_name, display_name_en, display_name_hi, pharmacy_type, slug, premises_address, district_code, pincode, operating_hours, last_stock_updated_at, compliance_state, is_public_active"
        )
        .eq("id", profile.tenant_id)
        .single();

      if (tErr) {
        setError(tErr.message);
      } else {
        setTenant(tRow as ActiveTenant);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tenant context.");
    } finally {
      setLoading(false);
    }
  }, [workosUser, workosLoading, checkSuperAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  return {
    loading: loading || workosLoading,
    error,
    role,
    userId,
    userEmail,
    userDisplayName,
    authProvider,
    isSuperAdmin,
    tenant,
    refresh: load,
  };
}
