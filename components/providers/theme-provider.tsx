"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";

export function ThemeProvider({
  children,
  ...props
}: ComponentProps<typeof NextThemesProvider>) {
  const pathname = usePathname();
  // The portfolio and the invitation are designed for light only.
  const isLightOnly = pathname === "/" || pathname?.startsWith("/graduation");

  return (
    <NextThemesProvider
      {...props}
      forcedTheme={isLightOnly ? "light" : undefined}
    >
      {children}
    </NextThemesProvider>
  );
}
