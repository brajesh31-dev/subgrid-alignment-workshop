# Subgrid Alignment Workshop

Original fictional textile-inspired editorial archive and genuine native CSS Grid Level 2 subgrid workbench. Compare shared parent tracks with independently sized nested tracks, using actual measured geometry of full- and partial-span specimens.

![Original register swatch](site/art/cover.svg)

## Contents
- [Four original swatches](#four-original-swatches)
- [Run locally](#run-locally)
- [Native grid contract](#native-grid-contract)
- [Actual measured alignment](#actual-measured-alignment)
- [Local interaction and fallback](#local-interaction-and-fallback)
- [Verification](#verification)
- [Provenance and scope](#provenance-and-scope)

## Four original swatches

Six canonical pages plus custom 404. Four original abstract textile-inspired vector studies link into an actual preset.

| Swatch | Parent ratio | Gutter | Nested mode |
|---|---|---:|---|
| Warp | 1:2:1 | 16 px | Native subgrid |
| Even | 1:1:1 | 8 px | Native subgrid |
| Offset | 1:3:1 | 24 px | Independent equal |
| Weave | 1:3:1 | 8 px | Native subgrid |

This is not a generic grid resizer: distinct nested full- and partial-span articles inherit actual parent lines when in native subgrid mode and use independently sized internal grids otherwise.

## Run locally

Runtime dependency-free. Serve site/ over HTTP or run the static test server at the project subpath.

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

## Native grid contract

Actual parent grid is minmax(0,1fr) minmax(0,rfr) minmax(0,1fr), r = 1,2,3; column gap 8,16,24px. Three direct guide cells are actual parent tracks. Full nested article spans lines 1–4 (three parent columns). Partial nested article spans lines 2–4 (two parent columns). Both articles have actual grid children, no inset padding or separate border, and use the same gap. Subgrid mode sets grid-template-columns:subgrid; independent mode sets equal minmax(0,1fr) internal tracks. Fallback independent layout applies only if browser CSS.supports lacks subgrid and is identified honestly.

## Actual measured alignment

For parent width W, gap g, center ratio r: unit=(W−2g)/(r+2); widths [unit,r×unit,unit]. Left starts [0,unit+g,(1+r)unit+2g]. Subgrid children inherit those parent starts/widths over their span. In independent mode, divide the summed widths of the span equally after the same gutters.

Example W400, r2, g16: parent widths [92,184,92], starts [0,108,308]. Partial independent widths [138,138], starts [108,262]. Max deviation46px; native shared partial widths [184,92], starts [108,308] and ideal deviation0. Full-span independent similarly diverges. Equal 1:1:1 can align in either mode. Actual device subpixel rounding can create very small differences.

The app measures real guide and nested child DOM bounding rectangles relative to the same parent origin. Receipt lists measured parent widths, ideal model widths, actual nested widths, and max absolute deviation across starts and widths for each nested article. Runtime does not generate fake alignment bars.

## Local interaction and fallback

Native selects for parent ratio, column gap and nested mode. Apply changes actual CSS properties/class. Draft stays separate; Undo restores previous applied configuration, Reset restores Warp and clears history. Archive loads a predefined configuration. ResizeObserver updates measurements on size changes. Native mode receipt uses actual computed gridTemplateColumns and reports native subgrid, independent nested grids or independent fallback.

```mermaid
flowchart LR
 D[Native draft controls] --> A[Apply]
 A --> G[Parent CSS grid]
 G --> N[Native subgrid or nested equal grid]
 N --> R[Actual bounding rectangles]
 G --> R
 R --> M[Alignment deviation receipts]
```

## Verification

- Model fixture: 201 widths280–1280 step5 ×3 ratios×3 gaps×2 spans×2 modes = 7,236 geometry configurations against independent accumulated-width oracle, exact example and invalid bounds.
- Eight actual Chromium journeys at widths320/390/768/1280 and both motion settings. Require actual CSS.supports native subgrid and real computed subgrid on full/partial articles, independent computed tracks, real measured parent/nested widths and starts against independent geometry, actual visual divergence when unequal, zero within tolerance for shared or equal parent weights, textual receipts, keyboard/touch, draft/Apply/Undo/Reset/archive, responsive viewport resizing and changed measurements, artwork/404/strict no document overflow or page errors.
- Pinned Pages workflow after native tests; independent CodeQL with full source extraction. Actual hosted verification recorded only after execution.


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

## Provenance and scope

Independent code, original symbolic textile-inspired vector artwork and fictional text. W3C CSS Grid Layout Level2 is conceptual reference. Official Framer Materia marketplace listing informed broad editorial craft hierarchy only, no copied source, composition, wording, artwork or fonts. Pure digital browser geometry, not actual weaving, textile manufacturing, engineering, physical construction or sales. No data collection, account, storage, uploads or external submissions. See [NOTICE](NOTICE.md), [SECURITY](SECURITY.md), [CONTRIBUTING](CONTRIBUTING.md).
