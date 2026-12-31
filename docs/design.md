# Website design

**Status:** behaviour agreed on 29 Dec 2026. The look is not designed. Items marked *proposed*
have not been confirmed by Saverio.

## Purpose

Anyone should be able to make, use and test Snowdrops from this site alone, without installing
Lympha. It should be trustworthy, and not claim more than was tested.

## Shape

One page, built with Astro, with React only for the calculators. No server or accounts. Longer
material is linked in the repo. The small amount of maths shared with Lympha is copied, so the
projects stay independent.

| Section | Content |
| --- | --- |
| What it is | Four salts, four bottles, modelled on Lotus Drops, half strength by default. Why make your own. |
| Mix | What to buy, the mix calculator, then the steps with the reader's amounts filled in. Short safety notes where they matter. |
| Brew | The brew calculator, and one plain line saying what Lympha is. No pushing the app. |
| How it was tested | A short paragraph each for drop weights, TDS, GH/KH and taste. Links to the notebook and readings. |
| Test yours | 1. Weigh 10 drops, five times. 2. Compare TDS with Lotus. 3. GH/KH kit, always beside a reference: Lotus or a freshly weighed salt solution. |

## The setup

Both calculators use one setup. Each bottle has three values:

| Value | Default | Notes |
| --- | --- | --- |
| Strength | 50% of a Lotus round drop | 25–100%. One value for all four until split per bottle. |
| Drop weight | 72 mg | Varies by dropper. |
| Total | 60 g | Salt plus water. Original bottles hold about 60 ml. |

### Mix

    salt_g  = total_g × 0.08036 × strength × molar_mass / drop_mg
    water_g = total_g − salt_g

0.08036 is the mmol of salt in one Lotus round drop. Molar masses are in
`handoff/data/snowdrops.json`. Default amounts:

| Bottle | Salt | Water |
| --- | --- | --- |
| Magnesium | 6.81 g | 53.19 g |
| Calcium | 4.92 g | 55.08 g |
| Sodium | 2.81 g | 57.19 g |
| Potassium | 3.35 g | 56.65 g |

**Sodium limit.** The calculator warns when sodium will not fully dissolve. This depends on
strength and drop weight together. Taking 9.6 g per 100 g of water at 20°C, the ceiling is about
93% with 72 mg drops and 65% with 50 mg drops. The solubility figure needs a published source.

### Brew

Pick one of the seven recipes in `handoff/data/recipes.json`, credited to its author, and enter a
water volume. The result is whole drops per bottle.

    ppm_per_drop_at_1_l = 8.036 × strength (Mg, Ca) or 4.018 × strength (Na, K)
    drops = round(target_ppm × litres / ppm_per_drop_at_1_l)

- Rounding error is not shown.
- A mineral that rounds to nothing shows 0; it is not hidden.
- Drop weight and total do not appear here: the salt was already weighed for the dropper.
- Check: Rao's Recipe at 1 L and 50% gives Mg 8, Ca 10, Na 6, K 4.
- There are no custom water recipes in the first version.

## Sharing

The page address holds the whole setup, every value for every bottle, and updates on edit. It is
shared as a link or QR code. Opening it shows the setup exactly as made, still editable, with a
short note: "Using different droppers? Change the drop weights."

*Proposed:* the address carries a format version, so old links keep working if the format changes.

## Licences

MIT for the code. CC BY 4.0 for the recipe, text, test data and photos, so reuse is free with credit.

## Taste test copy

Keep the joke and the mistake together. Draft:

> In a blind tasting, two people couldn't pick out the Snowdrops cup, which had accidentally been
> given half the intended dose. The only thing this proves is that the author has terrible taste
> buds.

## After the website

- **Lympha import.** Lympha reads the same link or QR code. It has no link handling today. Drop
  counts need only the strengths. "Strength" already means something else in Lympha: a share of a
  recipe's amounts.
- **Waveform code**, in the style of Spotify's. Spotify's holds a short ID that is looked up on a
  server; this one might hold the main values directly. Drawing it is easy. Reading it needs a
  custom scanner.
