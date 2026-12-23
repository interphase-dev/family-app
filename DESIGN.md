# Family mobile UI

Family is a mobile-first household finance PWA. Keep the existing five destinations
(Home, Plan, Charts, Invest, Travel), household calculations and synchronization.

## Visual language

Use the system sans-serif stack and the existing CSS tokens in
`apps/web/src/style.css`: dark canvas `#090d14`, panel `#121923`, input `#0c121b`,
yellow accent `#f3ed62`, primary text `#edf3f8`, muted text `#a3b2c4`, and borders
`#2b3849`. The saved palette and light theme must also work. Use 16px phone gutters,
consistent label spacing, aligned input baselines and touch targets of at least
48px. Give money enough room; wrap long names instead of truncating choices.

## Navigation and forms

- Keep the main navigation visible outside task sheets. Each screen has one clear
  primary action.
- Use visible choices for short, frequent decisions. Expense/Debt, payer and split
  choices should not require opening a picker. Keep searchable pickers for longer
  lists such as categories.
- Give expense entry its own sheet. Show amount, description and category first.
  Preserve separate Expense/Debt drafts and Quick/Custom controls. Keep optional
  labels and trip tagging in one secondary disclosure.
- Open Home history from its existing history icon. Switch directly between
  Entries, Spending and Funds; do not make users expand a second history menu.
  Shared filters apply to Entries and Spending. Protect unfinished corrections
  and fund movements before dismissing or switching views.
- Settings uses Household, Appearance and Sync & backups sections. Keep sync
  mounted and running when its section is hidden. Do not lose household edits
  when switching sections.
- Reserve disclosures for supporting details, optional filters and advanced
  assumptions. Use the same clear chevron and 48px summary target throughout.
- Sheets support Close, Escape, Back and downward header drag. Preserve drafts
  when dismissal is canceled. Nested pickers close before their parent sheet.

## Reference decisions

Reviewed public Mobbin screenshots on 2026-12-23:

- [Monzo account and feed](https://mobbin.com/explore/screens/95379e3b-48a0-452a-9a93-3d4af702ac39):
  visible view switching and aligned transaction amounts. Adapted for Home history.
- [Splitwise add expense](https://mobbin.com/explore/screens/7d5b695d-659f-4f8f-8a50-dc82651d79de):
  a focused entry surface with essentials first. Adapted for expense entry.
- [Material 3 button groups](https://m3.material.io/components/button-groups/overview)
  and [tabs](https://m3.material.io/components/tabs/overview): use visible switches
  for peer views and simple choices, rather than menus inside menus. Our choices
  use native radio groups with keyboard support.

[Stitch exploration](https://stitch.withgoogle.com/projects/15717871183616655288)
contains Home, Add Entry Sheet and History Sheet mockups. These are design
explorations, not user-approved screenshots. The screenshots in `design/` show
implemented screens with fictional data and serve as the current comparison
baseline; they are not a record of user approval.

## Check changes

Before substantial UI work, read this file and inspect the nearest screenshots in
`design/`. Capture the running app at phone size after implementation. Compare
hierarchy, spacing, wrapping, touch targets, light/dark themes, open pickers,
empty/error/populated states and a short viewport representing an open keyboard.
Browser emulation does not replace checking a native phone keyboard.
