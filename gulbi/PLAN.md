# 굴비 — 고기 도둑 30초 (Higgsfield MAGI-2)

- 모델: `magi_2` · 16:9 · 1080p · 10초 × 3컷 · seed 830 · 음향 생성 ON (대사·음악 없음)
- 참고 이미지(image_references) 5장: 정면(IMG_5318), 흘겨보기(IMG_5322), 옆모습(IMG_5317), 등 무늬(IMG_5319), 엉덩이·꼬리(IMG_5320)
- 비용: 75크레딧 (초당 2.5)
- 결과 영상(mp4)은 git 제외 → `gulbi/gulbi_30s.mp4` 로컬 / 힉스필드 기록에 보관

| 컷 | 시간 | 내용 | Higgsfield job |
|---|---|---|---|
| 1 | 0–10초 | 삼겹살 식탁, 주인 퇴장, 식탁 모서리 위로 코 빼꼼 → 눈 줌인 | dd8cd040-8150-471c-a601-0a1e6a8c76a7 |
| 2 | 10–20초 | 의자에 앞발 → 삼겹살 낚아채기 → 식탁 밑 얼음 | aaca5ab8-e60b-4344-9569-7a6df6690db9 |
| 3 | 20–30초 | 리본 쿠션에서 자는 척 → 빈 접시 → 실눈 흘겨보기 | 9122eddd-2619-4444-9944-6d68fa099583 |

알려진 문제: 컷1 둥근 불판 ↔ 컷2 나무 도마 (그릇 연속성)

## 편집 자막
주인 잠깐 자리 비움 → 굴비 레이더 작동 → 범행 시각 21:03 → (빛의 속도로 복귀) → 굴비: 저 아까부터 자고 있었는데요?
마지막에 주인 실제 목소리 "굴비야… 고기 어디 갔어?" + 살금살금 피치카토 BGM

## 공통 굴비 묘사 (각 컷 프롬프트 앞에 붙임)
```
Gulbi, the exact same small adult tricolor beagle from the reference images: tan-brown head, long soft floppy brown ears, a narrow white blaze down the center of the forehead, white muzzle with faint brown freckles and a few gray hairs, dark brown eyes with dark eyeliner-like rims and a droopy sleepy look, black nose, black saddle patch on the back blending into brown on shoulders and hips, white chest, white legs with small brown freckle spots, white-tipped tail. Photorealistic, natural fur, not cartoon. Cozy Korean apartment at night, warm pendant light, cinematic 16:9 home-video look.
```

## 컷 1
```
A wooden dining table with sizzling grilled pork belly (samgyeopsal) slices on a plate, lettuce wraps, steam rising. A phone rings; the owner puts down chopsticks and walks out of frame, only legs visible, face never shown. Cut to a low angle from the floor: Gulbi's nose slowly rises over the table edge, sniffing. Ears perk up, eyes lock onto the meat. Slow push-in on Gulbi's eyes. Sound: sizzling, phone ringing, footsteps fading, soft sniffing. No speech, no music.
```

## 컷 2
```
Same wooden dining table with grilled pork belly, nobody at the table. Gulbi quietly places front paws on the chair, stretches the neck and snatches one slice of pork belly in slow motion. Gulbi hops down and quickly gobbles it under the table, licks lips, then suddenly freezes as footsteps approach, ears lifting, eyes wide. Comedic, sneaky mood. Sound: soft paws, quick chewing, a tiny gulp, approaching footsteps. No speech, no music.
```

## 컷 3
```
Gulbi dashes to the living room sofa and flops down, resting the chin on a beige textured cushion with black piping and a small black bow, pretending to sleep with eyes half closed. The owner's hand enters frame and points at the empty plate. Extreme close-up: Gulbi opens one eye, gives a slow suspicious side-eye toward the camera, then slowly turns the head away innocently. A tiny glistening bit of grease shines on the lip. Comedic deadpan ending. Sound: quick paw scramble, cushion thump, a fake sleepy sigh. No speech, no music.
```

