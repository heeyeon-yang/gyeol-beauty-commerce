"use client";
import Link from "next/link";
import { Star, Truck, RotateCcw, Sparkles, Check } from "lucide-react";
import ProductArt from "@/components/ProductArt";
import ProductCard from "@/components/ProductCard";
import { useStore } from "@/components/Store";
import { products, getProduct, salePrice, usd } from "@/lib/data";

const REVIEWS = [
  ["Finally something that doesn't sting.", "Used it for 3 weeks, my redness is way calmer and it layers well under sunscreen."],
  ["Holy grail", "Light texture, absorbs fast, no pilling. Already on my second bottle."],
  ["Good but small", "Love the formula, wish the size was bigger for the price."],
];

export default function Detail({ id }: { id: string }) {
  const p = getProduct(id)!;
  const { add, ask, member } = useStore();
  const shades = p.line ? products.filter((x) => x.line === p.line) : [];
  const fits = member ? p.skinTypes.includes(member.skinType) : false;
  const related = products.filter((x) => x.category === p.category && x.id !== p.id && x.line !== p.line).slice(0, 4);
  return (
    <div className="mx-auto max-w-[1240px] px-4 md:px-6 pt-8">
      <p className="text-sm text-sub"><Link href="/">Home</Link> / <Link href={`/products/?c=${p.category}`} className="capitalize">{p.category}</Link></p>
      <div className="mt-4 grid md:grid-cols-2 gap-10">
        <div className="rounded-3xl overflow-hidden"><ProductArt p={p} className="w-full aspect-square" /></div>
        <div>
          <p className="font-bold">{p.brand}</p>
          <h1 className="mt-1 text-[30px] md:text-[36px] font-extrabold leading-tight tracking-tight">{p.name}</h1>
          <p className="mt-2 flex items-center gap-1 text-sm"><Star size={15} className="fill-ink" /><b>{p.rating}</b><span className="text-sub">· {p.reviews.toLocaleString()} reviews · {p.size}</span></p>
          <p className="mt-5 flex items-baseline gap-2">
            {p.salePercent > 0 && <span className="text-rose text-2xl font-extrabold">{p.salePercent}%</span>}
            <span className="text-3xl font-extrabold">{usd(salePrice(p))}</span>
            {p.salePercent > 0 && <span className="text-sub line-through">{usd(p.price)}</span>}
          </p>
          {member && p.group === "skincare" && (
            <p className={`mt-5 rounded-2xl px-4 py-3 text-sm flex items-center gap-2 ${fits ? "bg-sage" : "bg-cream"}`}>
              <Sparkles size={16} className="text-rose" />{fits ? <>Good match for your <b>{member.skinType}</b> skin</> : <>Not made for {member.skinType} skin. Try the Skin Test for better picks.</>}
            </p>
          )}
          {member && p.tone && (
            <p className={`mt-5 rounded-2xl px-4 py-3 text-sm flex items-center gap-2 ${p.tone === member.tone || p.tone === "neutral" ? "bg-sage" : "bg-cream"}`}>
              <Sparkles size={16} className="text-rose" />{p.tone === member.tone || p.tone === "neutral" ? <>Flatters your <b>{member.tone}</b> undertone</> : <>Made for {p.tone} undertones, you&apos;re {member.tone}</>}
            </p>
          )}
          {shades.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-semibold">Shade: {p.shade}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {shades.map((s) => (
                  <Link key={s.id} href={`/products/${s.id}/`} title={s.shade} style={{ background: s.hex }}
                    className={`h-10 w-10 rounded-full ring-offset-2 ${s.id === p.id ? "ring-2 ring-ink" : "hover:ring-2 hover:ring-line"}`} />
                ))}
              </div>
            </div>
          )}
          {p.group === "skincare" && (
            <div className="mt-6 flex flex-wrap gap-2">{[...p.skinTypes, ...p.concerns].map((t) => <span key={t} className="text-xs capitalize bg-cream rounded-full px-3 py-1.5">{t}</span>)}</div>
          )}
          <div className="mt-8 flex gap-3">
            <button disabled={!p.stock} onClick={() => add(p.id)} className="flex-1 h-14 rounded-full bg-ink text-white font-bold hover:bg-rose disabled:bg-line disabled:text-sub">{p.stock ? "Add to bag" : "Sold out"}</button>
            <button onClick={() => ask(`Is ${p.name} good for my skin? Compare it with similar products`)} className="h-14 px-5 rounded-full border border-line font-semibold hover:border-ink">Ask AI</button>
          </div>
          <ul className="mt-8 space-y-3 text-sm text-sub">
            <li className="flex gap-2"><Truck size={18} />Free US shipping over $50 · arrives in 4–7 days</li>
            <li className="flex gap-2"><RotateCcw size={18} />30-day returns on unopened items</li>
            <li className="flex gap-2"><Check size={18} />{p.stock ? `${p.stock} in stock` : "Restocking soon"}</li>
          </ul>
        </div>
      </div>
      <section className="mt-16">
        <h2 className="text-2xl font-extrabold">Reviews</h2>
        <div className="mt-4 grid md:grid-cols-3 gap-4">
          {REVIEWS.map(([t, b], i) => (
            <div key={i} className="rounded-2xl border border-line p-5"><p className="flex gap-0.5">{[...Array(5 - (i === 2 ? 1 : 0))].map((_, k) => <Star key={k} size={14} className="fill-ink" />)}</p><p className="mt-2 font-bold">{t}</p><p className="mt-1 text-sm text-sub">{b}</p></div>
          ))}
        </div>
        <p className="mt-2 text-xs text-sub">Sample reviews for the demo</p>
      </section>
      {related.length > 0 && (
        <section className="mt-16"><h2 className="text-2xl font-extrabold">You may also like</h2>
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">{related.map((x) => <ProductCard key={x.id} p={x} />)}</div></section>
      )}
    </div>
  );
}
