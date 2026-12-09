# Asset prompts

Every generated image in `src/lib/assets/`, with the exact prompt, model, settings and Higgsfield job ID. All generated on the Higgsfield free-trial unlimited image allowance (no paid credits).

## Pipeline

1. **Style anchor first.** The hub painting (job `282e1221…`) was generated from a text prompt alone. Every later image passes it as `image_references` with the instruction "use the reference only for painting style, brushwork, film grain and colour palette", which keeps all the art in one consistent style (Harmattan Dusk: amber key light from the left, cyan rim from the right, indigo shadows).
2. **Environments:** `nano_banana_pro` at 2k, 16:9 (the unlimited allowance does not cover `gpt_image_2_6` at high/2k). Saved as 1920 px WebP plus a 1280 px `-lo` version for Low quality.
3. **Portraits and cut-outs:** `gpt_image_2_6`, quality medium, 1k, `background: transparent`. Portraits are resized to 560 px WebP with alpha.
4. **Expressions** are *edits* of the base portrait job (the neutral portrait as the reference), so identity, clothes and framing stay locked.
5. Post: `src/lib/assets` WebP via Pillow (`quality 82–84, method 6`), alpha bbox-cropped for sprites and props.

Rejected first attempt: `gpt_image_2_6` at quality high / 2k for environments. The allowance refused it ("unlimited generations don't cover this configuration").

## env/hub.webp (+ hub-lo) — STYLE REFERENCE for all later art

- Job: `282e1221-3763-4312-9ce8-8d79b7d427f3`
- Model: `nano_banana_pro` · quality `default` · resolution `2k` · aspect `16:9`
- References: none

```text
Premium narrative video game environment key art, painterly semi-realistic digital painting with visible confident brushwork and subtle film grain. Cinematic lighting: warm amber and sodium-orange practical lights (desk lamps, pendant lights, sunset) against deep teal and indigo shadows, atmospheric haze, soft bloom on light sources. SCENE: wide eye-level view across a modern open-plan fintech office on the 9th floor of a building in Accra, Ghana, at dusk blue hour. Floor-to-ceiling windows along the back wall show the Accra skyline with the last orange glow of sunset on the horizon and city lights coming on. Rows of wooden desks with glowing monitors (screens show abstract dark dashboards in cyan), potted snake plants and palms, a glass-walled server room on the far left glowing with blue rack lights, a glass meeting room on the right, a wall with a large subtle kente-inspired geometric mural in muted gold and teal, warm pendant lamps over the desks, a coffee station. Three or four coworkers in the middle distance seen from behind or in soft profile working at desks. Lower fifth of the image is the dark wooden surface of the viewer's own desk, mostly empty, slightly out of focus. Lived-in, calm, alive, rich depth with foreground, midground, background layers. Color palette: midnight indigo, deep teal, amber, warm coral, cyan monitor light. No text, no logos, no watermark.
```

## (probe: gpt_image_2_6 medium comparison for the hub, not used)

- Job: `cfd943af-4603-4157-b7dd-99d335995e16`
- Model: `gpt_image_2_6` · quality `medium` · resolution `1k` · aspect `16:9`
- References: none

```text
Premium narrative video game environment key art, painterly semi-realistic digital painting with visible confident brushwork and subtle film grain. Cinematic lighting: warm amber and sodium-orange practical lights (desk lamps, pendant lights, sunset) against deep teal and indigo shadows, atmospheric haze, soft bloom on light sources. SCENE: wide eye-level view across a modern open-plan fintech office on the 9th floor of a building in Accra, Ghana, at dusk blue hour. Floor-to-ceiling windows along the back wall show the Accra skyline with the last orange glow of sunset and city lights coming on. Rows of wooden desks with glowing monitors, potted plants, a glass-walled server room on the far left glowing with blue rack lights, a glass meeting room on the right, a kente-inspired geometric mural in muted gold and teal, warm pendant lamps, coworkers in the middle distance. Lower fifth is the dark wooden surface of the viewer's own desk, slightly out of focus. No text, no logos, no watermark.
```

## env/campus.webp (+ campus-lo)

