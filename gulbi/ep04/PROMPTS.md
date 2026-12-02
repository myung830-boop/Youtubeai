# 식탐편 2부 — MAGI-2 영문 프롬프트 (13장면, 각 9초, 화면 2개)

설정(모든 장면 같음): model `magi_2`, duration 9, 16:9, 1080p, seed 830, generate_audio true, enhance_prompt false, **시작·끝 화면 없음**
참고 사진(image_references, 최대 10장):
- 1~5: 배경 지운 굴비 사진 408cda30 · 5ab1b916 · 82beb70b · c41ac7dc · a8b28fd5
- 6: 사장님이 고른 얼굴 580307a0 (얼굴이 크게 나오는 장면만: 01·04·06·08·13)
- 7~: 장소 상태 사진 (PREP.md STEP 04의 A0~W5, 굴비 없음)
- 주인 장면(01·13): 주인 무릎 아래 참고(1부 266ffd55에서 다리만 쓰는 건 위험 → 글로만 설명)

각 프롬프트 = **[공통 A] + [장면] + [공통 B]** 순서로 붙인다.

> 2026-12-02 장면 02 시험 반영: **뒤에서 따라가거나 뒷발로 서는 화면은 카메라를 0.6~1.0m에서 등을 살짝 내려다보게** (0.3m 낮은 뒤따라가기에서 뒷다리 사이가 보여 수컷처럼 오해될 형체가 나옴). 장면 02는 0~2.2초 + 4.8~9초만 사용

## [공통 A] 굴비 + 참고 사진 역할
```
Gulbi, the exact same adult female beagle (she/her) shown in reference images 1-5, a real dog: smooth tan-brown head, long soft brown ears, a narrow white blaze running up to the top of her forehead, a clean white muzzle, gentle drooping eyes with dark eyeliner-like rims, black saddle with brown hip patches, white chest and white legs, white-tipped tail. Knee-high. Copy her face exactly from images 1-5 (and image 6 when given). No collar, no harness, no leash, no clothes. Images 1-5 are for Gulbi's identity only; ignore their white background. The location images show the room, furniture and the current mess only; they contain no dog.
```

## [공통 B] 촬영 스타일·금지
```
Natural handheld smartphone footage, realistic pet observation vlog style, subtle organic camera shake, spontaneous observational framing, the camera follows the dog's actions with a slight reactive delay, the dog does not acknowledge the camera. Authentic everyday home video, natural smartphone exposure, realistic indoor daylight, physically accurate dog movement, candid documentary-style pet footage. Real pet footage filmed on a phone, natural subtle dog behavior, calm.
Gulbi's back or rear three-quarter side faces the camera when she stands up; the camera never looks up at her from below. Exactly one cut in this clip, at the stated time; both shots are the same place and the same moment, only the camera angle changes. Movement starts in the very first second.
No excessive camera shake, no cinematic dolly or orbit, no slow motion, no fast zoom, no dramatic lighting, no lens flare, no exaggerated facial expressions, no cartoon behavior, no jumping, no rolling, no spinning, no visible camera operator or shadow, no readable text or brand names on any package, no text, no subtitles, no music, no speech. Only one dog.
```

---

## 01. 주인이 나갔다 — 현관 V0 (참고: A0, 얼굴 6)
```
Shot 1 (0-4 s): wide handheld shot from behind Gulbi at about 0.6 m height, looking slightly down at her back, in the apartment entryway. Gulbi stands on all four legs on the LEFT, facing the front door on the RIGHT. The owner, visible only below the knees (dark trousers, black-and-white sneakers), steps out; the door swings shut. Static handheld.
Cut to Shot 2 (4-9 s): close-up of Gulbi's face from a front three-quarter angle at 0.3 m; the phone moves slowly a little closer by hand. She sniffs the air naturally, nose twitching, then lifts her head toward the hallway leading to the living room.
Sound: keys jingling, footsteps, the door closing, soft sniffing.
```

