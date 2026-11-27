import type { Metadata } from "next";
import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export const metadata: Metadata = {
  title: "DSM Coin | BNB Smart Chain Community Meme & Governance Token",
  description:
    "Official DSM Coin Web3 portal. Fixed 1,000,000,000 supply on BNB Smart Chain with zero transfer tax and transparent tokenomics.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0a0a0a] text-gray-100 flex flex-col justify-between selection:bg-dsm-gold selection:text-black">
        <Navbar />
        <main className="flex-grow pt-24">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
