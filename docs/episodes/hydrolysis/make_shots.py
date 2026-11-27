import json
J = json.load(open("/home/user/Youtubeai/public/hydrolysis/hf/jobs.json"))
SN = "reference sneaker (red-and-white leather high-top, cream-white midsole, red rubber outsole, black laces)"
SO = "aged reference sneaker (yellowed, hairline-cracked cream midsole)"
REF = "Use the reference image only for the sneaker's exact design. "
LOOK = ("Bright high-key white studio look: clean pure white seamless background and white floor, soft diffused even lighting, "
        "gentle soft shadows, airy minimal set with light grey accents, crisp detail, photorealistic, main subject centered, "
        "completely unbranded, no logos, no symbols, no text anywhere, no watermarks.")
END = " Bright white studio, photorealistic, no text, no logos. No cuts."
# id, refs, frame prompt, motion prompt, duration, end_frame_of(optional id)
S = [
("S01",["R1"], f"The {SN}, brand new and pristine, displayed alone on a minimal white display pedestal in a bright white gallery-like showroom, a soft spotlight from above, low camera angle, the sneaker slightly small in frame with space around it.",
 "Slow, smooth dolly-in toward the sneaker on the pedestal. The sneaker stays perfectly still and unchanged.",5),
("S02",["R1"], f"Top-down view on a white table: two hands holding the {SN} above an open plain white shoebox lined with white tissue paper, the lid beside it. Plain box with no printing.",
 "The hands gently lower the sneaker into the box, fold the tissue over it and slowly place the lid on. Steady top-down camera.",5),
("S03",[], "A closed plain white shoebox with no printing on a white shelf in a bright white room, static wide shot, a soft beam of window light falling across it.",
 "Time-lapse: window light sweeps across the box again and again as days pass, light color shifts with the seasons, a thin layer of grey dust gradually builds up on the lid. Static camera.",5),
("S04",["R4"], f"The {SO}, worn on a person's feet with dark jeans, stepping through an open white door frame onto a bright white studio floor. Ankle-height view, only feet and lower legs visible.",
 "The feet step forward across the white floor, camera tracks along at ankle height.",5),
("S05a",["R4"], f"The {SO}, worn on a person's foot with dark jeans, mid-step on a bright white studio floor, the heel just touching the ground. Extreme close-up at ground level, side view, only shoe and ankle visible. The sole is still intact in this moment.",
 None,0),
("S05b",["R4"], f"The {SO}, worn on a person's foot with dark jeans, standing on a bright white studio floor. Extreme close-up at ground level, side view, only shoe and ankle visible. The yellowed midsole has just shattered and crumbled like a dry biscuit: large chalky chunks broken off, deep cracks, crumbs and fine powder scattered on the white floor around the shoe.",
 None,0),
("S06",["R4"], f"High angle looking down at a person's feet standing on a bright white floor: one foot wears the {SO} with its midsole broken, yellowish crumbs and chalky chunks scattered around it.",
 "The person stands still. Very slow push-in from above. Quiet, melancholic.",5),
("S07",["R3"], "Macro shot of the surface of cream-white porous polyurethane foam on a white background, tiny clear water droplets floating in the bright air just above it, faint cool blue tint.",
 "The tiny droplets drift slowly and settle, beading up on the foam surface. Very slow push-in.",5),
("S08a",["R1"], f"A small blank white silica gel desiccant packet with no printing lying inside an open white shoebox next to the {SN}. Close-up.", None,0),
("S08b",["R1"], f"The {SN} sealed inside a clear vacuum-compressed plastic bag, plastic tightly hugging its shape, on a white table.", None,0),
("S08c",["R1"], f"Feet in light jeans wearing the {SN} mid-stride on a bright white studio floor, slight motion blur, ankle height.", None,0),
("S10",["R1"], f"The {SN} frozen in mid-air just above a white studio floor, floor-level camera, sole facing down.",
 "Super slow motion: the sneaker drops onto the floor, the foam midsole visibly compresses on impact and springs back to its shape.",5),
("S11",["R3"], "Macro of cream-white porous polyurethane foam with tiny visible pores on a white background, a single clear water droplet hanging just above it.",
 "The droplet falls onto the foam and slowly soaks into the tiny pores; the light shifts to a faint cool blue. Camera almost still.",5),
("S12",["R3"], "Extreme macro of the cream-white polyurethane foam of a sneaker midsole, open air cells and pores clearly visible, bright clean light.",
 "Continuous macro zoom diving into the foam, through the open pores, deeper and deeper until everything becomes a bright white abstract microscopic space.",5),
("S13bg",[], "Abstract scientific visualization: many long glossy cream-colored bead chains, like polymer strands, tangled together and floating in a bright white void, soft shadows, shallow depth of field.",
 "The tangled chains slowly rotate and drift. Slow smooth camera orbit.",5),
("S15",["R1"], f"Macro close-up of the clean, bright cream-white midsole of the {SN}, smooth surface, side view, white background.",
 "Fine hairline cracks appear and spread across the midsole surface like a web while the surface slowly dulls and yellows. Slow pull-back.",5),
("S17",[], "Inside a bright white closet with the door ajar, a stack of plain white shoeboxes with no printing on a white shelf, soft light through the door gap, faint floating dust visible.",
 "Faint dust and moisture particles drift slowly around the boxes. Slow push-in.",6),
("S18",[], "A white shelf in a white studio displaying different unbranded shoes in a row: a running shoe with a white foam sole, a canvas sneaker, a brown leather dress shoe, a shoe with a tan gum-rubber sole. No logos.",
 "Slow lateral tracking shot along the shelf from left to right.",7),
("S19",[], "Wide shot of a bright white sneaker collector's room: an entire wall filled floor to ceiling with neatly stacked plain white shoeboxes with no printing, a few unbranded sneakers on lit white display shelves.",
 "Slow pan across the wall of boxes.",8),
("S20",["R1"], f"Ankle-height view of feet in light jeans wearing the {SN} walking on a bright white studio floor.",
 "The feet walk briskly forward, camera tracks alongside at ankle height.",5),
("S21",["R1"], f"Over-the-shoulder view in a white studio: a hand holds the {SN}, visibly damp with sweat after a workout, above an open plain white shoebox, a grey gym bag nearby.",
 "Faint steam rises from inside the damp sneaker as the hand slowly lowers it toward the box.",5),
("S22",["R1"], f"First-person view: a pair of the {SN} resting on a white windowsill by an open window with sheer white curtains, bright daylight.",
 "The curtains blow gently in the breeze; a thumb reaches in and presses on the midsole to check its firmness.",7),
("S25",["R1"], f"Low angle in a bright white studio: the open trunk of a white car with a plain white shoebox inside and the {SN} visible in the box, harsh hot overhead light, visible heat shimmer.",
 "Heat haze shimmers strongly above the trunk, slow push-in toward it.",8),
("S26",[], "Close-up of a window in a bright white room during heavy rain, water streaming down the glass, a plain white shoebox on the white windowsill inside, humid soft grey light.",
 "Rain streams down the glass, condensation slowly forms on the inside of the window. Camera almost still.",5),
("S27",["R1"], f"View from inside a clean white refrigerator: the {SN} sitting on a glass fridge shelf next to food containers, the fridge door closed, dim.",
 "The fridge door opens and bright white light spills in onto the sneaker. Slightly humorous.",5),
("S28",["R1"], f"Macro of the {SN} just taken out of a refrigerator, on a white table, the leather surface dry.",
 "Time-lapse: tiny condensation droplets rapidly form and bead up on the cold leather and midsole. Camera still.",5),
("S29",[], "A calm, tidy white storage cabinet in a bright shaded white room, sheer white curtains blocking direct sunlight, neatly arranged plain white shoeboxes, soft even light.",
 "Gentle slow push-in toward the cabinet.",8),
("S30",["R1"], f"Macro: a small blank white silica gel desiccant packet with no printing lying inside an open white shoebox next to the {SN}.",
 "Camera slowly glides closer to the packet.",5),
("S31",[], "Side view of a dry yellow kitchen sponge on a white tray, a small puddle of clear water starting to spread toward it, white background.",
 "The sponge absorbs the growing puddle, swells and becomes fully saturated, then water starts overflowing around it.",5),
("S32",["R1"], f"Top-down on a white table: an open white shoebox with the {SN} inside and an old clumped desiccant packet next to it, a hand holding a fresh blank desiccant packet.",
 "The hand removes the old packet and places the fresh one beside the sneaker.",5),
("S33",[], "Close-up of hands holding a damp folded light grey towel above an open clear zipper plastic bag on a white table.",
 "The hands put the damp towel into the bag and press the zipper sealed.",5),
("S34",[], "Macro of a sealed clear plastic zipper bag holding a damp folded light grey towel on a white table, the plastic still clear.",
 "Time-lapse: the inside of the bag slowly fogs up and water droplets form on the plastic.",5),
("S35",["R1"], f"High angle: the {SN} inside a loose clear vacuum storage bag on a white table.",
 "Air is pulled out, the plastic shrinks tightly around the sneaker, faint fog and droplets form inside the bag.",5),
("S36a",["R1"], f"The {SN} sealed in a clear plastic bag fogged with moisture and water droplets, on a white table, slightly cool light.", None,0),
("S36b",["R1"], f"The {SN}, dry and clean, in an open plain white shoebox with a blank silica gel packet, warm clean light.", None,0),
("S38",["R1","R4"], "Two pairs of the sneaker from the references side by side on a white display: on the left a bright new pair on a crisp plain white box; on the right the same model with a yellowed midsole on an old, faded, slightly crushed plain box. Both with small blank paper hang tags.",
 "Slow 3D orbit around the two pairs.",8),
("S39",["R1"], f"Close-up of the bright cream-white midsole of the {SN}, side view, white background.",
 "Over time the midsole slowly turns yellow and dull and fine cracks appear. Static camera.",5),
("S42",["R4"], f"Extreme macro of the yellowed, hairline-cracked polyurethane midsole of the {SO} on a white surface, a thumb resting on it.",
 "The thumb presses lightly and chalky powder and small crumbs fall away onto the white surface.",8),
("S43",[], "Top-down on a white table: a biscuit broken into two halves, a small bottle of white glue next to it, a hand holding one half.",
 "The hand glues the two halves together, lifts the biscuit, and it crumbles apart again.",5),
("S44",["R4"], f"Over-the-shoulder view of a clean white workbench: the {SO} next to a tube of shoe glue with no label text and a small brush.",
 "Slow push-in over the shoulder toward the sneaker.",5),
("S45",["R1"], f"Low angle at a bright, clean white cobbler's workbench: skilled hands holding the upper of the {SN} and a brand-new sole unit, a few tools around.",
 "The hands carefully fit the new sole onto the upper. Hopeful mood, slow push-in.",6),
("S47",["R1"], f"Inside a tidy white cabinet, the {SN} rests in an open plain white box under soft light.",
 "The camera slowly zooms out to reveal a calm, bright, well-kept white room.",5),
("S48",["R1"], f"Ankle-height view of feet in light jeans wearing the {SN} walking on a bright white studio floor with warm golden light from the side, the sole perfectly intact.",
 "The feet walk happily forward, camera tracks along, then slowly rises into a wide shot of the bright warm white space. Warm and hopeful.",8),
]
out = {"refs": {k: J[k] for k in ["R1","R2","R3","R4"]}, "look": LOOK, "shots": []}
for k, refs, fp, mp, d in S:
    out["shots"].append({"id": k, "refs": refs, "frame_prompt": (REF if refs else "") + fp + " " + LOOK,
                         "motion_prompt": (mp + END) if mp else None, "duration": d})
json.dump(out, open("/home/user/Youtubeai/docs/episodes/hydrolysis/shots.json", "w"), ensure_ascii=False, indent=1)
# batch requests (12 per batch)
reqs = []
for i, s in enumerate(out["shots"]):
    p = {"model": "gpt_image_2_6", "aspect_ratio": "16:9", "resolution": "2k", "quality": "high", "prompt": s["frame_prompt"]}
    if s["refs"]: p["medias"] = [{"role": "image_references", "value": out["refs"][r]} for r in s["refs"]]
    reqs.append({"index": i, "params": p})
for b in range(0, len(reqs), 12):
    json.dump({"requests": reqs[b:b+12]}, open(f"/tmp/claude-0/-home-user-Youtubeai/ea0e97d9-bba8-5c82-9cf8-5e0a39168ec7/scratchpad/batch{b//12}.json", "w"), ensure_ascii=False)
v = [s for s in out["shots"] if s["motion_prompt"]]
print(len(out["shots"]), "frames ->", 2*len(out["shots"]), "cr;", len(v), "videos", sum(s["duration"] for s in v)*2.5, "cr")
print([ (i,s["id"]) for i,s in enumerate(out["shots"])])