## 02. 간식의 냄새 — 현관→장식 탁자 V0 (참고: A0, B0) ★ 스타일 시험 추천
```
Shot 1 (0-5 s): wide handheld follow shot from behind at 0.3 m. Gulbi walks at an easy pace from the entryway along the hallway to a narrow console table against the wall (about 85 cm high, three photo frames and a small snack bag on it). The camera starts following just after she moves. She moves from the LEFT toward the table on the RIGHT.
Cut to Shot 2 (5-9 s): low angle at 0.2 m behind her head, the table edge in frame. Gulbi looks up at the snack bag near the front edge; the camera tilts up a little in reaction.
End: she stands on all four legs in front of the table, looking up at the snack.
Sound: claws clicking on the wooden floor, sniffing.
```

## 03. 높은 곳의 쥐포 간식 — 장식 탁자 V0→V1 (참고: B0)
```
Shot 1 (0-5 s): rear three-quarter medium handheld shot at about 0.7 m, from behind and slightly to the side, looking down at her back. Gulbi rises slowly on her hind legs and rests her front paws on the edge of the console table, her back toward the camera. Static handheld.
Cut to Shot 2 (5-9 s): close-up at table height on the table edge. Her paw nudges the snack bag; it slides off and drops to the floor, and one photo frame tips over flat on the table. The camera tilts down to the floor a moment late, following the bag.
End: the bag lies on the floor; Gulbi starts lowering her front paws.
Sound: soft scratching on wood, rustling bag, a light clack of a falling frame.
```

## 04. 첫 번째 성공 — 장식 탁자 V1 (참고: B1, 얼굴 6)
```
Shot 1 (0-4 s): medium handheld shot from behind and slightly to the side at about 0.6 m, looking down. Gulbi lowers her head to the small snack bag on the floor on the RIGHT and tugs its opening with her teeth until it tears.
Cut to Shot 2 (4-9 s): close-up of her mouth at 0.1 m, the phone easing closer. She chews a piece of dried fish snack from the torn bag.
End: she stands over the open bag, chewing.
Sound: plastic tearing, chewing.
```

## 05. 두 번째 목표, 과자 봉지 — 장식 탁자→거실 V1 (참고: B1, C1)
```
Shot 1 (0-5 s): wide handheld follow shot from behind at about 0.6 m, looking slightly down at her back, tail relaxed. Gulbi leaves the console table and walks into the living room toward a snack bag lying at the edge of a beige rug (ivory sofa with a blanket on the left side of the room, low table in the middle). She moves from LEFT to RIGHT.
Cut to Shot 2 (5-9 s): floor-level close-up at 0.1 m, static handheld. She presses the snack bag down with one front paw and grips its corner with her mouth.
Sound: footsteps, soft rug sounds, crinkling bag.
```

## 06. 과자 봉지 파열 — 거실 V1→V2 (참고: C1, 얼굴 6)
```
Shot 1 (0-4 s): rear three-quarter medium handheld shot at about 0.6 m, looking down. Gulbi pulls the bag; it tears open and a small handful of plain crackers spills onto the rug, a few pieces sliding a short way. The camera tilts down slightly in reaction.
Cut to Shot 2 (4-9 s): low close-up from a near-front angle at 0.15 m, static handheld. She picks up crackers from the rug and eats them.
End: at the east edge of the rug, head down.
Sound: tearing, crackers scattering, crunching.
```

## 07. 식탁으로 접근 — 거실→식탁 V2 (참고: C2, D2)
```
Shot 1 (0-5 s): wide handheld follow shot from behind at about 0.6 m, looking slightly down at her back, tail relaxed. Gulbi leaves the rug (crackers scattered behind her) and walks to the light oak dining table; the chair on the near side is pulled out. She moves from LEFT to RIGHT.
Cut to Shot 2 (5-9 s): rear three-quarter medium shot at about 0.8 m, looking down at her back. She puts her front paws on the chair seat and steps up onto it; the camera tilts up a little following her.
End: she stands on all four legs on the chair, looking at the table.
Sound: footsteps, a creaking wooden chair.
```

