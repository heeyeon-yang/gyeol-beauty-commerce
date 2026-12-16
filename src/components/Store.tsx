"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { members, type Member, type Season, type Tone } from "@/lib/data";

type Profile = { skinType?: string; tone?: Tone; season?: Season };
type Ctx = {
  member: Member | null; setMemberId: (id: string | null) => void;
  cart: Record<string, number>; add: (id: string) => void;
  chatOpen: boolean; setChatOpen: (v: boolean) => void; chatSeed: string | null; ask: (q: string) => void; clearSeed: () => void;
  profile: Profile; setProfile: (p: Profile) => void;
};
const C = createContext<Ctx>(null as unknown as Ctx);
export const useStore = () => useContext(C);

const load = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export default function Store({ children }: { children: React.ReactNode }) {
  const [memberId, setMemberIdS] = useState<string | null>(null);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [chatOpen, setChatOpen] = useState(false);
  const [chatSeed, setSeed] = useState<string | null>(null);
  const [profile, setProfileS] = useState<Profile>({});
  useEffect(() => { setMemberIdS(load("member", "M001")); setCart(load("cart", {})); setProfileS(load("profile", {})); }, []);
  const member0 = members.find((m) => m.id === memberId) ?? null;
  const member = member0 && profile.tone ? { ...member0, tone: profile.tone } : member0;
  return (
    <C.Provider value={{
      member,
      setMemberId: (id) => { setMemberIdS(id); save("member", id); },
      cart, add: (id) => setCart((c) => { const n = { ...c, [id]: (c[id] ?? 0) + 1 }; save("cart", n); return n; }),
      chatOpen, setChatOpen, chatSeed, ask: (q) => { setSeed(q); setChatOpen(true); }, clearSeed: () => setSeed(null),
      profile, setProfile: (p) => { const n = { ...profile, ...p }; setProfileS(n); save("profile", n); },
    }}>{children}</C.Provider>
  );
}