---

# 2편 「조리대 작전」 (0:30–2:30, MAGI-2 7묶음)

- 참고 이미지: 굴비 사진 5장 + 1편 캡처(소파 05cf5d98, 식탁 4994027e, 식탁 밑 a34cccc4, 불판·주인 266ffd55) + 세트 사진(gpt_image_2_6: 주방 b1cdf398, 복도 5e3f3635, 냉장고 6acf793f)
- 주인: 가슴 아래만(회색 맨투맨, 어두운 바지) — 전 묶음 3fps 확인, 얼굴 노출 없음
- 1편 컷3의 3.85–5.45초(빈 접시 가리키는 손) 삭제 → "아무것도 모르는 주인"과 맞춤
- 끝에 "TO BE CONTINUED..." 3초 카드, 음량 2-pass loudnorm (-14.9 LUFS)
- 결과: `gulbi/gulbi_ep1-2_final.mp4` (2:32, git 제외)

| 묶음 | 길이 | 내용 | job |
|---|---|---|---|
| A | 15s | 순진한 표정 → 눈동자만 굴리기 → 소파에서 내려옴 | e57a64ce-29ac-493e-875f-b890c8a71016 |
| B | 17s | 식탁 염탐 → 앞발 올리기 → 식탁 밑 숨기 | 4f20a33a-c9c2-4efe-8bef-aeb1c6df2426 |
| C | 12s | 주인이 음식을 조리대로 → 벽 뒤에서 지켜보기 | 1b3786c9-0453-45c3-9904-4fb3e135d77d |
| D | 23s | 점프 실패 → 의자 발견 → 의자 밀기 → 올라서기 | e30cdd70-7cf3-472c-aa3c-c29dcc7d0dea |
| E | 23s | 얼음 → 빵 떨어뜨림 → 애처로운 눈빛 → 간식 받기 | 0c248e51-4fc5-48fc-a27a-21535546221d |
| F | 14s | 간식 꿀꺽 → 숨긴 빵 먹기 → 승리의 입맛 | 9a74ad1a-bf80-4a77-94d3-f566bcc6b442 |
| G | 16s | 냉장고 앞 뒷모습 → 황금빛 상상 → 눈 클로즈업, 암전 | b94e0b97-96b1-44cd-8e0a-05233019a0cd |

알려진 문제: G 상상 장면 냉장고 안에 포도가 보임(강아지에게 독성 — 필요하면 G만 재생성)

---

# 편집 v2 (전환·음악 정리)

- **굴비는 여자아이** → 프롬프트에 "female beagle, she/her"
- **크기 규칙**: 굴비는 무릎 높이. 식탁 위는 네 발로 서면 안 보이고, 뒷다리로 서서 앞발을 모서리에 짚어야 눈·코만 보임
  - 묶음 B 재생성: 75970e84-462d-48cb-89d6-f5980d02a3ed (채택, seed 830) / 2577084c-66a3-426d-b0d5-977382b21fb7 (예비, seed 4210)
  - 굴비 머리가 식탁 위로 떠 있는 기존 캡처(4994027e)는 참고 이미지에서 제외
- 편집: `gulbi/edit.py`
  - 구간별 효과음 음량 맞춤 (-27 LUFS, +6dB 상한 / 냉장고 G는 -36)
  - 장소·시간 바뀌는 곳 디졸브 0.4~0.8초, 동작 이어지는 곳은 바로 컷 + 소리 크로스페이드
  - 배경음악(ElevenLabs Music v2.5): 살금살금 곡 132초 fa33ead9-ad7d-49b1-a402-cb50d5f39e5a → 냉장고 웅장한 곡 21초 cc17c17d-6684-4e38-a5a8-777e976c41e7
  - 얼음 순간 3곳 음악 10%로, 효과음 나올 때 음악 자동으로 줄임(사이드체인)
  - 최종 -14.5 LUFS, 2:29