## 08. 식탁 위 음식 — 식탁 V2 (참고: D2, 얼굴 6)
```
Shot 1 (0-4 s): rear three-quarter medium handheld shot at about 1.0 m, looking down at her back, the phone easing closer. Standing on the chair, Gulbi places her front paws on the edge of the table, which has a beige tablecloth, a plate of sliced bread and a plate of boiled sweet potato.
Cut to Shot 2 (4-9 s): close-up of her muzzle at table height (0.75 m), static handheld. She eats bread from the nearest plate.
End: hind paws on the chair, front paws on the table edge.
Sound: a plate scraping, chewing.
```

## 09. 식탁 초토화 — 식탁 V2→V3 (참고: D2)
```
Shot 1 (0-4 s): medium handheld shot from behind and to the side at about 0.9 m, looking down at her back. Gulbi takes her front paws off the table and steps down from the chair to the floor carefully, front paws first. The camera tilts down with her.
Cut to Shot 2 (4-9 s): low wide handheld shot at 0.3 m. She grips the hanging corner of the tablecloth and backs up, pulling; the bread basket and one plate slide off the table and land on the floor beside her, not on her. The camera follows the falling things a moment late.
End: she stands on the floor south of the table among the fallen tablecloth and bread.
Sound: chair creak, fabric sliding, a plate clattering on the floor.
```

## 10. 쓰레기통 발견 — 식탁→주방 V3 (참고: D3, E3)
```
Shot 1 (0-5 s): wide handheld follow shot from behind at about 0.6 m, looking slightly down at her back, tail relaxed. Gulbi walks past the table (tablecloth and bread on the floor) into the kitchen toward a small plastic trash can with a lid in the corner. She moves from LEFT to RIGHT.
Cut to Shot 2 (5-9 s): close-up of her muzzle at 0.3 m, static handheld. She pushes the gap of the trash can lid with her nose.
End: she stands to the left of the trash can, nose on the lid.
Sound: footsteps, sniffing, plastic rubbing.
```

## 11. 쓰레기통 대습격 — 주방 V3→V4 (참고: E3)
```
Shot 1 (0-4 s): rear three-quarter medium handheld shot at about 0.6 m, looking down. Gulbi leans one front paw on the rim of the small trash can; it tips over onto the floor. The camera tilts down in reaction.
Cut to Shot 2 (4-9 s): floor-level close-up at 0.1 m, static handheld. She noses through the spilled paper towels, empty wrappers and paper on the kitchen floor.
End: standing in front of the fallen trash can, trash scattered.
Sound: the trash can falling, paper and plastic rustling.
```

## 12. 마지막까지 먹을 것을 찾는다 — 주방→거실 통로 V4→V5 (참고: E4)
```
Shot 1 (0-5 s): wide observational handheld shot from behind at about 0.6 m, looking slightly down at her back. Gulbi walks a few steps from the fallen trash can to a cloth shopping bag beside the slightly open cabinet and roots inside it; a loaf of packaged bread and an apple tumble out.
Cut to Shot 2 (5-9 s): rear three-quarter medium shot at about 0.6 m, looking down, short handheld follow. She steps to the open cardboard box right next to the bag and pushes her nose in, pulling out crumpled packing paper.
End: she stands in front of the box at the east edge of the living room rug.
Sound: paper bag rustling, box scraping, packing paper crinkling.
```

## 13. 주인의 귀환 — 거실 V5 (참고: W5, 얼굴 6)
```
Shot 1 (0-4 s): front three-quarter medium handheld shot at 0.3 m, static. Gulbi lies down calmly on the rug next to the box, chest on the floor, front legs forward, head resting, relaxed and calm, lying flat on her chest.
Cut to Shot 2 (4-9 s): wide handheld reveal at 0.4 m toward the entryway. The owner's feet (only below the knees, dark trousers, sneakers) walk in to the living room entrance and suddenly stop. The camera slowly backs away one or two steps, revealing the messy home: the tipped frame on the console table, crackers on the rug, the tablecloth and bread on the floor, the fallen trash can in the kitchen. Gulbi stays lying calmly in the lower left.
Sound: soft breathing, a door lock beeping, the door opening, footsteps, then sudden silence.
```
(편집: 도어락 소리를 화면 1 끝으로 당기고, 그 순간 음악을 끊는다)
