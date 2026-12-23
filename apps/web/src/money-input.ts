import { parseMoney } from '@family/domain';

function createMoneyInputSymbols(locale?: string) {
  const formatter = new Intl.NumberFormat(locale, {
    useGrouping: true,
    maximumFractionDigits: 0,
  });
  const parts = new Intl.NumberFormat(locale, {
    useGrouping: true,
  }).formatToParts(12345.6);
  const decimal = parts.find((part) => part.type === 'decimal')!.value;
  const group = parts.find((part) => part.type === 'group')!.value;
  const digits = new Intl.NumberFormat(locale, { useGrouping: false });
  const ascii = (text: string) => {
    for (let digit = 0; digit <= 9; digit++)
      text = text.split(digits.format(digit)).join(String(digit));
    if (/\s/u.test(group)) text = text.replace(/[ \u00a0\u202f]/g, group);
    if (group === '’' || group === "'") text = text.replace(/['’]/g, group);
    return text;
  };
  return {
    formatter,
    decimal,
    group,
    ascii,
    localize: (text: string) =>
      text.replace(/\d/g, (digit) => digits.format(Number(digit))),
  };
}

const deviceSymbols = createMoneyInputSymbols();
export const moneyInputSymbols = (locale?: string) =>
  locale ? createMoneyInputSymbols(locale) : deviceSymbols;

function amountParts(text: string, locale?: string, editing = false) {
  const symbols = moneyInputSymbols(locale);
  const [whole, fraction, extra] = symbols
    .ascii(text.trim())
    .split(symbols.decimal);
  const integer = whole.split(symbols.group).join('');
  if (
    (!integer && fraction === undefined) ||
    !/^\d*$/.test(integer) ||
    (fraction !== undefined && !/^\d*$/.test(fraction)) ||
    extra !== undefined ||
    (!editing &&
      whole.includes(symbols.group) &&
      symbols.ascii(symbols.formatter.format(BigInt(integer || '0'))) !== whole)
  )
    throw new Error(
      `Use the device number format, for example ${symbols.formatter.format(1234)}${symbols.decimal}56.`,
    );
  return { ...symbols, integer: integer || '0', fraction };
}

export function formatMoneyInput(
  text: string,
  locale?: string,
  editing = false,
): string {
  if (!text) return '';
  try {
    const { formatter, decimal, integer, fraction, localize } = amountParts(
      text,
      locale,
      editing,
    );
    return (
      formatter.format(BigInt(integer)) +
      (fraction === undefined ? '' : decimal + localize(fraction))
    );
  } catch {
    return text;
  }
}

export function parseMoneyInput(text: string, locale?: string): number {
  const { integer, fraction } = amountParts(text, locale);
  return parseMoney(integer + (fraction === undefined ? '' : '.' + fraction));
}

export function moneyInputValue(minor: number, locale?: string): string {
  const { decimal } = moneyInputSymbols(locale);
  return formatMoneyInput(
    (minor / 100).toFixed(2).replace('.', decimal),
    locale,
  );
}