- Job: `0d9f07bc-68e6-4893-b650-128edc2924ee`
- Model: `nano_banana_pro` · quality `default` · resolution `2k` · aspect `16:9`
- References: none

```text
Premium strategy video game map art, strict top-down orthographic view looking straight down, painterly semi-realistic digital painting with visible brushwork and subtle film grain, same moody palette as a night scene: midnight indigo, deep teal, muted green lawns, warm sodium-amber light pools, cyan window glow. A corporate tech campus at night in Accra, Ghana: one large modern office building with a flat roof (rooftop HVAC units, solar panels) in the center-left, a separate smaller windowless data-center building with cooling fans on the roof at the upper right, a staff car park with painted bays and a few parked cars at the lower left, a loading dock with a parked delivery van at the right side of the main building, a main vehicle gate with a small guard hut in the middle of the bottom edge, a perimeter wall around the whole site with one crumbling damaged section at the top edge, landscaped lawns, mango and palm trees casting soft shadows, paved walkways connecting buildings, a small smoking shelter, a narrow side pedestrian gate on the left edge. Some areas lit by warm street lamps, other areas left in deep blue darkness. Clean readable shapes, uncluttered, suitable for placing game pieces on top. No text, no labels, no UI, no watermark.
```

## env/desk.webp (+ desk-lo)

- Job: `787d9ddd-41c6-4537-888b-32ab3d5e9d0b`
- Model: `nano_banana_pro` · quality `default` · resolution `2k` · aspect `16:9`
- References: `282e1221-3763-4312-9ce8-8d79b7d427f3`

```text
Use the reference image only for painting style, brushwork, film grain and color palette. New scene, premium narrative video game environment art: close first-person view of a security analyst's own workstation at night in the same Accra office. Bottom third: a dark walnut desk surface with a mechanical keyboard with faint amber backlight, a mouse, a ceramic mug of coffee with a wisp of steam, an ID badge on a teal lanyard, a small potted succulent, a brass desk lamp casting a warm amber pool of light, a couple of sticky notes. Upper two thirds: the dark open-plan office behind, heavily out of focus, soft bokeh of cyan monitor glows and amber pendant lights and night city windows. No text, no logos, no watermark.
```

## env/server-room.webp (+ -lo)

- Job: `b746ed4e-8086-4633-a746-4e0f4712ed60`
- Model: `nano_banana_pro` · quality `default` · resolution `2k` · aspect `16:9`
- References: `282e1221-3763-4312-9ce8-8d79b7d427f3`

```text
Use the reference image only for painting style, brushwork, film grain and color palette. New scene, premium narrative video game environment art: interior of the same company's server room during a security incident at night, eye-level view down the aisle between two rows of tall server racks with blinking blue and green status LEDs, overhead cable trays, raised floor tiles, a red rotating alarm beacon on the ceiling washing the room in red light mixed with cool cyan rack light, light haze in the air, a glass door at the far end with the dark office beyond, a wall-mounted monitor on the right showing an abstract red warning graph, a small crash-cart desk with an open laptop and a cold coffee mug in the left foreground. Tense, dramatic, cinematic depth. Keep the center and the lower-left and lower-right thirds uncluttered so character portraits can stand in front. No people, no text, no logos, no watermark.
```

## env/noc.webp (+ noc-lo)

- Job: `d7ed22ad-1f61-4b9b-bf7b-5302284a9ff3`
- Model: `nano_banana_pro` · quality `default` · resolution `2k` · aspect `16:9`
- References: `282e1221-3763-4312-9ce8-8d79b7d427f3`

```text
Use the reference image only for painting style, brushwork, film grain and color palette. New scene, premium narrative video game environment art: a small dark network operations room in the same Accra office at night, eye-level, a wall of mounted screens glowing teal and cyan showing abstract network maps and graphs (no readable text), a long desk below with two empty chairs, cable-managed racks with blue LEDs at the side, a window with the night city skyline, amber desk lamp, haze. Moody, technical, layered depth, the middle of the image darker and calmer so a software window can be placed over it. No people, no text, no logos, no watermark.
```

## env/desk-props.webp

- Job: `1ce365b8-06b3-40d1-902a-1036201c8fff`
- Model: `gpt_image_2_6` · quality `medium` · resolution `1k` · aspect `21:9` · background `transparent`
- References: `787d9ddd-41c6-4537-888b-32ab3d5e9d0b`

