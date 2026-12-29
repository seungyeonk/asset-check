"""샘플 Excel과 기대 결과 생성. 전부 가상 데이터. 실행: python scripts/make_fixtures.py (openpyxl 필요)"""
import json, pathlib
from openpyxl import Workbook

OUT = pathlib.Path(__file__).resolve().parent.parent / "fixtures"
PUB = OUT.parent / "public"
BASE = "2026-12-29"
names = "김하늘 이도윤 박서연 최민준 정지우 강예린 조현우 윤수아 장태윤 임나연 한지호 오유진 서준영 신가은 권도현 황채원 안시우 송다인 류건우 홍서윤".split()
depts = ["경영지원", "영업", "개발", "재무", "인사"]
leave = {"E018": "2026-11-30", "E019": "2026-12-15", "E020": "2027-01-31"}  # E020은 퇴사 예정
emps = [[f"E{i:03d}", n, depts[i % 5], leave.get(f"E{i:03d}", "")] for i, n in enumerate(names, 1)]

def a(no, holder, loc="본사 3층", status="사용중", cat="노트북", model="NB-14"):
    return [no, cat, model, holder, loc, status]
def s(no, holder, loc="본사 3층", at="2026-12-28"):
    return [no, holder, loc, at]

assets = [a(f"NB-{i:04d}", f"E{i:03d}") for i in range(1, 13)]
survey = [s(f"NB-{i:04d}", f"E{i:03d}") for i in range(1, 13)]
# 1 보유자 불일치
survey[1] = s("NB-0002", "E003")
# 2 위치 불일치
survey[3] = s("NB-0004", "E004", "본사 5층")
# 3 장부에만 있음
del survey[5]  # NB-0006
# 4 실사에만 있음(미등록)
survey.append(s("MN-0100", "E007"))
# 5 퇴사자 미반납 + 실사에서도 보유 확인
assets.append(a("NB-0018", "E018")); survey.append(s("NB-0018", "E018"))
# 6 퇴사자 미반납, 실사에서는 재직자가 사용
assets.append(a("NB-0019", "E019")); survey.append(s("NB-0019", "E013"))
# 7 퇴사 예정자는 대상 아님
assets.append(a("NB-0020", "E020")); survey.append(s("NB-0020", "E020"))
# 8 폐기 자산이 발견됨
assets.append(a("NB-0900", "", "창고", "폐기")); survey.append(s("NB-0900", "E014"))
# 9 직원명부에 없는 사번
assets.append(a("NB-0021", "E099")); survey.append(s("NB-0021", "E099"))
# 10 실사 중복 자산번호
assets.append(a("NB-0022", "E015")); survey += [s("NB-0022", "E015"), s("NB-0022", "E016")]
# 11 0012와 12는 다른 번호
assets.append(a("0012", "E016", cat="모니터", model="MN-27")); survey.append(s("12", "E016"))
# 12 폐기 자산이 실사에 없으면 정상
assets.append(a("NB-0901", "", "창고", "폐기"))

expected = [
    ("HOLDER_MISMATCH", "NB-0002"), ("LOCATION_MISMATCH", "NB-0004"), ("NOT_FOUND", "NB-0006"),
    ("UNREGISTERED", "MN-0100"), ("LEAVER_UNRETURNED", "NB-0018"), ("LEAVER_HOLDING", "NB-0018"),
    ("LEAVER_UNRETURNED", "NB-0019"), ("HOLDER_MISMATCH", "NB-0019"), ("DISPOSED_FOUND", "NB-0900"),
    ("UNKNOWN_HOLDER", "NB-0021"), ("DUPLICATE_ASSET", "NB-0022"), ("NOT_FOUND", "0012"),
    ("UNREGISTERED", "12"),
]

def book(path, employees, assets, survey):
    wb = Workbook(); wb.remove(wb.active)
    for title, head, rows in (
        ("직원", ["사번", "이름", "부서", "퇴사일"], employees),
        ("자산장부", ["자산번호", "분류", "모델", "보유자사번", "위치", "상태"], assets),
        ("실사결과", ["자산번호", "보유자사번", "위치", "실사일"], survey)):
        ws = wb.create_sheet(title); ws.append(head)
        for r in rows:
            ws.append([v if v != "" else None for v in r])
            for c in ws[ws.max_row]: c.number_format = "@"
        for col in "ABCDEF": ws.column_dimensions[col].width = 14
    wb.save(path)

def reference(employees, assets, survey):
    left = {e[0] for e in employees if e[3] and e[3] <= BASE}
    known = {e[0] for e in employees}
    seen, dup = set(), set()
    for r in survey:
        (dup if r[0] in seen else seen).add(r[0])
    reg = {r[0]: r for r in assets}; sv = {r[0]: r for r in survey}
    out = [("DUPLICATE_ASSET", n) for n in dup]
    for n in set(reg) | set(sv):
        if n in dup: continue
        r, v = reg.get(n), sv.get(n)
        holders = [h for h in (r and r[3], v and v[1]) if h]
        if r and v and r[5] == "폐기": out.append(("DISPOSED_FOUND", n)); continue
        if not r: out.append(("UNREGISTERED", n))
        if r and not v and r[5] != "폐기": out.append(("NOT_FOUND", n))
        if r and v and r[3] != v[1]: out.append(("HOLDER_MISMATCH", n))
        if r and v and r[4] != v[2]: out.append(("LOCATION_MISMATCH", n))
        if any(h not in known for h in holders): out.append(("UNKNOWN_HOLDER", n))
        if r and r[5] == "사용중" and r[3] in left: out.append(("LEAVER_UNRETURNED", n))
        if v and v[1] in left: out.append(("LEAVER_HOLDING", n))
    return out

got = reference(emps, assets, survey)
assert sorted(got) == sorted(expected), (set(got) - set(expected), set(expected) - set(got))
OUT.mkdir(exist_ok=True); PUB.mkdir(exist_ok=True)
book(PUB / "sample.xlsx", emps, assets, survey)
bad_assets = [a("NB-0001", "E001"), a("", "E002"), a("NB-0003", "E003", status="수리중"), a("NB-0004", "E004")]
bad_survey = [s("NB-0001", "E001"), s("NB-0004", "E004", at="2026/99/99"), s("NB-0003", "E003")]
book(OUT / "invalid-rows.xlsx", emps[:4] + [emps[0]], bad_assets, bad_survey)
(OUT / "expected.json").write_text(json.dumps({
    "baseDate": BASE,
    "sample": {"findings": [{"code": c, "assetNo": n} for c, n in expected], "rowErrors": ["DUPLICATE_ASSET"]},
    "invalidRows": {"rowErrorCodes": ["MISSING_VALUE", "INVALID_CODE", "INVALID_DATE", "DUPLICATE_EMPLOYEE"],
                    "blockedAssetNos": ["NB-0003", "NB-0004"], "findings": []},
}, ensure_ascii=False, indent=2), encoding="utf-8")
print("findings", len(expected))
