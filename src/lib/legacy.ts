export function isLegacyFragment(id: string) {
  return /^(home$|series(?:\/|$)|section\/|page\/)/.test(id);
}