```text
Use the reference only for painting style, lighting and palette. Painterly semi-realistic game art cut-out: the front edge of a dark walnut office desk seen from a seated first-person view, filling the bottom of the frame, with on the left a ceramic coffee mug on a small kente-pattern coaster and an ID badge on a teal lanyard, in the center the front half of a mechanical keyboard with faint amber backlight, on the right a small potted succulent and a smartphone lying face up with a dark screen. Warm amber lamp light from the left, cyan monitor glow from above-right. Everything above the desk is fully transparent. No text, no logos.
```

## portraits/efua-neutral.webp

- Job: `919c538a-9bb1-4711-be6c-1307a5243f72`
- Model: `gpt_image_2_6` · quality `medium` · resolution `1k` · aspect `2:3` · background `transparent`
- References: `282e1221-3763-4312-9ce8-8d79b7d427f3`

```text
Use the reference image only for its painting style, brushwork, film grain and colour palette. Painterly semi-realistic video game character portrait: visible brushwork, warm amber key light from the left, cool cyan-teal rim light from the right, deep indigo shadows. Bust shot from mid-chest up, three-quarter view, looking at the viewer. CHARACTER: Efua Mensah, Ghanaian woman about 45, Head of Security at a fintech company, short natural hair with a few grey streaks, thin gold-rimmed glasses, small gold stud earrings, tailored deep-teal blazer over a top with a narrow kente-pattern trim, a slim lanyard badge. EXPRESSION: composed, sharp, one eyebrow slightly raised, the hint of a dry smile. Isolated on a fully transparent background, no backdrop, no text.
```

## portraits/kwame-neutral.webp

- Job: `68bb5d68-d6bf-42de-8858-d9f32bd97dc1`
- Model: `gpt_image_2_6` · quality `medium` · resolution `1k` · aspect `2:3` · background `transparent`
- References: `282e1221-3763-4312-9ce8-8d79b7d427f3`

```text
Use the reference image only for its painting style, brushwork, film grain and colour palette. Painterly semi-realistic video game character portrait: visible brushwork, warm amber key light from the left, cool cyan-teal rim light from the right, deep indigo shadows. Bust shot from mid-chest up, three-quarter view, looking at the viewer. CHARACTER: Kwame Boateng, Ghanaian man about 38, IT infrastructure lead, stocky build, short neat beard, close-cropped hair, light-blue shirt with sleeves rolled up, a lanyard heavy with keys and a USB stick, a headset hanging around his neck. EXPRESSION: tired but warm, a weary half-smile, slight bags under his eyes. Isolated on a fully transparent background, no backdrop, no text.
```

## portraits/selorm-neutral.webp

- Job: `a8e13c35-ac7b-4e27-80b8-1fc496544029`
- Model: `gpt_image_2_6` · quality `medium` · resolution `1k` · aspect `2:3` · background `transparent`
- References: `282e1221-3763-4312-9ce8-8d79b7d427f3`

```text
Use the reference image only for its painting style, brushwork, film grain and colour palette. Painterly semi-realistic video game character portrait: visible brushwork, warm amber key light from the left, cool cyan-teal rim light from the right, deep indigo shadows. Bust shot from mid-chest up, three-quarter view, looking at the viewer. CHARACTER: Selorm Agbeko, Ghanaian young man about 21, IT helpdesk intern, slim, round black-rimmed glasses, short twists hairstyle, a mustard-yellow hoodie over a collared shirt, an intern badge on a lanyard. EXPRESSION: eager, big hopeful grin, eyebrows up. Isolated on a fully transparent background, no backdrop, no text.
```

## portraits/adaeze-neutral.webp

- Job: `1e108553-cca8-4058-b02b-6e319895217e`
- Model: `gpt_image_2_6` · quality `medium` · resolution `1k` · aspect `2:3` · background `transparent`
- References: `282e1221-3763-4312-9ce8-8d79b7d427f3`

