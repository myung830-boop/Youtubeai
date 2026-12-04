# SP01 타이포그래피 업그레이드 — 레퍼런스와 적용 (2026-12-04)

사장님 요청: "모션그래픽으로 등장하는 글자들을 타이포그래피 효과를 어울리는 레퍼런스를 찾아서 업그레이드"

## 참고한 레퍼런스
| 레퍼런스 | 가져온 것 |
|---|---|
| Under Armour Slingflex RISE 캠페인 (Behance) — https://www.behance.net/gallery/78028631/Under-Armour-Slingflex-Rise-Campaign | 길쭉한 콘덴스드 서체 + 위로 솟는 움직임 |
| 비트 맞춤 키네틱 타입 사례 (Contra, Alexander Atanasov) — https://contra.com/p/rN36NA2g-kinetic-typography-timed-to-the-beat | 마스크 상승(보이지 않는 선 뒤에서 줄이 솟아오름), 큰 말=콘덴스드 / 조용한 말=가벼운 서체 |
| FEVR "Running Is Life" 키네틱 타이포 영상 — https://wearefevr.com/running-is-life-kinetic-typography | 같은 단어를 외곽선으로 반복해 겹치는 잔상(에코) |
| 마스크 키네틱 타입 가이드 (open-design.ai) — https://open-design.ai/prompts/masked-kinetic-type-reel-video-prompt/prompt.txt | 시차(스태거)는 앞 글자가 읽히는 상태에서 다음 글자가 들어오게, 최종 상태를 먼저 정함 |
| 한글 키네틱 타이포그래피 연구 (한국디자인문화학회지, koreascience) — https://koreascience.or.kr/article/JAKO202433934840694.pdf | 크기·변형·속도를 한꺼번에 섞고 빠르면 가독성이 떨어짐 → 한 덩어리에 효과 2개까지, 속도는 보통 |
| Creative Bloq 키네틱 타이포 예시 모음 — https://www.creativebloq.com/typography/examples-kinetic-typography-11121304 | 전반 참고 |

## 적용 (src/episodes/shoecream-sp01/Type.tsx)
| 효과 | 부품 | 쓰인 곳 |
|---|---|---|
| 마스크 상승 (글자 하나씩, 살짝 기울어진 채 솟아오름) | `Rise` | 모든 제목(Head)·부제·자막 칩·질문 카드·라벨·알약(Pill) 글자, 레이싱화=대회용, 드롭, ③ 최소 건조, 최소 물/세제/건조 |
| 콘덴스드 숫자·영문 (Anton, SIL OFL) | `DISPLAY` | 브랜드 카드 NIKE/ASICS…, 무게(208g…), 97g, ≤ 40mm, 100/약 96, ENERGYRODS→ENERGYRIM, SKY/EDGE, EVA/TPU/PEBA, Q1~Q4, 1·2·3 |
| 숫자 카운트업 + 끝에서 톡 | `Count` | 무게 카드·막대, 97g, ≤ 40mm, 에너지 100 / 약 96 |
| 외곽선 에코 | `Echo` | 97g, 드롭, 최소세탁 |
| 트래킹 인 (넓은 자간 → 좁혀지며 선명) | `Track` | QUESTION n, METASPEED, Q1~Q4 |
| 형광펜 밑줄 | `Marker` | ≤ 40mm |
| 막대가 자라며 열림 | `useGrow` | 제목 왼쪽 색 막대, 자막 칩 막대 |
| 알약 와이프 | `Pill` | 왼쪽→오른쪽으로 칠해지며 글자 상승 |

굵기 대비: 제목 900(ExtraBold), 부제 700(Bold).

## 2차 (2026-12-04 · 파트별 레퍼런스, 사장님: "추천대로")
| 파트 | 레퍼런스 | 적용 |
|---|---|---|
| 제목 전체 | 나이키 러닝 아이덴티티 (PORTO ROCHA, 2025 D&AD 옐로 펜슬) https://www.portorocha.com/nikerun · Olympikus 이탤릭+트랙 줄무늬 https://www.portorocha.com/olympikus | 제목 기울임(-6°), Anton 숫자·영문 기울임(-9°), 제목 아래 트랙 레인 3줄(`Lanes`) |
| 역사 (컷 39~47) | Vox식 다큐 콜라주·신문 질감 https://www.kapwing.com/resources/how-to-make-informational-videos-like-vox/ · 신문 효과 https://morphic.com/resources/vfx/newspaper-effect · 오린 사진 처리 https://creativecow.net/forums/thread/simulate-magazine-andor-newspaper-paper/ | 찢은 종이 조각 + 명조 활자(Noto Serif KR 900, SIL OFL) + 인쇄 어긋남(빨강·파랑) + 10fps 끊기는 등장(`Press`, `Slip`), 사진에 망점(`Halftone`) |
| 기록·과학 (컷 56, 61, 66) | 나이키 Breaking4 (Pentagram) https://www.pentagram.com/work/nike-breaking4 — 거리·시간·속도가 도형을 따라 올라감 | 컷 61: 트랙 한 바퀴(42.195km) 돌며 0:00:00→2:00:00 / 컷 66: 결승선 '2:00:00 벽'을 1:59:30에 통과 / 컷 56: 원형 게이지 100 vs 약 96, 빠진 4% 강조 (`TrackGauge`, `RingGauge`) |
| 경기 시계 | 같은 기준 | 시계 숫자를 Anton+기울임으로 |
