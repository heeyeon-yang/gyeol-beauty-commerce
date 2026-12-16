export default function Footer() {
  return (
    <footer className="mt-32 border-t border-line bg-ice">
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 pt-16 pb-10">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr] text-[14px] text-ink/70">
          <div>
            <p className="font-display italic text-ink text-[48px] leading-none">gyeol</p>
            <p className="mt-4 leading-[1.7]">피부의 결을 읽고,<br />맞는 것만 고르는 뷰티 셀렉트숍</p>
          </div>
          {[["쇼핑", ["랭킹", "스킨케어", "메이크업", "특가"]], ["AI 뷰티", ["피부 진단", "퍼스널 컬러", "AI 상담"]], ["고객센터", ["배송 안내", "반품·교환", "주문 조회", "1:1 문의"]]].map(([h, l]) => (
            <div key={h as string}><p className="text-ink font-semibold mb-4">{h}</p><ul className="space-y-2.5">{(l as string[]).map((x) => <li key={x}>{x}</li>)}</ul></div>
          ))}
        </div>
        <p className="mt-16 pt-6 border-t border-line text-[12px] text-sub flex flex-wrap gap-x-6 gap-y-1"><span>© 2026 gyeol</span><span>KT Cloud 팀 프로젝트 데모</span><span>상품·회원·주문은 모두 더미 데이터예요</span></p>
      </div>
    </footer>
  );
}
