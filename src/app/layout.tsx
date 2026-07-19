import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import MobileTouchGlow from "@/components/ui/MobileTouchGlow";

export const metadata: Metadata = {
  title: "BehaviorOS — Personal Behavior Intelligence Platform",
  description:
    "Understand why you succeed, predict when you'll fail, and improve the habits that matter most.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>
          {/* Mobile touch glow — follows finger like a cursor effect */}
          <MobileTouchGlow />
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
