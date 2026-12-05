# Mathematical contract

## Purpose

Purchasing power equivalence in working hours; this is not a calculation of payroll, taxes, termination payments, or employment entitlements. The basis is the take-home amount entered by the user. Taxes already deducted are not subtracted again.

## Formulas

- `adjusted income = take-home income − work-related costs − fixed expenses (only when enabled)`.
- `average hours = weekly hours × 52 / 12`.
- `monthly commuting time = round-trip minutes / 60 × weekly days × 52 / 12` (optional).
- `total hours = selected hours basis + monthly commuting time`.
- `hourly value = adjusted income in cents / total hours`.
- `total price = entered price` for one-off purchases and monthly fees; `installment × quantity` for installment purchases.
- `time in minutes = total price / hourly value × 60`.
- `equivalent days = time in hours / (weekly hours / weekly days)`.
- `percentage = total price / adjusted income × 100`, without capping the displayed number at 100. The visual bar saturates at 100%.
- Subscription: monthly price and time multiplied by 12, keeping the hourly rate and charge constant.

### Reference example

R$ 4.000 take-home income, 40h/week, five days, R$ 350 purchase, no adjustments: 173,333...h/month; R$ 23,076923.../h; 910 minutes = 15h10min. The displayed hourly value is R$ 23,08, but the calculation does not use this rounding.

## Different bases

1. **Annual average:** a 52-week approximation, without excluding vacations, public holidays, or leaves of absence. Do not confuse it with 220 payroll hours.
2. **Monthly hours:** a manually entered value, consistent with income for the same period. Optional commuting time remains annualized and is identified as an estimate.
3. **Payroll divisor:** a manual value, not automatically inferred from working hours. A financial interpretation; it does not determine the legally applicable divisor. Collective agreements and specific circumstances may change the rule.

Official reference consulted on 15/10/2026: [TST — Collective agreement that changed the overtime calculation at Novacap is valid](https://www.tst.jus.br/-/norma-coletiva-que-mudou-c%C3%A1lculo-de-horas-extras-na-novacap-df-%C3%A9-v%C3%A1lida).

## Precision and validation

Monetary inputs are converted through decimal decomposition into integer cents. A decimal point or comma is accepted, without a thousands separator. Money is limited to R$ 100 million per field, within the safe integer range even after 120 installments. Rates and durations use double-precision Number values; they retain internal precision and round only for display. Durations are rounded up to the next minute, allowing for floating-point noise. BigInt or a decimal library is not required for these bounded ratio operations; no rounded rate is reused.

Adjusted income must be positive. A zero price is accepted. Non-finite values, fractional cents, working schedules that are impossible under the field limits, and non-integer installment counts are rejected. Data read from storage goes through domain validation again.

## Explicit limitations

Does not automatically account for inflation, investment returns, present value, price adjustments, implicit interest, total effective borrowing costs (CET), 13th-month salary, FGTS, vacations, or benefits. Enter final installment amounts with fees already included. For self-employed users, use an after-tax average and include administrative hours. When deducting costs, avoid duplicating deductions already reflected in the take-home amount entered. Comparing annual income requires converting take-home earnings to monthly amounts and using hours from a compatible period.