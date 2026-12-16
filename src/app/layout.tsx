import type { Metadata } from "next";
import "@fontsource-variable/sora";
import "@fontsource-variable/noto-nastaliq-urdu";
import "@fontsource-variable/manrope";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: `${profile.name} | ${profile.role}`,
  description: "Altaf Khan is a DevOps Engineer and Linux System Administrator in Islamabad, Pakistan, specializing in production infrastructure, automation, and application deployment.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
