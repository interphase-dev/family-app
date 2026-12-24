# Family mobile menu mockups · 2026-12-24

111 separate PNGs of the current application, grouped by section. Open
[index.html](index.html) to browse the images, search by menu or field name,
and download one image at a time. Use [IMAGE-AI-PROMPT.md](IMAGE-AI-PROMPT.md)
with the PNG you want to improve.

## Sections

| Folder                              | Section        | PNGs |
| ----------------------------------- | -------------- | ---: |
| [01-home](01-home/)                 | Home           |   40 |
| [02-monthly-plan](02-monthly-plan/) | Monthly plan   |   17 |
| [03-charts](03-charts/)             | Charts         |    9 |
| [04-invest](04-invest/)             | Invest         |    5 |
| [05-travel](05-travel/)             | Travel         |   19 |
| [06-settings](06-settings/)         | Settings       |   17 |
| [07-shared](07-shared/)             | Shared dialogs |    4 |

## What these images represent

These are faithful captures of the implemented app, rather than newly generated
redesigns. They are review references, not a record of user approval. Source commit:
`200714f`. The existing Cyberpunk dark theme is used, with one light-theme example.

- Phone layout: 390 CSS pixels; PNGs exported at 2× resolution. Panel-only crops
  are narrower than complete screens.
- Long sheets and forms are extended vertically so all their fields and actions
  are visible. Whole-screen exports place the bottom navigation after the content
  so it does not cover the middle of a long screenshot. Isolated panel crops hide
  the floating navigation during capture.
- Transaction history uses five visible example rows; fund contributions use four.
  The remaining repeated rows are omitted from the export, while sample totals and
  counts remain those calculated by the app. This keeps the menu references useful
  as image-editor inputs.
- All names, balances, transactions, debt, income, budgets, trips and backups are
  fictional examples. The visible data is fixed to November 2026 for stable charts.
- Connected GitHub controls are shown using simulated responses in an isolated
  browser. No real account connection or household data was used.
- App menus, custom pickers and confirmation dialogs are included. Native operating
  system keyboards, calendar popups and color choosers are outside this set.
- Different values of the same field do not each have a separate PNG. Distinct form
  layouts, such as quick/custom expense entry, exact/percentage splits, combined/
  separate flights and fixed/percentage funding, are included.

## Review one image at a time

1. Start with a section's `01-...` overview, then choose its form or submenu.
2. Attach that PNG and the prompt below to your image-generation tool.
3. Describe the specific layout or interaction you want to improve.
4. Keep the original file and save the proposed redesign separately, using the
   same filename plus `-proposal` or a version number.
5. Bring the proposed PNG back to the app project with its filename and decisions.
   A changed arrow, button or hidden field can imply an interaction change;
   explain that behavior when requesting implementation.

## File inventory

### Home

- [01-overview.png](01-home/01-overview.png) — Home · full overview
- [02-balance-details.png](01-home/02-balance-details.png) — Home · your balance details
- [03-settle-up-suggestions.png](01-home/03-settle-up-suggestions.png) — Settle up · suggested payments
- [04-record-payment.png](01-home/04-record-payment.png) — Settle up · record a payment
- [05-payment-household-account.png](01-home/05-payment-household-account.png) — Settle up · household account
- [06-add-expense-quick.png](01-home/06-add-expense-quick.png) — Add expense · quick entry
- [07-expense-custom-category.png](01-home/07-expense-custom-category.png) — Add expense · custom category
- [08-expense-labels-and-trip.png](01-home/08-expense-labels-and-trip.png) — Add expense · labels and trip tagging
- [09-expense-custom-equal.png](01-home/09-expense-custom-equal.png) — Custom expense · equal split
- [10-expense-custom-amounts.png](01-home/10-expense-custom-amounts.png) — Custom expense · exact amounts
- [11-expense-custom-percentages.png](01-home/11-expense-custom-percentages.png) — Custom expense · percentages
- [12-expense-household-fund.png](01-home/12-expense-household-fund.png) — Custom expense · paying from savings
- [13-add-debt-person.png](01-home/13-add-debt-person.png) — Debt · person owes another person
- [14-add-debt-household.png](01-home/14-add-debt-household.png) — Debt · person owes the household
- [15-history-entries.png](01-home/15-history-entries.png) — History · Entries
- [16-history-filters.png](01-home/16-history-filters.png) — History · shared filters
- [17-entry-details.png](01-home/17-entry-details.png) — History · expense audit details
- [18-correct-expense.png](01-home/18-correct-expense.png) — History · correct an expense
- [19-reverse-entry.png](01-home/19-reverse-entry.png) — History · reverse an entry
- [20-spending-by-category.png](01-home/20-spending-by-category.png) — History · Spending by category
- [21-fund-activity.png](01-home/21-fund-activity.png) — History · Funds and contributions
- [22-move-funds.png](01-home/22-move-funds.png) — Funds · transfer with date
- [23-withdraw-funds.png](01-home/23-withdraw-funds.png) — Funds · withdraw outside tracked funds
- [24-invalid-history-range.png](01-home/24-invalid-history-range.png) — History · date validation
- [25-picker-payment-account.png](01-home/25-picker-payment-account.png) — Picker · payment household account
- [26-picker-expense-category.png](01-home/26-picker-expense-category.png) — Picker · expense category
- [27-picker-trip-label.png](01-home/27-picker-trip-label.png) — Picker · expense trip label
- [28-picker-expense-payer.png](01-home/28-picker-expense-payer.png) — Picker · custom expense payer
- [29-picker-expense-funding.png](01-home/29-picker-expense-funding.png) — Picker · personal or household funding
- [30-picker-split-method.png](01-home/30-picker-split-method.png) — Picker · split method
- [31-picker-expense-fund.png](01-home/31-picker-expense-fund.png) — Picker · operating or savings fund
- [32-picker-debtor.png](01-home/32-picker-debtor.png) — Picker · who owes
- [33-picker-creditor.png](01-home/33-picker-creditor.png) — Picker · who is owed
- [34-picker-history-person.png](01-home/34-picker-history-person.png) — Picker · History person / household
- [35-picker-history-category.png](01-home/35-picker-history-category.png) — Picker · History category
- [36-picker-history-label.png](01-home/36-picker-history-label.png) — Picker · History label / trip
- [37-picker-history-traveler.png](01-home/37-picker-history-traveler.png) — Picker · History traveler
- [38-picker-spending-scope.png](01-home/38-picker-spending-scope.png) — Picker · spending responsibility
- [39-picker-movement-from.png](01-home/39-picker-movement-from.png) — Picker · move from fund
- [40-picker-movement-to.png](01-home/40-picker-movement-to.png) — Picker · move to fund or outside

