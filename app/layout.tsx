import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Commonspace — your team's workspace",
  description: "One considered home for the apps your team uses every day.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
