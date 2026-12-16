export default function Footer() {
  return (
    <footer className="mt-24 bg-cream border-t border-line">
      <div className="mx-auto max-w-[1240px] px-4 md:px-6 py-12 grid gap-8 md:grid-cols-4 text-sm text-sub">
        <div><p className="text-2xl font-black text-ink tracking-[-0.04em]">gyeol<span className="text-rose">.</span></p><p className="mt-1 text-xs">gyeol [gyul] · Korean for skin texture</p><p className="mt-3 leading-relaxed">K-beauty, matched to your skin.<br />Shipped from Seoul to the US.</p></div>
        {[["Shop", ["Best sellers", "Skincare", "Makeup", "Sale"]], ["AI Beauty Lab", ["Skin Test", "Color Match", "Beauty Chat"]], ["Help", ["Shipping", "Returns", "Order status", "Contact"]]].map(([h, l]) => (
          <div key={h as string}><p className="font-bold text-ink mb-3">{h}</p><ul className="space-y-2">{(l as string[]).map((x) => <li key={x}>{x}</li>)}</ul></div>
        ))}
      </div>
      <p className="text-center text-xs text-sub pb-8">Team project demo · all products, members and orders are dummy data</p>
    </footer>
  );
}