### Monthly plan

- [01-overview.png](02-monthly-plan/01-overview.png) — Monthly plan · full overview
- [02-automatic-payment-details.png](02-monthly-plan/02-automatic-payment-details.png) — Recurring expenses · automatic payment details
- [03-add-recurring-expense.png](02-monthly-plan/03-add-recurring-expense.png) — Recurring expenses · new schedule
- [04-recurring-end-date-and-custom-category.png](02-monthly-plan/04-recurring-end-date-and-custom-category.png) — Recurring expenses · custom category and final date
- [05-recurring-manage-menu.png](02-monthly-plan/05-recurring-manage-menu.png) — Recurring expenses · Manage menu
- [06-edit-recurring-expense.png](02-monthly-plan/06-edit-recurring-expense.png) — Recurring expenses · edit schedule
- [07-edit-all-months.png](02-monthly-plan/07-edit-all-months.png) — Recurring expenses · correct all months
- [08-other-schedules-and-history.png](02-monthly-plan/08-other-schedules-and-history.png) — Recurring expenses · other schedules and history
- [09-fixed-funding-rule.png](02-monthly-plan/09-fixed-funding-rule.png) — Funding rule · recurring costs and fixed savings
- [10-fixed-savings.png](02-monthly-plan/10-fixed-savings.png) — Monthly plan · fixed savings
- [11-income-percentage-rule.png](02-monthly-plan/11-income-percentage-rule.png) — Funding rule · income percentages
- [12-monthly-contributions.png](02-monthly-plan/12-monthly-contributions.png) — Monthly plan · contribution summary
- [13-archive-confirmation.png](02-monthly-plan/13-archive-confirmation.png) — Recurring expenses · archive confirmation
- [14-picker-category.png](02-monthly-plan/14-picker-category.png) — Picker · recurring category
- [15-picker-duration.png](02-monthly-plan/15-picker-duration.png) — Picker · payment duration
- [16-picker-edit-scope.png](02-monthly-plan/16-picker-edit-scope.png) — Picker · recurring edit scope
- [17-picker-contribution-method.png](02-monthly-plan/17-picker-contribution-method.png) — Picker · contribution method

### Charts

- [01-expenses-bars.png](03-charts/01-expenses-bars.png) — Charts · expense bars
- [02-expenses-line.png](03-charts/02-expenses-line.png) — Charts · expense line
- [03-operating-funds.png](03-charts/03-operating-funds.png) — Charts · operating balance and targets
- [04-savings-funds.png](03-charts/04-savings-funds.png) — Charts · savings balance and targets
- [05-advanced-options.png](03-charts/05-advanced-options.png) — Charts · date range, category, grid and scale
- [06-values-table.png](03-charts/06-values-table.png) — Charts · underlying values
- [07-invalid-date-range.png](03-charts/07-invalid-date-range.png) — Charts · invalid date range
- [08-picker-series.png](03-charts/08-picker-series.png) — Picker · chart series
- [09-picker-category.png](03-charts/09-picker-category.png) — Picker · chart expense category

