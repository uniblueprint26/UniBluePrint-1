# Store screenshots

Made from real app screens. Nothing is drawn or invented.

- `apple/`: 1290 x 2796, for the iPhone 6.9 inch slot (App Store Connect accepts this size).
- `google/`: 1080 x 1920, for Google Play phone screenshots.
- `source/`: the app screens (748 x 1342) the sets are built from.

Included, in upload order: 01 Ad Board, 02 Elevation, 03 Foundation, 04 Campus Connect, 05 Course Connect, 06 Lifestyle, 07 Wellbeing.
Foundation was added on 25 December 2026 by the founder's decision (no price, no order button on the screen). The rest follow the rules in `../../store-listing.md`:
no prices, no plans, no empty lists, no test posts.

To make better ones, take new screenshots on a phone, crop to the app area, save them in `source/`
under the same names, then run `python3 compose.py` and `node render.cjs` (needs Playwright). The
Apple set is scaled up about 1.4 times from these screens, so fresh phone captures at full size will be
sharper.
