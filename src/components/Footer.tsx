import { Orbit } from "./Decor";

export default function Footer() {
  return (
    <footer className="mt-28 bg-night text-white/70 relative overflow-hidden">
      <Orbit className="absolute -right-40 -top-10 w-[900px] text-white/20 pointer-events-none" />
      <div className="relative mx-auto max-w-[1280px] px-4 md:px-8 pt-16 pb-10">
        <p className="font-display italic text-white text-[72px] md:text-[120px] leading-none tracking-tight">gyeol</p>
        <p className="mt-3 text-sm">피부의 결을 읽고, 맞는 것만 고르는 뷰티 셀렉트숍</p>
        <div className="mt-14 grid gap-8 sm:grid-cols-3 text-sm">
          {[["쇼핑", ["랭킹", "스킨케어", "메이크업", "특가"]], ["AI 뷰티 랩", ["피부 진단", "퍼스널 컬러", "뷰티 상담"]], ["고객센터", ["배송 안내", "반품·교환", "주문 조회", "1:1 문의"]]].map(([h, l]) => (
            <div key={h as string}><p className="label text-white/40 mb-3">{h}</p><ul className="space-y-2">{(l as string[]).map((x) => <li key={x}>{x}</li>)}</ul></div>
          ))}
        </div>
        <p className="mt-14 text-xs text-white/40 flex flex-wrap gap-x-6 gap-y-1"><span>37.5665° N · 126.9780° E</span><span>KT Cloud 팀 프로젝트 데모</span><span>상품·회원·주문은 모두 더미 데이터예요</span></p>
      </div>
    </footer>
  );
}
