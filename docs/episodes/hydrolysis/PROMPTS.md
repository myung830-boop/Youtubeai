# Higgsfield 프롬프트 — 운동화 가수분해

모든 프롬프트는 복사해서 그대로 붙여넣으면 됩니다. 영상은 **16:9, 1080p, 소리 끔**.
Seedance 2.5는 `draft`(480p)로 먼저 확인 → 좋은 것만 확정. **먼저 R1~R4 → S01·S05·S13bg 3개만 시험** 후 나머지 진행.
결과 파일은 Drive `신발 가수분해 영상 이미지/clips/`에 프롬프트 번호 그대로(`S01.mp4`, `R1.png`) 올려주세요.

## 1. 기준 신발 이미지 (가장 먼저)

### R1 — 기준 신발 — 정면 ¾
_GPT Image 2.6 · 참고: 키 이미지 · 16:9 2k high_
```
Use the reference image only for mood, lighting and color palette. Product hero shot of a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere, three-quarter front view, standing on a dark matte concrete floor. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks.
```

### R2 — 기준 신발 — 옆면
_GPT Image 2.6 · 참고: R1 · 16:9 2k high_
```
Exact same sneaker as the reference. Clean side profile view of a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere, on a dark matte floor. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks.
```

### R3 — 기준 신발 — 밑창 단면
_GPT Image 2.6 · 참고: R1, R2 · 16:9 2k high_
```
Exact same sneaker as the reference, cut cleanly in half lengthwise like a product cutaway, showing the inside: the cream-white porous polyurethane foam midsole with tiny visible air cells, red rubber outsole layer below. Side view, isolated on a dark charcoal background. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks.
```

### R4 — 기준 신발 — 10년 뒤
_GPT Image 2.6 · 참고: R1, 키 이미지 · 16:9 2k high_
```
Exact same sneaker as the reference, now the same sneaker aged ten years: midsole yellowed to a dull cream, fine hairline cracks across the midsole, leather slightly faded, still unworn; the midsole has started to crumble at the edge with a few chalky fragments and fine powder on the dark concrete floor. Low angle close-up. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks.
```

## 2. 장면

그래픽(Remotion)만 쓰는 장면(S09 라벨·S14·S16·S23·S24·S37·S40·S41·S46)은 프롬프트가 없습니다. S09는 R3, S16은 R4 이미지를 씁니다.

### S01 — 쇼룸 스포트라이트 (훅)
_Cinema Studio Video 3.0 · 첫 프레임 이미지 먼저 생성(R1 참고) · 6초 · drama_
```
A dark luxury sneaker showroom. a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere sits alone on a glass display pedestal under a single dramatic spotlight, dust particles floating in the light beam. Low angle, slow dolly-in toward the sneaker. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S02 — 상자에 넣기
_Seedance 2.5 · omni_reference · 참고 R1 · 5초_
```
Top-down view. Two hands gently place a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere into a plain matte black shoebox lined with tissue paper, then slowly close the lid. Plain box with no printing. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S03 — 10년 타임랩스
_Seedance 2.5 · 5초_
```
Time-lapse of a closed plain black shoebox on a wooden closet shelf. Sunlight beams sweep across it again and again as days pass, seasons change, a thin layer of dust slowly accumulates on the lid. Static wide shot. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks.
```

### S04 — 꺼내 신고 밖으로
_Seedance 2.5 · 참고 R4 · 5초_
```
Ankle-height tracking shot: a person wearing the same sneaker aged ten years: midsole yellowed to a dull cream, fine hairline cracks across the midsole, leather slightly faded, still unworn steps out of an apartment front door onto a sunny sidewalk. Only the feet and lower legs are visible. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S05 — ★ 밑창이 부서짐
_Cinema Studio Video 3.0 · 시작 = S04 마지막 프레임 / 끝 = 로고 없는 키 이미지(R4) · 슬로모션 · 6초_
```
Extreme close-up at ground level, super slow motion: a foot wearing the same sneaker aged ten years: midsole yellowed to a dull cream, fine hairline cracks across the midsole, leather slightly faded, still unworn presses down on the pavement and the midsole suddenly cracks and crumbles like a dry biscuit, chalky chunks and fine powder bursting outward onto dark wet asphalt. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S06 — 부스러기 옆에 멈춘 발
_Seedance 2.5 · 참고 R4 · 5초_
```
High angle looking down: a person stands still on a sidewalk, one the same sneaker aged ten years: midsole yellowed to a dull cream, fine hairline cracks across the midsole, leather slightly faded, still unworn with its broken midsole, scattered white crumbs around it. A slight, slow push-in. Melancholic mood. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S07 — 범인은 수분
_Seedance 2.5 · 참고 R3 · 5초_
```
Macro shot: microscopic water droplets drift through a beam of light in the air and slowly settle and bead up on the surface of a cream-white porous polyurethane foam. Cool blue tint. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S08a — 질문 카드 — 제습제 (이미지)
_GPT Image 2.6 · 16:9_
```
A small blank white silica gel desiccant packet with no printing lying inside a shoebox next to a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere. Close-up. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks.
```

