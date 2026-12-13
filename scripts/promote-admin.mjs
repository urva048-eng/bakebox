/**
 * Promote an existing registered BakeBox user to the 'admin' role securely via CLI.
 * Usage:
 *   node --env-file=.env.local scripts/promote-admin.mjs owner@bakebox.pk
 */
import { createClient } from "@supabase/supabase-js";

const targetEmail = process.argv[2]?.trim().toLowerCase();
if (!targetEmail) {
  console.error("Usage: node --env-file=.env.local scripts/promote-admin.mjs <email>");
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment."
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data: user, error: findErr } = await supabase
  .from("profiles")
  .select("id, email, role")
  .ilike("email", targetEmail)
  .maybeSingle();

if (findErr || !user) {
  console.error(
    `No profile found for ${targetEmail}. Ensure the user has signed up first.`
  );
  process.exit(1);
}

const { error: updateErr } = await supabase
  .from("profiles")
  .update({ role: "admin" })
  .eq("id", user.id);

if (updateErr) {
  console.error("Failed to promote admin:", updateErr.message);
  process.exit(1);
}

console.log(`Success: ${user.email} (${user.id}) is now an authorized BakeBox admin.`);
