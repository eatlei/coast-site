# App screenshots

Updated 2026-12-08 from Coast **1.1.4 (1607)**, App commit `795eaf48`
(origin/main, built in a separate worktree). Captured on an iPhone 18 Pro Max /
iOS 27.0 simulator (1320 × 2868), scaled to 800 px wide webp.

All images are real App screenshots of the built-in example ledger, Pro
enabled, 9:41 status bar. Each language is seeded separately from a fresh
install, because entry and account names are written in the UI language at
seeding time. Light and dark are captured from the same ledger.

Common launch arguments:

```
--seed-showcase --budget-allocated --pro -releaseNotesSeenVersion 1.1.3
-appLanguage zh-Hans -AppleLanguages "(zh-Hans)" -AppleLocale zh_CN   # or en / (en) / en_US
```

`--budget-allocated` only matters on the first (seeding) launch: it splits the
total budget into Fixed / Essential so the Budget screen shows the 1.1.4
"Split by category" layout. `-releaseNotesSeenVersion` must equal
`ReleaseNotesGate.releaseID`, or the What's New sheet covers the screen.

| Asset | Extra arguments | Website placement |
| --- | --- | --- |
| `screen-fire` | `--tab 3 -fireWhatIfExpanded "<false/>"` | Home hero; guide: FIRE |
| `screen-fire-pro` | `--tab 3 -fireWhatIfExpanded "<true/>"` | Home features |
| `screen-ledger` | `--tab 0 --list` | Home hero/features; guide: Entries; changelog 1.1.1 |
| `screen-assets` | `--tab 1` | Home features; guide: Assets; changelog 1.1.0 |
| `screen-budget` | `--tab 0 --list --budget` | Home features; changelog 1.1.4 |
| `screen-data` | `--tab 2` | Home features |
| `screen-capture` | `--tab 0 --capture-page screenshot` | Home features |
| `screen-currency` | `--tab 0 --currency-rates` | Home features |
| `screen-appearance` | `--tab 0 --appearance` | Home features |
| `screen-recurring` | `--tab 0 --recurring-discovery` | Home gallery |
| `screen-templates` | `--tab 0 --list --template-picker` | Guide: adding entries |
| `screen-invest` | `--tab 1 --account-detail 1 --seed-portfolio` | Changelog 1.1.3 |

Gotchas:

- Shoot `invest` **last**, after both light and dark of everything else:
  `--seed-portfolio` writes trades and changes net worth, FI progress and the
  countdown on every other screen.
- Boolean preferences must be passed as plist literals (`"<true/>"`); `YES` is
  read as a string. In zsh don't split the argument string with `${(z)…}`, it
  tokenizes `<` as a redirection — use `${(s: :)…}`.
- The simulator sometimes shows an empty Dynamic Island pill for tens of
  seconds. Check the status bar centre for pure black (0,0,0) where the
  background beside it is not, and re-take. On pure-black dark backgrounds it is
  invisible and can be ignored.
- Dark mode: `xcrun simctl ui <udid> appearance dark`.

Every asset has `.zh` / `.en` and `.dark` variants. Paths go through `screen()`
in `src/lib/i18n.tsx`; bump its `?v=` cache key whenever images change.
Avoid fixed countdown values in captions.