### S08b — 질문 카드 — 진공 포장 (이미지)
_GPT Image 2.6 · 16:9_
```
a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere sealed inside a clear vacuum-compressed plastic bag, plastic tightly hugging its shape. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks.
```

### S08c — 질문 카드 — 자주 신기 (이미지)
_GPT Image 2.6 · 16:9_
```
Feet wearing a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere mid-stride on a city sidewalk, motion blur in the background. Ankle height. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks.
```

### S10 — 푹신한 쿠션
_Seedance 2.5 · 참고 R1 · 5초_
```
Super slow motion at floor level: a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere drops onto a dark floor, the foam midsole visibly compresses on impact and springs back to its shape. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S11 — 물방울 하나
_Seedance 2.5 · 참고 R3 · 5초_
```
Macro: a single water droplet falls onto cream-white porous polyurethane foam and slowly soaks into the tiny pores. The lighting gradually shifts from warm to cold blue. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S12 — 확대 다이브
_Seedance 2.5 · 시작 R3 · 5초_
```
Continuous macro zoom diving into the surface of cream-white polyurethane foam, through the open air cells and pores, deeper and deeper until everything becomes a dark blue abstract microscopic space. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S13bg — 사슬 배경 (추상)
_Seedance 2.5 · 5초 · 그래픽 뒤에 흐리게 깔 배경_
```
Abstract scientific visualization: many long glossy cream-colored bead chains tangled together, floating in a dark blue void, slowly rotating. Soft volumetric light. No text. Slow, smooth, controlled camera movement. No cuts.
```

### S15 — 균열이 번짐
_Seedance 2.5 · 시작 R1 밑창 클로즈업 / 끝 R4 · 5초_
```
Macro of a sneaker midsole surface: fine hairline cracks appear and spread across the cream-white foam like a web, the surface dulls and yellows. Slow pull-back. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S17 — 옷장 속 상자
_Seedance 2.5 · 5초_
```
Inside a dim closet, a stack of plain black shoeboxes. A thin sliver of light through the door gap shows slow floating dust and moisture particles drifting around the boxes. Slow push-in. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S18 — 여러 소재의 신발
_Seedance 2.5 · 5초_
```
Slow lateral tracking shot along a wooden shelf displaying different unbranded shoes: a running shoe with a foam sole, a canvas sneaker, a leather dress shoe, a shoe with a gum rubber sole. No logos. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S19 — 수집가의 방
_Seedance 2.5 · 5초_
```
Wide shot of a sneaker collector's room: an entire wall filled floor to ceiling with neatly stacked plain shoeboxes, a few unbranded sneakers displayed on lit shelves. Slow pan. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S20 — 걷는 발
_Seedance 2.5 · 참고 R1 · 5초_
```
Ankle-height tracking shot of feet wearing a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere walking briskly along a park path. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S21 — 땀에 젖은 신발
_Seedance 2.5 · 참고 R1 · 5초_
```
Over-the-shoulder view: after a workout, a hand holds a sweaty damp a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere, faint steam rising from inside it, about to put it into a plain shoebox. Gym bag nearby. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S22 — 환기 + 밑창 확인
_Seedance 2.5 · 참고 R1 · 5초_
```
First-person point of view: a pair of a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere resting by an open window with sheer curtains gently blowing; a thumb presses on the midsole to check its firmness. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S25 — 여름 트렁크
_Seedance 2.5 · 참고 R1 · 5초_
```
Low angle in a scorching summer parking lot, heat haze shimmering above the asphalt, a car trunk slowly opens to reveal a plain shoebox holding a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere inside. Harsh midday sun. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S26 — 장마 창문
_Seedance 2.5 · 5초_
```
Close-up of a window during heavy monsoon rain, water streaming down the glass, a plain shoebox on the windowsill inside, humid atmosphere. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S27 — 냉장고 속 신발
_Seedance 2.5 · 참고 R1 · 5초_
```
View from inside a refrigerator: the door opens and cold light spills onto a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere placed on a fridge shelf among food containers. Slightly humorous mood. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S28 — 결로
_Seedance 2.5 · 참고 R1 · 5초_
```
Macro time-lapse: tiny condensation droplets rapidly form and bead up on the cold leather and midsole of a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere just taken out of a refrigerator. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S29 — 올바른 보관
_Seedance 2.5 · 5초_
```
A calm, tidy indoor storage cabinet in a shaded room, sheer curtains blocking direct sunlight, neatly arranged plain shoeboxes, soft even light. Gentle slow push-in. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S30 — 상자 속 제습제
_Seedance 2.5 · 시작 S08a · 5초_
```
Macro: a small blank white silica gel desiccant packet with no printing inside a shoebox next to a sneaker, the camera slowly glides closer. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S31 — 스펀지 포화
_Seedance 2.5 · 5초_
```
Side view: a dry yellow kitchen sponge on a dark tray absorbs a slowly growing puddle of water, swells, becomes fully saturated, and water starts overflowing around it. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S32 — 제습제 교체
_Seedance 2.5 · 5초_
```
Top-down: a hand removes an old clumped desiccant packet from a shoebox and places a fresh blank one beside the sneaker. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S33 — 젖은 수건 밀봉
_Seedance 2.5 · 5초_
```
Close-up: hands put a damp folded towel into a clear zipper plastic bag and press it sealed. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S34 — 봉지 속 김서림
_Seedance 2.5 · 5초_
```
Macro time-lapse: the inside of a sealed clear plastic bag holding a damp towel slowly fogs up, water droplets forming on the plastic. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S35 — 압축 봉투 속 신발
_Seedance 2.5 · 참고 R1 · 5초_
```
High angle: air is pulled out of a clear vacuum bag holding a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere, the plastic shrinks tightly around it, faint fog and droplets form inside the bag. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S36a — 반반 — 젖은 채 밀봉 (이미지)
_GPT Image 2.6 · 16:9_
```
a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere sealed in a clear plastic bag fogged with moisture and water droplets, cold desaturated light. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks.
```

### S36b — 반반 — 말린 뒤+제습제 (이미지)
_GPT Image 2.6 · 16:9_
```
A dry, clean a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere in an open plain shoebox with a blank silica gel packet, warm clean light. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks.
```

### S38 — 두 켤레 비교
_Seedance 2.5 · 참고 R1, R4 · 5초_
```
Two identical unworn pairs side by side on a dark display: on the left a pair of a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere on a crisp new plain black box; on the right the same model on an old, faded, slightly crushed plain box. Both have small blank paper hang tags. Slow 3D orbit around them. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S39 — 한쪽만 누렇게
_Seedance 2.5 · 시작 R1 / 끝 R4 · 5초_
```
Close-up of the midsole of a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere: over time the bright cream-white foam slowly turns yellow and dull, fine cracks appear. Static camera. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks.
```

