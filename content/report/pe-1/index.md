+++
date = '2026-12-12T23:44:49-08:00'
draft = false
title = 'What Happens When AI Writes Its Own Prompts?'
tags = ['Generative AI', 'Research workflows']
description = 'Exploring automatic prompt enhancement for scientific image generation with Qwen'
+++

## What is prompt enhancement?

Many text-to-image systems quietly rewrite your prompt before generating anything. With this step, called automatic prompt enhancement (PE), the model decides what your instructions should contain.

![A chat asking "Generate a car for me." The reply shows a dark blue sedan parked on a coastal highway at sunset.](banana.png)
*The prompt asked only for "a car." The colour, the body style, the coastal highway and the sunset were all added by the system.*

## Experiment setup

To test this, I used Qwen Image 2.1 Turbo on biomedical protocols: written, step-by-step lab procedures listing the reagents, equipment, quantities, temperatures and timings needed to carry out an experiment. Each case was generated twice, once with PE off and once with PE on, with everything else fixed.

| Setting | PE off (baseline) | PE on (experimental) |
|---|---|---|
| Model | Qwen Image 2.1 Turbo | Qwen Image 2.1 Turbo |
| Input | Protocol | Protocol |
| **Prompt enhancement** | **Disabled** | **Enabled** |
| Seed | 42 | 42 |
| Resolution | 1024 × 1024 | 1024 × 1024 |
| Thinking | Disabled | Disabled |

## Results

### Case 1: Cell lysis

{{< collapse summary="**Input protocol** (9 steps)" openByDefault=true >}}
```text
Lysys and recovery of cultured cells (1)

1. Remove culture medium
2. Add 1mL of PBS
3. Gently shake the plate by hand
4. Aspirate 1mL of PBS
5. Add cell lystate
6. Gently shake the plate by hand
7. Transfer the cell lysate to a 1.5mL tube
8. Spindown
9. Aspirate supernatant
```
{{< /collapse >}}

| PE off | PE on |
|---|---|
| ![Cell lysis, PE off: a scientist in a lab holding a large glowing purple cell](cell_lysis_baseline.png) | ![Cell lysis, PE on: a labelled step-by-step diagram titled "Lysis and Recovery of Cultured Cells"](cell_lysis_enhanced.png) |

### Case 2: Spin-column DNA extraction

{{< collapse summary="**Input protocol** (17 steps)" openByDefault=true >}}
```text
DNA extraction with spin columns (1)

1. Dispense binding buffer into sample tube
2. Dispense ethanol solution into sample tube
3. Vortex
4. Spindown
5. Transfer the solution from sample tube into tube with spin column
6. Spindown
7. Dispense solution that has fallen to the bottom
8. Dispense washing buffer into sample tube
9. Spindown
10. Dispense solution that has fallen to the bottom
11. Dispense washing buffer into sample tube
12. Spindown
13. Dispense solution that has fallen to the bottom
14. Remove the spin column from the tubeand insert it into a new 1.5mL tube
15. Dispense the extract into the 1.5mL tube containing the spin column
16. Spindown
17. Discard the spin column
```
{{< /collapse >}}

| PE off | PE on |
|---|---|
| ![Spin-column DNA extraction, PE off: a scientist pipetting blue liquid into a test tube](spin_column_baseline.png) | ![Spin-column DNA extraction, PE on: a photo grid of the workflow around a labelled spin-column diagram](spin_column_enhanced.png) |

## Conclusion

In both cases, turning on prompt enhancement changed what kind of image the model made, not just how it looked. With PE off, Qwen Image treated the protocol as a theme: a scientist, a glowing cell, some blue liquid. None of the actual steps showed up. With PE on, the output matched what the protocol describes much more closely: a labelled step-by-step diagram for cell lysis, and a workflow grid built around the spin column. The enhancer even fixed the typo in the first protocol's title ("Lysys" became "Lysis").

This is the same mechanism as the car example at the start, but here it helped. The protocols never asked for a procedure diagram, but that's clearly what they implied, and the enhancer filled in that format on its own. For scientific images, its guess was far better than leaving the prompt as it was.

The catch is that the model is still making these decisions, and you can't see them. A labelled diagram looks authoritative, so a wrong label, a missing step or an invented reagent is easier to miss than in an obviously decorative picture. Better structure doesn't make a figure correct.

This was a small exploratory test: two protocols, one model, one seed. To take it further, I'd run more protocols across several seeds and check each enhanced image against its protocol step by step. I'd also look at the rewritten prompt itself, to see exactly what the enhancer added, dropped or changed.
