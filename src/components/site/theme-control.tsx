import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Moon, Sun, Monitor } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { parseTheme, resolveTheme, THEME_STORAGE_KEY, type ThemePreference } from "@/lib/theme";

const ThemeContext = createContext({
  preference: "system" as ThemePreference,
  setPreference: (_value: ThemePreference) => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>("system");
  useEffect(() => {
    try {
      setPreferenceState(parseTheme(localStorage.getItem(THEME_STORAGE_KEY)));
    } catch {
      /* Storage can be blocked. */
    }
  }, []);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const resolved = resolveTheme(preference, media.matches);
      document.documentElement.classList.toggle("dark", resolved === "dark");
      document.documentElement.dataset["theme"] = resolved;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [preference]);
  const setPreference = (value: ThemePreference) => {
    setPreferenceState(value);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, value);
    } catch {
      /* Keep switching available. */
    }
  };
  return (
    <ThemeContext.Provider value={{ preference, setPreference }}>{children}</ThemeContext.Provider>
  );
}

export function ThemeControl() {
  const { preference, setPreference } = useContext(ThemeContext);
  const Icon = preference === "system" ? Monitor : preference === "dark" ? Moon : Sun;
  return (
    <Select value={preference} onValueChange={(v) => setPreference(parseTheme(v))}>
      <SelectTrigger
        aria-label="Appearance"
        title="Appearance"
        className="h-11 w-14 shrink-0 border-hairline px-2 sm:w-28"
      >
        <Icon className="h-4 w-4" />
        <em className="hidden not-italic sm:inline">
          {preference === "system" ? "System" : preference === "dark" ? "Dark" : "Light"}
        </em>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="light">Light</SelectItem>
        <SelectItem value="dark">Dark</SelectItem>
        <SelectItem value="system">System Default</SelectItem>
      </SelectContent>
    </Select>
  );
}
