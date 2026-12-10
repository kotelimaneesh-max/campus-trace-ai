import type { Metadata } from "next";
import { AuthProvider } from "@/components/AuthProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "CampusTrace AI — Smart Campus Lost & Found",
  description:
    "AI-powered campus lost & found platform featuring Gemini visual tagging, intelligent matching, and verified QR pickups.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full dark antialiased">
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-50 selection:bg-cyan-500/30 selection:text-cyan-100">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
