const RAW_ADMIN_EMAIL_1 =
  (import.meta.env?.VITE_ADMIN_EMAIL_1 || 'malusarekrishnab@gmail.com')
    .trim()
    .toLowerCase();

const RAW_ADMIN_EMAIL_2 =
  (import.meta.env?.VITE_ADMIN_EMAIL_2 || 'shriharshxerox.admin@gmail.com')
    .trim()
    .toLowerCase();

export const AUTHORIZED_ADMIN_EMAILS: readonly [string, string] = [
  RAW_ADMIN_EMAIL_1,
  RAW_ADMIN_EMAIL_2,
];

export function isAllowlistedAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return AUTHORIZED_ADMIN_EMAILS.includes(normalized);
}
