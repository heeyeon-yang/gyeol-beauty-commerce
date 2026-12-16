import type { Metadata } from "next";
import "./globals.css";
import Store from "@/components/Store";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChatWidget from "@/components/ChatWidget";

export const metadata: Metadata = { title: "gyeol — 피부의 결을 읽는 뷰티 셀렉트숍", description: "KT Cloud 팀 프로젝트 데모: AI 피부 진단, 퍼스널 컬러, 비용 효율 뷰티 상담" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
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
