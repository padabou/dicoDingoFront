"use client";

import { ThemeProvider } from "@/components/theme/ThemeProvider";

export function Providers({ children }) {
  return <ThemeProvider defaultTheme="light">{children}</ThemeProvider>;
}