### S42 — ★ 균열과 가루
_Seedance 2.5 · 참고 R4 · 5초_
```
Extreme macro: hairline cracks on a yellowed polyurethane sneaker midsole; a thumb presses lightly and chalky powder and small crumbs fall away onto a dark surface. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S43 — 과자 + 접착제
_Seedance 2.5 · 5초_
```
Top-down on a dark table: a hand glues two halves of a broken biscuit together with white glue, lifts it, and it crumbles apart again. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S44 — 수리 작업대
_Seedance 2.5 · 참고 R4 · 5초_
```
Over-the-shoulder view of a workbench: the same sneaker aged ten years: midsole yellowed to a dull cream, fine hairline cracks across the midsole, leather slightly faded, still unworn, next to a tube of shoe glue with no label text and a small brush. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S45 — 밑창 교체 복원
_Seedance 2.5 · 참고 R1 · 5초_
```
Low angle at a warm-lit cobbler's workbench: skilled hands carefully fit a new sole unit onto the upper of a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere, tools and leather scraps around. Hopeful mood. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S47 — 수납장 줌아웃
_Seedance 2.5 · 참고 R1 · 5초_
```
Inside a tidy cabinet, a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere rests in an open plain box under soft light; the camera slowly zooms out to reveal a calm, well-kept room. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```

### S48 — ★ 노을 공원 걷기 (엔딩)
_Cinema Studio Video 3.0 · 참고 R1 · 8초 · drama_
```
Golden-hour sunset in a park. Ankle-height tracking shot of feet happily walking in a retro red-and-white high-top basketball sneaker: smooth white leather toe box and side panels, red leather heel, collar and eyelet overlays, black flat laces, cream-white polyurethane midsole, red rubber outsole, completely unbranded with no logos, no symbols and no text anywhere, the sole perfectly intact, then the camera rises into a wide shot of the warm glowing path. Warm and hopeful. Cinematic macro product photography, dark moody studio with soft haze, warm key light from the left, cool blue rim light, shallow depth of field, subtle film grain, photorealistic, main subject centered in frame, no on-screen text, no logos, no watermarks. Slow, smooth, controlled camera movement. No cuts.
```
