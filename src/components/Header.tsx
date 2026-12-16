"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ShoppingBag, User, Menu, X } from "lucide-react";
import { useStore } from "./Store";
import { Sparkle } from "./Decor";
import { members, SKIN_KO } from "@/lib/data";

const NAV = [
  { href: "/products/?c=best", label: "랭킹" },
  { href: "/products/?g=skincare", label: "스킨케어" },
  { href: "/products/?g=makeup", label: "메이크업" },
  { href: "/products/?c=sale", label: "특가" },
  { href: "/skin-test/", label: "피부 진단", ai: true },
  { href: "/color-match/", label: "퍼스널 컬러", ai: true },
  { href: "/ai/", label: "AI 상담", ai: true },
];

export default function Header() {
  const { member, setMemberId, cart } = useStore();
  const [open, setOpen] = useState(false);
  const [acct, setAcct] = useState(false);
  const router = useRouter();
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  return (
    <header className="sticky top-0 z-40 bg-ivory/85 backdrop-blur-xl border-b border-line">
      <div className="bg-[#f1f1f0] text-ink/70 text-[12px] text-center py-2 px-4 tracking-wide">3만 원 이상 무료배송 · 첫 구매 15% 할인 쿠폰</div>
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 h-[68px] flex items-center gap-6">
        <button className="md:hidden p-2 -ml-2" onClick={() => setOpen(!open)} aria-label="메뉴">{open ? <X size={22} /> : <Menu size={22} />}</button>
        <Link href="/" className="logo font-display text-[27px] leading-none tracking-[-0.01em] italic">gyeol</Link>
        <nav className="hidden md:block ml-10 lg:ml-16">
          <ul className="flex items-center gap-6 text-[15px] font-medium">
            {NAV.filter((n) => !n.ai).map((n) => (
              <li key={n.label}><Link href={n.href} className="py-2 hover:opacity-60 transition">{n.label}</Link></li>
            ))}
            <li className="flex items-center gap-1.5 ml-2">
              {NAV.filter((n) => n.ai).map((n) => (
                <Link key={n.label} href={n.href} className="ai-pill flex items-center gap-1.5 h-8 px-3 rounded-full text-[13.5px]"><Sparkle className="w-2.5 h-2.5 text-[#7d9fb8]" />{n.label}</Link>
              ))}
            </li>
          </ul>
        </nav>
        <form onSubmit={(e) => { e.preventDefault(); const q = new FormData(e.currentTarget).get("q"); router.push(`/products/?q=${encodeURIComponent(String(q ?? ""))}`); }}
          className="hidden lg:flex ml-auto w-72 items-center rounded-full bg-ice px-4 h-10">
          <input name="q" placeholder="찾는 제품이 있나요?" className="flex-1 bg-transparent outline-none text-[14px]" />
          <Search size={17} className="text-sub" />
        </form>
        <div className="ml-auto lg:ml-0 flex items-center gap-1">
          <div className="relative">
            <button onClick={() => setAcct(!acct)} className="flex items-center gap-2 h-10 px-3 rounded-full hover:bg-ice text-sm">
              <User size={19} /><span className="hidden sm:inline">{member ? `${member.name}님` : "로그인"}</span>
            </button>
            {acct && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-line bg-white shadow-xl p-2 max-h-96 overflow-auto">
                <p className="text-xs text-sub px-3 py-2">데모용 회원 전환 (더미 데이터)</p>
                {members.slice(0, 12).map((m) => (
                  <button key={m.id} onClick={() => { setMemberId(m.id); setAcct(false); }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm hover:bg-ice flex justify-between ${member?.id === m.id ? "bg-mist" : ""}`}>
                    <span>{m.name} <span className="text-sub">· {m.tier}</span></span><span className="text-sub text-xs">{SKIN_KO[m.skinType]}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <Link href="/products/?c=cart" className="relative h-10 w-10 grid place-items-center rounded-full hover:bg-ice" aria-label="장바구니">
            <ShoppingBag size={19} />
            {count > 0 && <span className="absolute top-1 right-0.5 bg-cobalt text-white text-[10px] font-bold rounded-full min-w-4 h-4 grid place-items-center px-1">{count}</span>}
          </Link>
        </div>
      </div>
      {open && (
        <nav className="md:hidden border-t border-line">
          <ul className="px-4 py-2 flex flex-col text-[15px] font-medium">
            {NAV.map((n) => <li key={n.label}><Link href={n.href} onClick={() => setOpen(false)} className="flex items-center gap-1.5 py-3">{n.ai && <Sparkle className="w-2.5 h-2.5 text-cobalt" />}{n.label}</Link></li>)}
          </ul>
        </nav>
      )}
    </header>
  );
}
