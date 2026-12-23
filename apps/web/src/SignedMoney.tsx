const currencyFormat = new Intl.NumberFormat(undefined, {
  style: 'currency',
  currency: 'EUR',
  useGrouping: true,
});
export const formatMoney = (value: number) =>
  currencyFormat.format(value / 100);
export function SignedMoney({
  value,
  testId,
  label,
}: {
  value: number;
  testId?: string;
  label?: string;
}) {
  const text =
    value > 0
      ? `+${formatMoney(value)}`
      : value < 0
        ? `−${formatMoney(-value)}`
        : formatMoney(0);
  return (
    <strong
      data-testid={testId}
      className={`signed-amount ${value > 0 ? 'positive' : value < 0 ? 'negative' : 'neutral'}`}
      aria-label={label ? `${label}: ${text}` : undefined}
    >
      {text}
    </strong>
  );
}
