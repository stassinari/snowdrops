# Website design

**Status:** behaviour agreed on 29 Dec 2026, and split into pages on 31 Dec. The look is
drawn on the page "Screens" in `designs/snowdrops.fig`, from the parts on "Components". Older pages,
including "All screens", are history. Items marked *proposed* have not been
confirmed by Saverio.

## Purpose

Anyone should be able to make, use and test Snowdrops from this site alone, without installing
Lympha. It should be trustworthy, and not claim more than was tested.

## Shape

Four pages, built with Astro, with React only for the interactive parts. No server or accounts. Longer
material is linked in the repo. The small amount of maths shared with Lympha is copied, so the
projects stay independent.

| Page | Content |
| --- | --- |
| Home | What Snowdrops are, in a few plain lines. No marketing or punchy headlines. New visitors are pointed to Mix. Once bottles are mixed, it shows their labels and points to Brew. The title is always "Snowdrops"; "Your Snowdrops" or "Shared Snowdrops" is a smaller heading below it. |
| Mix | Four stages, below. |
| Brew | The brew calculator, and one plain line saying what Lympha is. No pushing the app. |
| Tests | How it was tested: a short paragraph each for dropper calibration, TDS, GH/KH and taste, with graphs and tables, not photos. Links to the notebook and readings. Then how to test yours: TDS against Lotus, and a GH/KH kit, always beside a reference (Lotus or a freshly weighed salt solution). |

A bottle is drawn as its dropper label: symbol and drop weight in mg, such as "Mg 67".
Home, Brew and Share give the strength beside the labels, and step 6 of mixing puts it on the real
bottle, because drop counts depend on it.

**Layout.** Phone first. Desktop is drawn in two columns, but one or two is undecided: compare them in
the built site, where it is a small change. At 320 px the labels, drop counts and readings wrap onto two
rows, and the Mix stages show only the current name.

### Mix stages

One stage shows at a time, with Back and Next. Any stage can be opened directly.
Next is never disabled: if something is missing, a message says what.

1. **Kit.** What to buy, as a plain list.
2. **Droppers.** Asks whether to measure the droppers or use 72 mg. Measuring opens the calibration
   form.
3. **Amounts.** Offers half strength and 60 g, already selected, or a custom setup. Only the custom
   setup opens the form. The amounts always show.
4. **Mix.** The six steps on one screen, with the reader's amounts and short safety notes. It ends with
   "Bottles mixed".

When mixing again, Brew keeps using the bottles already mixed until "Bottles mixed" is pressed.

**Dropper calibration** means finding out how much one drop weighs: weigh 10 drops, five times, for each
dropper, and take the average. It is the recommended path. The 72 mg default can be used instead, but is
a fair guess only for Lotus round droppers.

Each dropper takes five readings in grams, as shown on the scale, each the weight of 10 drops. Both
0.01 g and 0.001 g scales work. There is no fixed "0.", because 10 drops from a large dropper can weigh
over 1 g. The page averages the readings and shows the result as mg per drop.

### What the browser remembers

The setup, the Mix stage, the bottles ticked off while mixing, whether the bottles are mixed, and the
shade picked for light and dark.
Nothing is sent anywhere.

## Look

- **Background:** one green all over, light or dark. No separate header band.
- **Theme:** light and dark. *Proposed:* it follows the device setting.
- **Shades:** four light and four dark are still in the running. A picker in the footer sets one of
  each, so they can be compared on real devices. Picking a shade shows it at once, whatever the
  device setting. The browser remembers the choice, and it applies to
  every page. Mint and Forest are only the starting pair. Once a pair is chosen, the picker can go.
- **Type:** Besley for headings and drop counts, Public Sans for everything else.
- **Bottle colours:** hardness is warm, alkalinity is cool. They stay clear of Lotus's colours. Green
  is kept for the site, so no bottle uses it. Colour never stands alone: the symbol is always there.
- **Bottle chips:** the same width within a table or chart, with the text centred.
- **Buttons:** secondary buttons have a fill slightly lighter than the page, and an outline. Either
  alone does not read as a button.
