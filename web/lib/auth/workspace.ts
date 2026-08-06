/** @deprecated Domain restriction removed — any Google account may sign in. */
export function isAllowedWorkspaceEmail(email: string | null | undefined): boolean {
  return Boolean(email);
}
