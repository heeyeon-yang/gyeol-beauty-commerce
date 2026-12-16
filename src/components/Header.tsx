"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ShoppingBag, User, Sparkles, Menu, X } from "lucide-react";
import { useStore } from "./Store";
import { members } from "@/lib/data";

const NAV = [
  { href: "/products/?c=best", label: "Best" },
  { href: "/products/?g=skincare", label: "Skincare" },
  { href: "/products/?g=makeup", label: "Makeup" },
  { href: "/products/?c=sale", label: "Sale" },
  { href: "/skin-test/", label: "Skin Test", ai: true },
  { href: "/color-match/", label: "Color Match", ai: true },
];

export default function Header() {
  const { member, setMemberId, cart } = useStore();
  const [open, setOpen] = useState(false);
  const [acct, setAcct] = useState(false);
  const router = useRouter();
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-line">
      <div className="bg-ink text-white text-[13px] text-center py-2 px-4">Free US shipping on orders over $50 · New members get 15% off</div>
      <div className="mx-auto max-w-[1240px] px-4 md:px-6 h-16 flex items-center gap-4">
        <button className="md:hidden p-2 -ml-2" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X size={22} /> : <Menu size={22} />}</button>
        <Link href="/" className="text-[26px] font-black tracking-[-0.04em]">gyeol<span className="text-rose">.</span></Link>
        <form onSubmit={(e) => { e.preventDefault(); const q = new FormData(e.currentTarget).get("q"); router.push(`/products/?q=${encodeURIComponent(String(q ?? ""))}`); }} className="hidden md:flex flex-1 max-w-md mx-6 items-center rounded-full bg-cream px-4 h-11">
          <Search size={18} className="text-sub" />
          <input name="q" placeholder="Search serum, lip tint, sunscreen…" className="flex-1 bg-transparent outline-none px-3 text-[15px]" />
        </form>
        <div className="ml-auto flex items-center gap-1">
          <div className="relative">
            <button onClick={() => setAcct(!acct)} className="flex items-center gap-2 h-10 px-3 rounded-full hover:bg-cream text-sm">
              <User size={20} /><span className="hidden sm:inline">{member ? member.name.split(" ")[0] : "Sign in"}</span>
            </button>
            {acct && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-line bg-white shadow-xl p-2 max-h-96 overflow-auto">
                <p className="text-xs text-sub px-3 py-2">Demo: switch member (dummy data)</p>
                {members.slice(0, 12).map((m) => (
                  <button key={m.id} onClick={() => { setMemberId(m.id); setAcct(false); }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm hover:bg-cream flex justify-between ${member?.id === m.id ? "bg-blush" : ""}`}>
                    <span>{m.name} <span className="text-sub">· {m.tier}</span></span><span className="text-sub text-xs">{m.skinType}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <Link href="/products/?c=cart" className="relative h-10 w-10 grid place-items-center rounded-full hover:bg-cream" aria-label="Bag">
            <ShoppingBag size={20} />
            {count > 0 && <span className="absolute top-1 right-0.5 bg-rose text-white text-[10px] font-bold rounded-full min-w-4 h-4 grid place-items-center px-1">{count}</span>}
          </Link>
        </div>
      </div>
      <nav className={`${open ? "block" : "hidden"} md:block border-t border-line md:border-0`}>
        <ul className="mx-auto max-w-[1240px] px-4 md:px-6 flex flex-col md:flex-row md:h-12 md:items-center gap-1 md:gap-7 py-2 md:py-0 text-[15px] font-semibold">
          {NAV.map((n) => (
            <li key={n.label}><Link href={n.href} onClick={() => setOpen(false)} className="flex items-center gap-1 py-2 hover:text-rose">
              {n.ai && <Sparkles size={14} className="text-rose" />}{n.label}</Link></li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
