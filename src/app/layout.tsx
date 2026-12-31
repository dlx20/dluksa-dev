import type { Metadata } from "next";
import { Geist, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import ThemeProvider from "@/components/ThemeProvider";
import type { ThemeProviderProps } from "next-themes";
import { DEFAULT_THEME, THEME_IDS } from "@/lib/themes";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

// Theme props
const THEME_PROPS = {
  attribute: "class",
  defaultTheme: DEFAULT_THEME,
  themes: THEME_IDS,
  enableSystem: false,
} satisfies ThemeProviderProps;

// site fonts
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "latin-ext"],
});
const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "My Portfolio",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${jetbrainsMono.variable} ${geist.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Stored accent applied before page rendered */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var a=localStorage.getItem("accent-color");if(a&&/^--color-[a-z-]+$/.test(a))document.documentElement.style.setProperty("--color-accent","var("+a+")")}catch(e){}`,
          }}
        />
      </head>
      <body className="isolate flex min-h-svh flex-col font-mono bg-surface-base text-fg-base antialiased selection:bg-accent/30">
        <ThemeProvider {...THEME_PROPS}>
          <Header />
          <div className="flex flex-1 flex-col overflow-x-clip">{children}</div>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
