import { describe, expect, it } from 'vitest';
import {
  formatMoneyInput,
  moneyInputValue,
  parseMoneyInput,
} from './money-input';

describe('device-locale expense amounts', () => {
  it.each([
    ['en-US', '1234.56', '1,234.56'],
    ['de-DE', '1234,56', '1.234,56'],
    ['es-ES', '1234,56', '1.234,56'],
    ['fr-FR', '1234,56', '1\u202f234,56'],
    ['de-CH', '1234.56', new Intl.NumberFormat('de-CH').format(1234.56)],
    ['en-IN', '123456.78', '1,23,456.78'],
    ['ar-EG', '١٢٣٤٫٥٦', '١٬٢٣٤٫٥٦'],
  ])('formats %s without changing cents', (locale, typed, formatted) => {
    expect(formatMoneyInput(typed, locale)).toBe(formatted);
    const minor = locale === 'en-IN' ? 12345678 : 123456;
    expect(parseMoneyInput(formatted, locale)).toBe(minor);
    expect(moneyInputValue(minor, locale)).toBe(formatted);
  });
  it('accepts local grouping variants without guessing a different amount', () => {
    expect(parseMoneyInput('1 234,56', 'fr-FR')).toBe(123456);
    expect(parseMoneyInput('1\u00a0234,56', 'fr-FR')).toBe(123456);
    expect(parseMoneyInput("1'234.56", 'de-CH')).toBe(123456);
    for (const [locale, text] of [
      ['en-US', '12,34'],
      ['de-DE', '12.34'],
      ['en-US', '1.234,56'],
      ['de-DE', '1,234.56'],
    ]) {
      expect(formatMoneyInput(text, locale)).toBe(text);
      expect(() => parseMoneyInput(text, locale)).toThrow(
        'device number format',
      );
    }
  });
  it('keeps partial decimals and extra precision editable, rejecting rounding, negative and over-limit amounts', () => {
    expect(formatMoneyInput('1234,', 'de-DE')).toBe('1.234,');
    expect(formatMoneyInput(',5', 'de-DE')).toBe('0,5');
    expect(formatMoneyInput('', 'en-US')).toBe('');
    expect(formatMoneyInput('1234.567', 'en-US')).toBe('1,234.567');
    expect(parseMoneyInput('1,000,000.00', 'en-US')).toBe(100000000);
    expect(parseMoneyInput('0.01', 'en-US')).toBe(1);
    for (const value of [
      '1.234',
      '1,000,000.01',
      '-10',
      'abc',
      '1e3',
      '1.2.3',
      '',
    ])
      expect(() => parseMoneyInput(value, 'en-US')).toThrow();
  });
  it('allows regrouping while digits are edited but rejects malformed pasted groups', () => {
    expect(formatMoneyInput('1,34', 'en-US', true)).toBe('134');
    expect(() => parseMoneyInput('1,34', 'en-US')).toThrow();
    expect(formatMoneyInput('1.0234,56', 'de-DE', true)).toBe('10.234,56');
  });
});
