"use client";

import * as React from "react";

export type VisualIdentity = "nx4t" | "classic";
export type ColorMode = "light" | "dark";

interface VisualThemeContextValue {
  identity: VisualIdentity;
  colorMode: ColorMode;
  sidebarCollapsed: boolean;
  setIdentity: (identity: VisualIdentity) => void;
  toggleIdentity: () => void;
  setColorMode: (mode: ColorMode) => void;
  toggleColorMode: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebarCollapsed: () => void;
}

const IDENTITY_KEY = "reguladoc-identity";
const THEME_KEY = "reguladoc-theme";
const COLLAPSED_KEY = "reguladoc-nav-collapsed";

const DEFAULT_IDENTITY: VisualIdentity =
  process.env.NEXT_PUBLIC_DEFAULT_UI_IDENTITY === "classic" ? "classic" : "nx4t";

const VisualThemeContext = React.createContext<VisualThemeContextValue | null>(null);

function applyDomAttributes(identity: VisualIdentity, colorMode: ColorMode) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.uiIdentity = identity;
  const effectiveTheme: ColorMode = identity === "nx4t" ? colorMode : "light";
  root.dataset.theme = effectiveTheme;
  if (effectiveTheme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}

export function VisualThemeProvider({ children }: { children: React.ReactNode }) {
  const [identity, setIdentityState] = React.useState<VisualIdentity>(DEFAULT_IDENTITY);
  const [colorMode, setColorModeState] = React.useState<ColorMode>("light");
  const [sidebarCollapsed, setSidebarCollapsedState] = React.useState<boolean>(false);

  React.useEffect(() => {
    let storedIdentity: VisualIdentity = DEFAULT_IDENTITY;
    let storedTheme: ColorMode = "light";
    let storedCollapsed = false;

    try {
      const id = localStorage.getItem(IDENTITY_KEY);
      if (id === "nx4t" || id === "classic") {
        storedIdentity = id;
      }
      const th = localStorage.getItem(THEME_KEY);
      if (th === "dark" || th === "light") {
        storedTheme = th;
      }
      storedCollapsed = localStorage.getItem(COLLAPSED_KEY) === "true";
    } catch {
      // Ignore storage access errors
    }

    setIdentityState(storedIdentity);
    setColorModeState(storedTheme);
    setSidebarCollapsedState(storedCollapsed);
    applyDomAttributes(storedIdentity, storedTheme);

    const onStorage = (event: StorageEvent) => {
      if (event.key === IDENTITY_KEY && (event.newValue === "nx4t" || event.newValue === "classic")) {
        setIdentityState(event.newValue);
        applyDomAttributes(event.newValue, storedTheme);
      }
      if (event.key === THEME_KEY && (event.newValue === "light" || event.newValue === "dark")) {
        setColorModeState(event.newValue);
        applyDomAttributes(storedIdentity, event.newValue);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setIdentity = React.useCallback(
    (next: VisualIdentity) => {
      setIdentityState(next);
      applyDomAttributes(next, colorMode);
      try {
        localStorage.setItem(IDENTITY_KEY, next);
      } catch {
        // Ignore storage errors
      }
    },
    [colorMode],
  );

  const toggleIdentity = React.useCallback(() => {
    setIdentity(identity === "nx4t" ? "classic" : "nx4t");
  }, [identity, setIdentity]);

  const setColorMode = React.useCallback(
    (next: ColorMode) => {
      setColorModeState(next);
      applyDomAttributes(identity, next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // Ignore storage errors
      }
    },
    [identity],
  );

  const toggleColorMode = React.useCallback(() => {
    setColorMode(colorMode === "dark" ? "light" : "dark");
  }, [colorMode, setColorMode]);

  const setSidebarCollapsed = React.useCallback((collapsed: boolean) => {
    setSidebarCollapsedState(collapsed);
    try {
      localStorage.setItem(COLLAPSED_KEY, String(collapsed));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleSidebarCollapsed = React.useCallback(() => {
    setSidebarCollapsed(!sidebarCollapsed);
  }, [sidebarCollapsed, setSidebarCollapsed]);

  const value = React.useMemo<VisualThemeContextValue>(
    () => ({
      identity,
      colorMode,
      sidebarCollapsed,
      setIdentity,
      toggleIdentity,
      setColorMode,
      toggleColorMode,
      setSidebarCollapsed,
      toggleSidebarCollapsed,
    }),
    [
      identity,
      colorMode,
      sidebarCollapsed,
      setIdentity,
      toggleIdentity,
      setColorMode,
      toggleColorMode,
      setSidebarCollapsed,
      toggleSidebarCollapsed,
    ],
  );

  return <VisualThemeContext.Provider value={value}>{children}</VisualThemeContext.Provider>;
}

export function useVisualTheme(): VisualThemeContextValue {
  const ctx = React.useContext(VisualThemeContext);
  if (!ctx) {
    return {
      identity: DEFAULT_IDENTITY,
      colorMode: "light",
      sidebarCollapsed: false,
      setIdentity: () => {},
      toggleIdentity: () => {},
      setColorMode: () => {},
      toggleColorMode: () => {},
      setSidebarCollapsed: () => {},
      toggleSidebarCollapsed: () => {},
    };
  }
  return ctx;
}
