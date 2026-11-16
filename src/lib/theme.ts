export type ThemePreference = "light" | "dark" | "system";
export const THEME_STORAGE_KEY = "cosai-appearance";
export function parseTheme(value: string | null): ThemePreference {
  return value === "light" || value === "dark" ? value : "system";
}
export function resolveTheme(preference: ThemePreference, deviceDark: boolean) {
  return preference === "system" ? (deviceDark ? "dark" : "light") : preference;
}