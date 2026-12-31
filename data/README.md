# Test data

Every reading taken for Snowdrops v1, in October 2026. The story behind them is in the
[notebook](../docs/notebook.md). Copied from handwritten sheets, then checked: the averages and
expected values recomputed from these files match the ones recorded at the time.

| File | One row is |
| --- | --- |
| [`drop-weights.csv`](drop-weights.csv) | One weighing of 10 drops, in grams. Divide by 10 for one drop. |
| [`bottles.csv`](bottles.csv) | One v1 bottle: the salt aimed for, the salt weighed, and the total |
| [`tds.csv`](tds.csv) | One comparison of 10 Snowdrops with 5 Lotus drops, each in 200 g of pure water |
| [`titration.csv`](titration.csv) | One GH or KH run. The count includes the drop that changed the colour. |
| [`titration-results.csv`](titration-results.csv) | How far each bottle read over its expected value |

**Droppers** are named by mineral and drop weight in mg: `Mg 67`, `Ca 77`, `Na 68`, `K 76`, and `71`, a
spare.

**TDS ratio** = (Snowdrops − baseline) ÷ (Lotus − baseline). The expected ratio comes from the salt
weights and drop weights, so it is not exactly 1.

**Expected degrees** = mmol of salt per kg of solution × 100.09 ÷ 17.8, halved for the bicarbonates.

**Over expected.** The colour changes somewhere within the last drop. Round 1 is recorded with half a
drop taken off the average count. Round 2 is recorded as a range, from half a drop off to the full
count.

**Unclear handwriting.** The recorded average settles these:

- First swap reading for `Ca 77`: could be 0.754 or 0.784. Only 0.784 gives the recorded 77.5 mg.
- Water for the Lotus sodium dilution in round 2: read as 39.990 g. It has no effect on any result.

Under [CC BY 4.0](../LICENSE-CC-BY-4.0): use it freely, with credit.
