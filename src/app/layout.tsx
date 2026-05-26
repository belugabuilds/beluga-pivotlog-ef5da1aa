import "./globals.css";
export const metadata = { title: "PivotLog", description: "A private journaling and triage tool that helps struggling founders track their business health, document hard decisions, and find clarity on whether to pivot, persist, or close." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
