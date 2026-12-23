import { expect, test, devices } from '@playwright/test';
import { addEntry, navigate, openHomeHistory } from './helpers';
import {
  readDeviceHousehold,
  seedFreshStartHousehold,
} from './fresh-start-helpers';

test('balances show only the selected person with concise repayment details', async ({
  page,
}) => {
  await seedFreshStartHousehold(page);
  const balances = page.getByRole('region', {
    name: 'Balances and settlements',
    exact: true,
  });
  await expect(balances.locator('.balance-row')).toHaveCount(1);
  await expect(page.getByTestId('balance-a')).toHaveText('+€30.00');
  await expect(page.getByTestId('balance-b')).toHaveCount(0);
  await expect(page.getByTestId('balance-household')).toHaveCount(0);
  await expect(
    balances.getByText('Sam owes you', { exact: true }),
  ).toBeHidden();
  await balances.getByText('Balance details', { exact: true }).click();
  await expect(balances.locator('.personal-settlement')).toHaveText(
    'Sam owes you€30.00',
  );
  await navigate(page, 'Settings');
  await page.getByLabel('Your identity').selectOption('1');
  await navigate(page, 'Overview');
  await expect(balances.locator('.balance-row')).toHaveCount(1);
  await expect(page.getByTestId('balance-a')).toHaveCount(0);
  await expect(page.getByTestId('balance-b')).toHaveText('−€50.00');
  await balances.getByText('Balance details', { exact: true }).click();
  await expect(balances.locator('.personal-settlement')).toHaveText([
    'You owe Alex€30.00',
    'You owe Household€20.00',
  ]);
  await navigate(page, 'Settings');
  await page.getByLabel('Your identity').selectOption('');
  await navigate(page, 'Overview');
  await expect(balances.locator('.balance-row')).toHaveCount(0);
  await expect(
    balances.getByRole('button', { name: 'Choose your name in Settings' }),
  ).toBeVisible();
});

for (const locale of ['en-US', 'de-DE'])
  test(`amount entry groups digits and preserves exact cents and caret in ${locale}`, async ({
    browser,
    isMobile,
  }) => {
    const context = await browser.newContext({
      ...(isMobile
        ? devices['Pixel 7']
        : { viewport: { width: 1280, height: 900 } }),
      locale,
    });
    try {
      const page = await context.newPage();
      await page.addInitScript(() =>
        localStorage.setItem('family-active-member', '0'),
      );
      await page.goto('http://localhost:5173/');
      await addEntry(page);
      const form = page.getByRole('form', { name: 'Add expense', exact: true });
      const amount = form.getByLabel('Expense amount', { exact: true });
      const decimal = locale === 'de-DE' ? ',' : '.';
      const group = locale === 'de-DE' ? '.' : ',';
      await expect(amount).toBeFocused();
      await amount.pressSequentially('1234');
      await expect(amount).toHaveValue(`1${group}234`);
      await amount.pressSequentially('.56');
      await expect(amount).toHaveValue(`1${group}234${decimal}56`);
      await expect(form.getByRole('alert')).toHaveCount(0);
      await amount.evaluate((input: HTMLInputElement) =>
        input.setSelectionRange(2, 2),
      );
      await amount.press('Backspace');
      await expect(amount).toHaveValue(`1${group}234${decimal}56`);
      await amount.press('Backspace');
      await expect(amount).toHaveValue(`234${decimal}56`);
      await amount.fill(`1234${decimal}56`);
      await amount.evaluate((input: HTMLInputElement) =>
        input.setSelectionRange(1, 1),
      );
      await amount.press('Delete');
      await amount.press('Delete');
      await expect(amount).toHaveValue(`134${decimal}56`);
      await amount.fill('');
      await amount.pressSequentially('.5');
      await expect(amount).toHaveValue(`0${decimal}5`);
      await amount.fill(`1234${decimal}56`);
      await form.getByLabel('Expense description').fill('Locale receipt');
      await expect(form.getByText('Labels', { exact: true })).toBeHidden();
      await form.getByText('Labels & trip', { exact: true }).click();
      await form.getByLabel('Actual expense labels').fill('receipt');
      await expect(form.locator('.expense-split-preview')).toContainText(
        `Member A ${new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(617.28)} · Member B ${new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(617.28)}`,
      );
      await amount.fill(`1${decimal}234`);
      await expect(
        form.getByRole('button', { name: 'Save expense', exact: true }),
      ).toBeDisabled();
      await expect(form.getByRole('alert')).toContainText('two decimal places');
      await amount.fill(`12${group}34${decimal}56`);
      await expect(
        form.getByRole('button', { name: 'Save expense', exact: true }),
      ).toBeDisabled();
      await expect(form.getByRole('alert')).toContainText(
        'device number format',
      );
      await amount.fill(`1234${decimal}56`);
      if (isMobile) await page.setViewportSize({ width: 320, height: 460 });
      await form
        .getByRole('button', { name: 'Save expense', exact: true })
        .click();
      await expect(form).toHaveCount(0);
      const saved = await readDeviceHousehold(page);
      expect(saved.ledger[0]).toMatchObject({
        kind: 'expense',
        amountMinor: 123456,
        shares: [61728, 61728, 0],
        labels: ['receipt'],
      });
      await openHomeHistory(page, 'entries');
      const entry = page.getByRole('article', {
        name: 'expense: Locale receipt',
        exact: true,
      });
      await entry.locator('.entry-details > summary').click();
      await entry.getByRole('button', { name: 'Correct', exact: true }).click();
      const correction = page.getByRole('form', {
        name: 'Correct expense',
        exact: true,
      });
      await expect(
        correction.getByLabel('Expense amount', { exact: true }),
      ).toHaveValue(`1${group}234${decimal}56`);
      await correction
        .getByLabel('Expense amount', { exact: true })
        .fill(`2345${decimal}67`);
      await correction
        .getByLabel('Correction reason')
        .fill('Receipt corrected');
      await correction
        .getByRole('button', { name: 'Save correction', exact: true })
        .click();
      await expect(correction).toHaveCount(0);
      const corrected = await readDeviceHousehold(page);
      expect(corrected.ledger).toHaveLength(3);
      expect(
        corrected.ledger.find(
          (entry) => entry.kind === 'expense' && entry.replacesId,
        ),
      ).toMatchObject({ amountMinor: 234567, labels: ['receipt'] });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    } finally {
      await context.close();
    }
  });
