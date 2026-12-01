import React, { createContext, useContext, useState, useEffect } from "react";

interface ThemeContextType {
  theme: "dark" | "light";
  toggleTheme: () => void;
  switchable: boolean;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: "light",
  toggleTheme: () => {},
  switchable: false,
});

export function ThemeProvider({
  children,
  switchable = false,
}: {
  children: React.ReactNode;
  switchable?: boolean;
}) {
  const [theme, setTheme] = useState<"dark" | "light">("light");
  const storedApplied = React.useRef(false);

  useEffect(() => {
    if (!storedApplied.current) {
      storedApplied.current = true;
      try {
        const stored = localStorage.getItem("theme");
        if (stored === "dark" || stored === "light") {
          setTheme(stored);
          return;
        }
      } catch {
        // Storage can throw in private mode. Keep the prerendered light desk.
      }
    }
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.classList.toggle("light", theme === "light");
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // Ignore quota and private-mode failures.
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, switchable }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
