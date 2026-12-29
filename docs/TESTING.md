# Verification

Run npm test for 7,236 geometry states against independent accumulated widths, full/partial spans, both modes, exact W400 example and invalid width. Pinned browser fixture uses existing Chrome and requires real native subgrid computed style and CSS.supports, actual measured guide and nested rectangles vs independent geometry, unequal independent divergence, equal parent and shared alignment within subpixel tolerance. Compare actual text receipts; keyboard/touch, draft, Undo/Reset, archive, viewport resize/remeasure, all artwork/routes, strict document overflow and no page errors/404. Eight journeys at 320/390/768/1280 widths × motion preferences. Observed hosted results and deployed-browser proof follow.

### Verified deployment receipt · 29 December 2026

[Source revision 661f8b7](https://github.com/brajesh31-dev/subgrid-alignment-workshop/commit/661f8b7f279f45069735bc6dde62ff9c1409ccd6) passed two Node model tests and all eight actual native subgrid journeys in the [Pages workflow](https://github.com/brajesh31-dev/subgrid-alignment-workshop/actions/runs/52633700125); [CodeQL](https://github.com/brajesh31-dev/subgrid-alignment-workshop/actions/runs/52633700240) extracted all four tracked JavaScript files and both workflow files and uploaded both analysis results. Four security alert lists showed no open findings at review; this is not a guarantee against defects. Independent tests of the published geometry model passed 639,639 assertions across 9,009 parent settings, 108,108 nested-span configurations and 108,108 measured-deviation cases.

A separate deployed-browser session measured a parent width of 1,238.96875 CSS pixels. Real computed CSS and bounding rectangles yielded these receipts:

| Applied parent and nested mode | Full span widths (px) | Partial span widths (px) | Max deviation full / partial (px) |
|---|---|---|---|
| 1:2:1 / 16 / native subgrid | 301.7, 603.5, 301.8 | 603.5, 301.8 | 0.0 / 0.0 |
| 1:2:1 / 16 / independent equal tracks | 402.3, 402.3, 402.3 | 452.6, 452.6 | 201.2 / 150.9 |
| 1:1:1 / 8 / independent equal tracks | 407.7, 407.7, 407.7 | 407.7, 407.7 | 0.0 / 0.0 |

Native subgrid computed as subgrid in both nested spans. The equal-weight independent case aligned coincidentally, without being subgrid. The draft did not modify the actual layout until Apply. Undo restored the unequal independent layout and its divergence; Reset restored the actual native subgrid with zero deviation. No document horizontal overflow or application error was observed in this session. These are browser-specific measured CSS pixels, not physical textile dimensions or universal rounding guarantees.

[Open the live alignment bench](https://brajesh31-dev.github.io/subgrid-alignment-workshop/bench.html).