```text
Use the reference image only for its painting style, brushwork, film grain and colour palette. Painterly semi-realistic video game character portrait: visible brushwork, warm amber key light from the left, cool cyan-teal rim light from the right, deep indigo shadows. Bust shot from mid-chest up, three-quarter view, looking at the viewer. CHARACTER: Adaeze Okafor, Nigerian woman about 30, lead software developer, long box braids gathered in a high bun, large over-ear headphones around her neck, an olive bomber jacket over a black graphic t-shirt with an abstract print, small hoop earrings. EXPRESSION: confident, playful smirk, slightly tilted head. Isolated on a fully transparent background, no backdrop, no text.
```

## portraits/yaw-neutral.webp

- Job: `e756aa76-2bc3-4e22-ab22-55400326bc13`
- Model: `gpt_image_2_6` · quality `medium` · resolution `1k` · aspect `2:3` · background `transparent`
- References: `282e1221-3763-4312-9ce8-8d79b7d427f3`

```text
Use the reference image only for its painting style, brushwork, film grain and colour palette. Painterly semi-realistic video game character portrait: visible brushwork, warm amber key light from the left, cool cyan-teal rim light from the right, deep indigo shadows. Bust shot from mid-chest up, three-quarter view, looking at the viewer. CHARACTER: Yaw Darko, Ghanaian man about 55, head of facilities and physical security, broad shoulders, greying moustache and short grey hair, navy security uniform shirt with epaulettes and a small embroidered shield patch with no readable text, a two-way radio clipped to his chest. EXPRESSION: stern, watchful, but with kind eyes. Isolated on a fully transparent background, no backdrop, no text.
```

## portraits/ines-neutral.webp

- Job: `cfaa44b8-0307-4c62-963e-de30066e5d46`
- Model: `gpt_image_2_6` · quality `medium` · resolution `1k` · aspect `2:3` · background `transparent`
- References: `282e1221-3763-4312-9ce8-8d79b7d427f3`

```text
Use the reference image only for its painting style, brushwork, film grain and colour palette. Painterly semi-realistic video game character portrait: visible brushwork, warm amber key light from the left, cool cyan-teal rim light from the right, deep indigo shadows. Bust shot from mid-chest up, three-quarter view, looking at the viewer. CHARACTER: Ines Diallo, Senegalese woman about 35, lead of an external penetration testing red team, close-cropped hair with shaved sides, a single silver ear cuff, a black leather jacket over a charcoal turtleneck, a small silver pin shaped like a baobab tree. EXPRESSION: calm, amused, knowing half-smile. Isolated on a fully transparent background, no backdrop, no text.
```

## portraits/grace-neutral.webp

- Job: `a242d0a7-05b4-4888-a57c-7279974d5c86`
- Model: `gpt_image_2_6` · quality `medium` · resolution `1k` · aspect `2:3` · background `transparent`
- References: `282e1221-3763-4312-9ce8-8d79b7d427f3`

```text
Use the reference image only for its painting style, brushwork, film grain and colour palette. Painterly semi-realistic video game character portrait: visible brushwork, warm amber key light from the left, cool cyan-teal rim light from the right, deep indigo shadows. Bust shot from mid-chest up, three-quarter view, looking at the viewer. CHARACTER: Grace Asante, Ghanaian woman about 52, chief financial officer, elegant patterned headwrap in burgundy and gold, pearl earrings, reading glasses on a beaded chain, a structured burgundy jacket. EXPRESSION: polite, slightly impatient, motherly authority. Isolated on a fully transparent background, no backdrop, no text.
```

## portraits/nii-neutral.webp

- Job: `85dc0916-6d23-4016-8afc-19241c7bd38e`
- Model: `gpt_image_2_6` · quality `medium` · resolution `1k` · aspect `2:3` · background `transparent`
- References: `282e1221-3763-4312-9ce8-8d79b7d427f3`

```text
Use the reference image only for its painting style, brushwork, film grain and colour palette. Painterly semi-realistic video game character portrait: visible brushwork, warm amber key light from the left, cool cyan-teal rim light from the right, deep indigo shadows. Bust shot from mid-chest up, three-quarter view, looking at the viewer. CHARACTER: Nii Armah Lamptey, Ghanaian man about 40, founder and CEO of a fintech start-up, clean-shaven with a short high-top fade, a navy blazer over a plain white crew-neck t-shirt, a smart watch, a beaded bracelet. EXPRESSION: big optimistic salesman smile, energetic. Isolated on a fully transparent background, no backdrop, no text.
```