### Invest

- [01-overview.png](04-invest/01-overview.png) — Invest · full overview
- [02-net-annual-income.png](04-invest/02-net-annual-income.png) — Invest · net annual income
- [03-home-affordability.png](04-invest/03-home-affordability.png) — Invest · home affordability results
- [04-edit-assumptions.png](04-invest/04-edit-assumptions.png) — Invest · loan, rates and purchase assumptions
- [05-calculation-details.png](04-invest/05-calculation-details.png) — Invest · calculation details

### Travel

- [01-overview.png](05-travel/01-overview.png) — Travel · full overview
- [02-trip-card.png](05-travel/02-trip-card.png) — Travel · planned trip card
- [03-trip-budget-details.png](05-travel/03-trip-budget-details.png) — Travel · trip budget details
- [04-set-aside-savings.png](05-travel/04-set-aside-savings.png) — Travel · set aside savings
- [05-new-trip.png](05-travel/05-new-trip.png) — Travel · new trip and round-trip pricing
- [06-separate-flights.png](05-travel/06-separate-flights.png) — Travel · separate outbound and return flights
- [07-trip-field-details.png](05-travel/07-trip-field-details.png) — Travel · field explanations and shared costs
- [08-destination-picture.png](05-travel/08-destination-picture.png) — Travel · destination picture controls
- [09-solo-traveler.png](05-travel/09-solo-traveler.png) — Travel · solo traveler
- [10-edit-trip.png](05-travel/10-edit-trip.png) — Travel · edit an existing trip
- [11-archived-trips.png](05-travel/11-archived-trips.png) — Travel · archived trips
- [12-history-trip-counts.png](05-travel/12-history-trip-counts.png) — Travel history · total and completed trip counts
- [13-history-money-spent.png](05-travel/13-history-money-spent.png) — Travel history · money spent
- [14-history-explanation.png](05-travel/14-history-explanation.png) — Travel history · explanation
- [15-archive-trip-confirmation.png](05-travel/15-archive-trip-confirmation.png) — Travel · archive confirmation
- [16-picker-hotel-price.png](05-travel/16-picker-hotel-price.png) — Picker · hotel price covers
- [17-picker-other-costs.png](05-travel/17-picker-other-costs.png) — Picker · other expenses cover
- [18-picker-contingency.png](05-travel/18-picker-contingency.png) — Picker · travel contingency method
- [19-picker-history-measure.png](05-travel/19-picker-history-measure.png) — Picker · travel history measure

### Settings

- [01-household.png](06-settings/01-household.png) — Settings · Household
- [02-remove-test-activity.png](06-settings/02-remove-test-activity.png) — Settings · remove test activity
- [03-start-fresh.png](06-settings/03-start-fresh.png) — Settings · start fresh
- [04-fresh-start-backups.png](06-settings/04-fresh-start-backups.png) — Settings · saved fresh-start backups
- [05-earlier-manual-targets.png](06-settings/05-earlier-manual-targets.png) — Settings · preserved manual targets
- [06-appearance.png](06-settings/06-appearance.png) — Settings · Appearance
- [07-custom-palette.png](06-settings/07-custom-palette.png) — Settings · custom palette
- [08-custom-bar-colors.png](06-settings/08-custom-bar-colors.png) — Settings · custom operating and savings colors
- [09-custom-chart-colors.png](06-settings/09-custom-chart-colors.png) — Settings · custom category chart colors
- [10-light-theme.png](06-settings/10-light-theme.png) — Settings · light theme example
- [11-sync-disconnected.png](06-settings/11-sync-disconnected.png) — Settings · Sync and backups, disconnected
- [12-sync-connected.png](06-settings/12-sync-connected.png) — Settings · connected sync controls (simulated)
- [13-recover-confirmation.png](06-settings/13-recover-confirmation.png) — Settings · recover from GitHub confirmation
- [14-fresh-start-confirmation.png](06-settings/14-fresh-start-confirmation.png) — Settings · fresh start confirmation
- [15-picker-identity.png](06-settings/15-picker-identity.png) — Picker · device identity
- [16-picker-theme.png](06-settings/16-picker-theme.png) — Picker · light, dark or device theme
- [17-picker-bar-effect.png](06-settings/17-picker-bar-effect.png) — Picker · progress bar effect

### Shared dialogs

- [01-discard-changes.png](07-shared/01-discard-changes.png) — Shared · discard unfinished work
- [02-delete-recurring-confirmation.png](07-shared/02-delete-recurring-confirmation.png) — Shared · destructive delete confirmation
- [03-delete-test-activity-confirmation.png](07-shared/03-delete-test-activity-confirmation.png) — Shared · remove test data confirmation
- [04-retract-funding-confirmation.png](07-shared/04-retract-funding-confirmation.png) — Shared · retract a transfer confirmation
