import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { AuthSessionProvider } from "@/components/providers/session-provider";
import { VisualThemeProvider } from "@/components/providers/visual-theme-provider";
import { DevToolsGuard } from "@/components/security/dev-tools-guard";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#082652" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1220" },
  ],
};

export const metadata: Metadata = {
  title: "RegulaDoc AI — Validação documental regulatória",
  description:
    "Apoio à decisão para conformidade documental de importações reguladas, com foco inicial em vinhos.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "RegulaDoc AI",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/favicon.ico?v=2", sizes: "any" },
      { url: "/icon.png?v=2", type: "image/png" },
      { url: "/icon.jpg?v=2", type: "image/jpeg" },
    ],
    apple: "/icon.png?v=2",
    shortcut: "/favicon.ico?v=2",
  },
};

const THEME_INIT_SCRIPT = `
(function(){
  try {
    var defId = ${JSON.stringify(process.env.NEXT_PUBLIC_DEFAULT_UI_IDENTITY === "classic" ? "classic" : "nx4t")};
    var id = localStorage.getItem('reguladoc-identity') || defId;
    if (id !== 'nx4t' && id !== 'classic') id = defId;
    var theme = localStorage.getItem('reguladoc-theme') || 'light';
    if (theme !== 'dark' && theme !== 'light') theme = 'light';
    var root = document.documentElement;
    root.dataset.uiIdentity = id;
    var eff = id === 'nx4t' ? theme : 'light';
    root.dataset.theme = eff;
    if (eff === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      data-ui-identity={process.env.NEXT_PUBLIC_DEFAULT_UI_IDENTITY === "classic" ? "classic" : "nx4t"}
      data-theme="light"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="font-sans antialiased">
        <DevToolsGuard />
        <VisualThemeProvider>
          <AuthSessionProvider>
            <TooltipProvider delayDuration={200}>
              {children}
              <Toaster position="top-right" />
            </TooltipProvider>
          </AuthSessionProvider>
        </VisualThemeProvider>
      </body>
    </html>
  );
}