## portraits/efua-stern.webp

- Job: `1a9376b3-983c-486c-9c1a-b95012b08411`
- Model: `gpt_image_2_6` · quality `medium` · resolution `1k` · aspect `2:3` · background `transparent`
- References: `919c538a-9bb1-4711-be6c-1307a5243f72`

```text
Edit the reference portrait: keep exactly the same woman, same clothes, same glasses, same pose, framing, painting style and lighting, transparent background. Change only her facial expression to STERN AND URGENT: brows drawn together, lips pressed in a firm line, intense focused eyes, as if giving an order during an emergency. Add a faint red tint to the rim light on the right side as if an alarm light is nearby. No text.
```

## portraits/efua-worried.webp

- Job: `b503c675-a1d1-43d8-b9b2-fa209f8614b0`
- Model: `gpt_image_2_6` · quality `medium` · resolution `1k` · aspect `2:3` · background `transparent`
- References: `919c538a-9bb1-4711-be6c-1307a5243f72`

```text
Edit the reference portrait: keep exactly the same woman, same clothes, same glasses, same pose, framing, painting style and lighting, transparent background. Change only her facial expression to WORRIED: eyebrows slightly raised and drawn together, lips parted, eyes looking concerned, as if hearing bad news. No text.
```

## portraits/kwame-panic.webp

- Job: `4bbdd529-31f7-4fce-9fe9-8137d9fd4964`
- Model: `gpt_image_2_6` · quality `medium` · resolution `1k` · aspect `2:3` · background `transparent`
- References: `68bb5d68-d6bf-42de-8858-d9f32bd97dc1`

```text
Edit the reference portrait: keep exactly the same man, same shirt, same headset, lanyard and keys, same pose, framing, painting style and lighting, transparent background. Change only his facial expression to PANICKED: eyes wide, eyebrows raised high, mouth open mid-sentence, a bead of sweat on his temple, as if he just saw servers going down. Add a faint red tint to the rim light on the right side as if an alarm light is nearby. No text.
```

## portraits/kwame-relief.webp

- Job: `1228a24f-f830-4ae8-81a4-32df80f01286`
- Model: `gpt_image_2_6` · quality `medium` · resolution `1k` · aspect `2:3` · background `transparent`
- References: `68bb5d68-d6bf-42de-8858-d9f32bd97dc1`

```text
Edit the reference portrait: keep exactly the same man, same shirt, same headset, lanyard and keys, same pose, framing, painting style and lighting, transparent background. Change only his facial expression to RELIEVED: eyes half-closed, exhaling, a tired grateful smile, shoulders slightly dropped. No text.
```

## sprites/walker-a.webp

- Job: `12cef81d-668b-408f-b61f-efcb45e22ed5`
- Model: `gpt_image_2_6` · quality `medium` · resolution `1k` · aspect `2:3` · background `transparent`
- References: `282e1221-3763-4312-9ce8-8d79b7d427f3`

```text
Use the reference only for painting style, lighting and palette. Painterly semi-realistic game sprite: full-body side view of a young Ghanaian woman office worker walking to the right, carrying an open laptop against her chest, smart casual clothes (patterned blouse, dark trousers), mid-stride, lit by warm amber from the left and cyan rim from the right, slightly soft-focus as if in the middle distance. Fully transparent background, no shadow, no text.
```

## sprites/walker-b.webp

- Job: `047f2070-9dc5-4260-87ad-42e816455419`
- Model: `gpt_image_2_6` · quality `medium` · resolution `1k` · aspect `2:3` · background `transparent`
- References: `282e1221-3763-4312-9ce8-8d79b7d427f3`

```text
Use the reference only for painting style, lighting and palette. Painterly semi-realistic game sprite: full-body side view of a Ghanaian man office worker in his thirties walking to the left holding a coffee cup, short-sleeved shirt and chinos, a lanyard, mid-stride, lit by warm amber from one side and cyan rim from the other, slightly soft-focus as if in the middle distance. Fully transparent background, no shadow, no text.
```
