import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Header } from "@/components/header";
import { Sidebar } from "@/components/sidebar";
import { AppFooter } from "@/components/app-footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Trade Secrets - Politician Investment Tracker",
  description: "Track and visualize politician investments in stocks from India, US, and more countries. Discover political investment patterns and trends.",
  keywords: "politician investments, stock tracker, political transparency, investment disclosure",
  authors: [{ name: "Trade Secrets" }],
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="min-h-screen bg-background font-sans antialiased hide-scrollbar">
            <div className="flex flex-col h-screen hide-scrollbar">
              <div className="flex flex-1 hide-scrollbar">
                <Sidebar className="flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <main className="h-full main-content-scroll">
                    <div className="h-full px-4 py-8">
                      <div className="h-full rounded-3xl p-8 bg-card border border-border max-w-none overflow-y-auto hide-scrollbar">
                        <div className="card-container">
                          {children}
                        </div>
                      </div>
                    </div>
                  </main>
                </div>
              </div>
              <AppFooter />
            </div>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