- **Radio pickers:** the same lighter fill, without an outline. The selected one is brighter, with a
  border. Empty radio circles are filled like checkboxes: white in the light theme.
- **Flower:** geometric, with real gaps between the petals, not outlines. The large one, with its stem,
  is on Home only. The small logo is just the three petals.
- **States:** keyboard focus is a 3 px ring in the text colour. Errors and warnings have an icon and
  words, never colour alone.
- **Sizes:** apart from chart marks, sizes, spaces, radii and lines come from the variables in the design file ("Type",
  "Space" and "Layout"). There are eight text sizes.

| Light | Page | Dark | Page |
| --- | --- | --- | --- |
| Mint | `#B5E3A8` | Forest | `#0F3521` |
| Fresh | `#BCE08C` | Night | `#16281D` |
| Pale | `#D3EBB1` | Midnight | `#0F1D15` |
| Sage | `#BFD6A0` | Pine | `#112C28` |

| Colour | Light | Dark |
| --- | --- | --- |
| Text | `#14271F` | `#EDF5EA` |
| Main button | `#1D5C38` | `#BCE08C` |
| Magnesium, orange | `#F2933F` | `#E88B38` |
| Calcium, yellow | `#FBD75B` | `#EFCB52` |
| Sodium, sky blue | `#A5D3F7` | `#93C6EE` |
| Potassium, violet | `#A198F2` | `#968CEB` |

The rest are in the "Shades" variables in the design file.

## The setup

Mix and Brew use one setup. Each bottle has three values:

| Value | Default | Notes |
| --- | --- | --- |
| Strength | 50% of a Lotus round drop | 25–100%. One value for all four until split per bottle. |
| Drop weight | 72 mg | One per bottle, from dropper calibration. |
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

**Sodium limit.** The calculator warns when sodium will not fully dissolve, gives the highest strength
that will, and offers to set sodium to 50%. This depends on
strength and drop weight together. Taking 9.6 g per 100 g of water at 20°C, the ceiling is about
93% with 72 mg drops and 65% with 50 mg drops. The solubility figure needs a published source.

### Brew

Pick one of the seven recipes in `handoff/data/recipes.json`, credited to its author, and enter the
water as a plain number in ml, 1000 by default. The result is whole drops per bottle.

    ppm_per_drop_at_1_l = 8.036 × strength (Mg, Ca) or 4.018 × strength (Na, K)
    drops = round(target_ppm × litres / ppm_per_drop_at_1_l)

- Rounding error is not shown.
- A mineral that rounds to nothing shows 0; it is not hidden.
- Drop weight and total do not appear here: the salt was already weighed for the dropper.
- Check: Rao's Recipe at 1 L and 50% gives Mg 8, Ca 10, Na 6, K 4.
- There are no custom water recipes in the first version.
- *Proposed:* with no bottles saved, the counts are for half strength, and the page says so.

## Sharing

Pressing Share makes a link and a QR code. The address does not change while values are edited.

The link opens Home with the shared bottles on it, and offers two ways on:

- **"I have these bottles"** goes to Brew and saves the bottles in the browser. This suits someone
  sharing the same physical bottles. The QR code can be printed and kept with them.
- **"I want to make my own"** goes to Mix with the strength and total filled in. Drop weights are not
  carried over, because they belong to the droppers.

If the browser already holds other bottles, the page asks before replacing them. *Proposed:* it also
offers to brew without saving.

The format is `/shared?v=1&s=50&d=72&t=60`:

| Key | Value |
| --- | --- |
| `v` | Format version, so old links keep working if the format changes |
| `s` | Strength, % of a Lotus round drop |
| `d` | Drop weight, mg |
| `t` | Total, g |

- One number applies to all four bottles. If they differ, list four in the order Mg, Ca, Na, K:
  `d=72,70,75,72`.
- Every value is always written, even defaults, so old links survive a change of defaults.
- The brew recipe and water volume are left out: the link describes the bottles, not a brew.

## Licences

MIT for the code. CC BY 4.0 for the recipe, text and test data, so reuse is free with credit.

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
