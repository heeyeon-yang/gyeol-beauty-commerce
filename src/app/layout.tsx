import type { Metadata } from "next";
import "./globals.css";
import Store from "@/components/Store";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChatWidget from "@/components/ChatWidget";

export const metadata: Metadata = { title: "gyeol — K-beauty matched to your skin", description: "Team project demo: global K-beauty store with AI skin test, color match and cost-efficient beauty chat." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Store>
          <Header />
          <main>{children}</main>
          <Footer />
          <ChatWidget />
        </Store>
      </body>
    </html>
  );
}
