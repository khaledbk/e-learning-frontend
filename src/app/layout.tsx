import type { ReactNode } from "react";
import Providers from "@/components/Providers";
import Navigation from "@/components/Navigation";
import "./globals.css";

export const metadata = {
  title: "E-Learning",
  description: "Quebec elementary school e-learning platform",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body>
        <Providers>
          <Navigation />
          <main>{children}</main>
        </Providers>
      </body>
    </html>
  );
}
