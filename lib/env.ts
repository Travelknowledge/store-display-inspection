const requiredEnvNames = [
  "NEXT_PUBLIC_SUPABASE_URL"
] as const;

export function hasSupabaseEnv() {
  return (
    requiredEnvNames.every((name) => Boolean(process.env[name])) &&
    Boolean(process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}

export function getSupabaseEnv() {
  if (!hasSupabaseEnv()) {
    const missing: string[] = requiredEnvNames.filter((name) => !process.env[name]);

    if (!process.env.SUPABASE_SECRET_KEY && !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      missing.push("SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY");
    }

    throw new Error(`Missing Supabase env vars: ${missing.join(", ")}`);
  }

  return {
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    serviceRoleKey: (process.env.SUPABASE_SECRET_KEY ||
      process.env.SUPABASE_SERVICE_ROLE_KEY) as string
  };
}
