import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { Nav } from "./components/nav";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: "Ration Desk",
  description: "Monthly ration distribution for a welfare desk",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={poppins.variable} data-theme="light">
      <body>
        <Nav />
        {children}
      </body>
    </html>
  );
}
