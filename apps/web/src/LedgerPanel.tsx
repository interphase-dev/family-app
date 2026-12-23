import { ChoiceGroup } from './ChoiceGroup';
import { confirmAction } from './Confirmation';
import { Select } from './Select';
import { useBackLayer } from './navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  appendEntries,
  categorySpending,
  memberImpact,
  EXPENSE_CATEGORIES,
  netBalances,
  parseMoney,
  parsePercentage,
  PARTIES,
  partyName,
  settlementLimit,
  splitAmount,
  suggestedPayments,
  validateLedger,
  expenseMatchesTraveler,
} from '@family/domain';
import type {
  DebtSettlement,
  Fund,
  HouseholdPlan,
  LedgerEvent,
  Party,
  PostedExpense,
  Shares,
  SplitMode,
} from '@family/shared';
import type { SpendingScope } from '@family/domain';
import { SignedMoney, formatMoney as money } from './SignedMoney';
import { CategoryPie } from './CategoryPie';
import { DebtEditor } from './DebtEditor';
import { HistoryButton } from './HistoryButton';
import { Modal } from './Modal';
import { MoneyInput } from './MoneyInput';
import { moneyInputValue, parseMoneyInput } from './money-input';
const inputMoney = (value: number) => (value / 100).toFixed(2);
type Commit = (doc: HouseholdPlan) => Promise<boolean>;
type Common = {
  document: HouseholdPlan;
  actor: 'a' | 'b';
  today: string;
  disabled: boolean;
  commit: Commit;
  close: () => void;
};

function EntryEditor(props: Common) {
  const [type, setType] = useState('expense');
  return (
    <div className="entry-editor">
      <ChoiceGroup
        label="Entry type"
        className="view-switch entry-type"
        value={type}
        disabled={props.disabled}
        onChange={setType}
        options={[
          { value: 'expense', label: 'Expense' },
          { value: 'debt', label: 'Debt' },
        ]}
      />
      <div hidden={type !== 'expense'}>
        <ExpenseEditor {...props} />
      </div>
      <div hidden={type !== 'debt'}>
        <DebtEditor {...props} />
      </div>
    </div>
  );
}

function ExpenseEditor({
  document,
  actor,
  today,
  disabled,
  commit,
  close,
  original,
}: { original?: PostedExpense } & Common) {
  const [id] = useState(() => crypto.randomUUID()),
    [createdAt] = useState(() => new Date().toISOString());
  const [description, setDescription] = useState(original?.description ?? '');
  const [amount, setAmount] = useState(
    original ? moneyInputValue(original.amountMinor) : '',
  );
  const [date, setDate] = useState(original?.date ?? today);
  const [payer, setPayer] = useState<Party>(original?.payer ?? actor);
  const [source, setSource] = useState<'personal' | 'household'>(
    original?.source ?? 'personal',
  );
  const [fund, setFund] = useState<Fund>(original?.fund ?? 'operating');
  const [entryMode, setEntryMode] = useState<'quick' | 'custom'>(
    original ? 'custom' : 'quick',
  );
  const [quickPayer, setQuickPayer] = useState<Party>(
    original?.source === 'household' ? 'household' : (original?.payer ?? actor),
  );
  const [quickKind, setQuickKind] = useState<
    'personal' | 'equal' | 'full' | 'household'
  >(() => {
    if (!original) return 'equal';
    if (original.shares[2] === original.amountMinor) return 'household';
    if (original.payer !== 'household') {
      const payerIndex = original.payer === 'a' ? 0 : 1;
      if (original.shares[payerIndex] === original.amountMinor)
        return 'personal';
      if (original.shares[1 - payerIndex] === original.amountMinor)
        return 'full';
    }
    return 'equal';
  });
  const [mode, setMode] = useState<SplitMode>(original?.splitMode ?? 'equal');
  const [selected, setSelected] = useState<boolean[]>(
    original ? original.splitInput.map((v) => v > 0) : [true, true, false],
  );
  const [values, setValues] = useState<string[]>(
    original
      ? original.splitInput.map((v) =>
          original.splitMode === 'equal'
            ? String(v)
            : original.splitMode === 'amount'
              ? moneyInputValue(v)
              : inputMoney(v),
        )
      : ['50', '50', '0'],
  );
  const [category, setCategory] = useState(original?.category ?? 'Food'),
    [customCategory, setCustomCategory] = useState('');
  const [labels, setLabels] = useState(original?.labels.join(', ') ?? ''),
    [reason, setReason] = useState(''),
    [error, setError] = useState('');
  const categories = [
    ...new Set([
      ...EXPENSE_CATEGORIES,
      ...document.expenses.map((e) => e.category),
      ...document.expenseChanges.map((c) => c.category),
      ...document.ledger
        .filter((e): e is PostedExpense => e.kind === 'expense')
        .map((e) => e.category),
    ]),
  ];
  let candidate: PostedExpense | null = null,
    validation = '',
    amountRead = false;
  try {
    const amountMinor = parseMoneyInput(amount);
    amountRead = true;
    const splitInput = (
      mode === 'equal'
        ? selected.map((v) => (v ? 1 : 0))
        : values.map((v) =>
            mode === 'percentage'
              ? parsePercentage(v || '0')
              : parseMoneyInput(v || '0'),
          )
    ) as Shares;
    const shares = splitAmount(amountMinor, mode, splitInput);
    candidate = {
      id,
      kind: 'expense',
      ...(original ? { replacesId: original.id } : {}),
      description: description.trim(),
      amountMinor,
      date,
      payer,
      source,
      ...(source === 'household' ? { fund } : {}),
      splitMode: mode,
      splitInput,
      shares,
      category: (category || customCategory).trim(),
      labels: [
        ...new Set(
          labels
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
        ),
      ],
      actor,
      createdAt,
    };
    validateLedger([{ ...candidate, replacesId: undefined }]);
  } catch (error) {
    validation = (error as Error).message;
    candidate = null;
  }
  function applyQuick(paidBy: Party, kind: typeof quickKind) {
    const type = paidBy === 'household' ? 'household' : kind;
    setQuickPayer(paidBy);
    setQuickKind(type);
    setPayer(paidBy);
    setSource(paidBy === 'household' ? 'household' : 'personal');
    setFund('operating');
    setDate(original?.date ?? today);
    setMode('equal');
    setSelected(
      type === 'equal'
        ? [true, true, false]
        : type === 'household'
          ? [false, false, true]
          : PARTIES.map((p) =>
              type === 'personal'
                ? p === paidBy
                : p !== 'household' && p !== paidBy,
            ),
    );
  }
  function changeMode(next: SplitMode) {
    const shares = candidate?.shares ?? [0, 0, 0];
    if (next === 'amount')
      setValues(shares.map((share) => moneyInputValue(share)));
    if (next === 'percentage')
      setValues(
        splitAmount(
          10000,
          'equal',
          (selected.some(Boolean)
            ? selected.map((v) => (v ? 1 : 0))
            : [1, 1, 0]) as Shares,
        ).map(inputMoney),
      );
    setMode(next);
  }
  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!candidate) return;
    setError('');
    try {
      const additions: LedgerEvent[] = original
        ? [
            {
              id: `${id}:reversal`,
              kind: 'reversal',
              targetId: original.id,
              reason: reason.trim(),
              date: original.date,
              createdAt,
              actor,
            },
            candidate,
          ]
        : [candidate];
      if (await commit(appendEntries(document, additions))) close();
    } catch (error) {
      setError((error as Error).message);
    }
  }
  return (
    <form
      className="ledger-editor"
      onSubmit={save}
      aria-label={original ? 'Correct expense' : 'Add expense'}
    >
      <fieldset disabled={disabled}>
        <h3>{original ? 'Correct expense' : 'Add expense'}</h3>
        <label className="expense-amount-field">
          Amount (€)
          <MoneyInput
            aria-label="Expense amount"
            value={amount}
            onValueChange={setAmount}
            data-primary-field
            autoComplete="transaction-amount"
            required
          />
        </label>
        <label>
          Description
          <input
            aria-label="Expense description"
            value={description}
            maxLength={120}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </label>
        <label>
          Category
          <Select
            aria-label="Actual expense category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            <option value="">Custom category…</option>
          </Select>
        </label>
        {!category && (
          <label>
            Custom category
            <input
              aria-label="Actual custom category"
              maxLength={40}
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              required
            />
          </label>
        )}
        <div
          className="expense-mode-switch"
          role="group"
          aria-label="Expense entry mode"
        >
          <button
            type="button"
            aria-pressed={entryMode === 'quick'}
            onClick={() => {
              if (entryMode !== 'quick') {
                setEntryMode('quick');
                applyQuick(quickPayer, quickKind);
              }
            }}
          >
            Quick
          </button>
          <button
            type="button"
            aria-pressed={entryMode === 'custom'}
            onClick={() => setEntryMode('custom')}
          >
            Custom
          </button>
        </div>
        {entryMode === 'quick' && (
          <div
            role="group"
            className="quick-expense-setup"
            aria-label="Quick expense setup"
          >
            <ChoiceGroup
              label="Who paid"
              value={quickPayer}
              onChange={(value) => applyQuick(value as Party, quickKind)}
              options={PARTIES.map((party) => ({
                value: party,
                label: partyName(document, party),
              }))}
            />
            <ChoiceGroup
              label="Expense split"
              className="split-choices"
              value={quickKind}
              onChange={(value) =>
                applyQuick(quickPayer, value as typeof quickKind)
              }
              options={[
                {
                  value: 'personal',
                  label: 'Personal',
                  disabled: quickPayer === 'household',
                },
                {
                  value: 'equal',
                  label: '50/50',
                  disabled: quickPayer === 'household',
                },
                {
                  value: 'full',
                  label: 'Owed full amount',
                  disabled: quickPayer === 'household',
                },
                { value: 'household', label: 'Paid for household' },
              ]}
            />
            {quickPayer === 'household' && (
              <small>
                Uses operating funds. Choose Custom for savings or a personal
                split.
              </small>
            )}
          </div>
        )}
        <details
          className="expense-optional-fields"
          open={!!original?.labels.length}
        >
          <summary>Labels &amp; trip</summary>
          <div className="expense-optional-content">
            <label>
              Labels <small>Optional, separated by commas</small>
              <input
                aria-label="Actual expense labels"
                value={labels}
                onChange={(e) => setLabels(e.target.value)}
              />
            </label>
            {document.trips.length > 0 && (
              <Select
                aria-label="Add trip label"
                value=""
                onChange={(e) => {
                  const value = e.target.value;
                  if (
                    value &&
                    !labels
                      .split(',')
                      .map((s) => s.trim())
                      .includes(value)
                  )
                    setLabels(labels.trim() ? `${labels}, ${value}` : value);
                }}
              >
                <option value="">Add a trip label…</option>
                {document.trips.map((t) => (
                  <option key={t.id} value={t.label}>
                    {t.name}
                    {t.archived ? ' (archived)' : ''}
                  </option>
                ))}
              </Select>
            )}
          </div>
        </details>
        {entryMode === 'custom' && (
          <section
            className="custom-expense-setup"
            aria-label="Custom expense setup"
          >
            <div className="advanced-fields">
              <label>
                Payment date
                <input
                  aria-label="Expense date"
                  type="date"
                  min="2000-01-01"
                  max={today}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </label>
              <div className="input-row">
                <label>
                  Paid by
                  <Select
                    aria-label="Expense payer"
                    value={payer}
                    onChange={(e) => {
                      const value = e.target.value as Party;
                      setPayer(value);
                      setSource(
                        value === 'household' ? 'household' : 'personal',
                      );
                    }}
                  >
                    {PARTIES.map((p) => (
                      <option key={p} value={p}>
                        {partyName(document, p)}
                      </option>
                    ))}
                  </Select>
                </label>
                <label>
                  Funding source
                  <Select
                    aria-label="Expense funding source"
                    value={source}
                    disabled={payer === 'household'}
                    onChange={(e) => {
                      setSource(e.target.value as typeof source);
                    }}
                  >
                    <option value="personal">Personal funds</option>
                    <option value="household">Household funds</option>
                  </Select>
                </label>
              </div>
              {source === 'household' && (
                <label>
                  Pay from
                  <Select
                    aria-label="Expense fund"
                    value={fund}
                    onChange={(e) => setFund(e.target.value as Fund)}
                  >
                    <option value="operating">Operating funds</option>
                    <option value="savings">Savings funds</option>
                  </Select>
                </label>
              )}
              <p className="muted">
                Personal money advanced for the household creates a debt.
                Existing household funds do not create another reimbursement.
              </p>
              <label>
                Split method
                <Select
                  aria-label="Split method"
                  value={mode}
                  onChange={(e) => changeMode(e.target.value as SplitMode)}
                >
                  <option value="equal">Equally</option>
                  <option value="amount">Unequally by amount</option>
                  <option value="percentage">By percentage</option>
                </Select>
              </label>
              <div className="split-rows" aria-label="Expense beneficiaries">
                {PARTIES.map((party, i) => (
                  <div className="split-row" key={party}>
                    {mode === 'equal' ? (
                      <label className="beneficiary-check">
                        <input
                          type="checkbox"
                          aria-label={`Include ${partyName(document, party)}`}
                          checked={selected[i]}
                          onChange={(e) => {
                            const next = [...selected];
                            next[i] = e.target.checked;
                            setSelected(next);
                          }}
                        />
                        {partyName(document, party)}
                      </label>
                    ) : (
                      <label>
                        {partyName(document, party)}
                        {mode === 'amount' ? (
                          <MoneyInput
                            aria-label={`${partyName(document, party)} split amount`}
                            value={values[i]}
                            onValueChange={(value) =>
                              setValues(
                                values.map((old, index) =>
                                  index === i ? value : old,
                                ),
                              )
                            }
                          />
                        ) : (
                          <input
                            aria-label={`${partyName(document, party)} split percentage`}
                            inputMode="decimal"
                            value={values[i]}
                            onChange={(event) =>
                              setValues(
                                values.map((old, index) =>
                                  index === i ? event.target.value : old,
                                ),
                              )
                            }
                          />
                        )}
                      </label>
                    )}
                    <span>
                      {mode === 'percentage' ? '% · ' : ''}
                      {candidate ? money(candidate.shares[i]) : '—'}
                    </span>
                  </div>
                ))}
              </div>
              <p className="muted">
                Use Household for shared household costs; choose people for
                personal splits.
              </p>
            </div>
          </section>
        )}
        {candidate && (
          <div className="expense-split-preview" aria-live="polite">
            <strong>
              {source === 'household'
                ? `Paid from ${fund} funds`
                : `Paid by ${partyName(document, payer)}`}
            </strong>
            <p>
              {PARTIES.filter((_, index) => candidate.shares[index] > 0)
                .map(
                  (party) =>
                    `${partyName(document, party)} ${money(candidate.shares[PARTIES.indexOf(party)])}`,
                )
                .join(' · ')}
            </p>
          </div>
        )}
        {original && (
          <label>
            Correction reason
            <input
              aria-label="Correction reason"
              maxLength={200}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
          </label>
        )}
        {(error ||
          (amount && (!amountRead || description.trim()) && validation)) && (
          <p className="validation" role="alert">
            {error || validation}
          </p>
        )}
        <div className="entry-actions">
          <button
            className="primary"
            type="submit"
            disabled={disabled || !candidate || (!!original && !reason.trim())}
          >
            {original ? 'Save correction' : 'Save expense'}
          </button>
          <button className="text-button" type="button" onClick={close}>
            Cancel
          </button>
        </div>
      </fieldset>
    </form>
  );
}
function SettlementEditor({
  document,
  actor,
  today,
  disabled,
  commit,
  close,
  suggestion,
}: { suggestion?: { from: Party; to: Party; amountMinor: number } } & Common) {
  const first = suggestion ?? suggestedPayments(document.ledger)[0];
  const [id] = useState(() => crypto.randomUUID()),
    [createdAt] = useState(() => new Date().toISOString());
  const [from, setFrom] = useState<Party>(first?.from ?? actor),
    [to, setTo] = useState<Party>(first?.to ?? (actor === 'a' ? 'b' : 'a'));
  const [amount, setAmount] = useState(
      first ? inputMoney(first.amountMinor) : '',
    ),
    [date, setDate] = useState(today),
    [note, setNote] = useState(''),
    [error, setError] = useState('');
  const [fund, setFund] = useState<Fund>('operating');
  const limit = settlementLimit(document.ledger, from, to);
  let candidate: DebtSettlement | null = null,
    validation = '';
  try {
    const amountMinor = parseMoney(amount);
    candidate = {
      id,
      kind: 'settlement',
      ...(from === 'household' || to === 'household' ? { fund } : {}),
      from,
      to,
      amountMinor,
      date,
      note: note.trim(),
      actor,
      createdAt,
    };
    validateLedger([candidate]);
    if (amountMinor > limit)
      throw new Error(
        'The payment exceeds the outstanding balance between these parties.',
      );
  } catch (error) {
    validation = (error as Error).message;
    candidate = null;
  }
  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!candidate) return;
    setError('');
    if (
      !(await confirmAction(
        `Record that ${partyName(document, from)} paid ${money(candidate.amountMinor)} to ${partyName(document, to)}?`,
      ))
    )
      return;
    try {
      if (await commit(appendEntries(document, [candidate]))) close();
    } catch (error) {
      setError((error as Error).message);
    }
  }
  return (
    <form
      className="ledger-editor"
      onSubmit={save}
      aria-label="Record settlement"
    >
      <fieldset disabled={disabled}>
        <h3>Settle up</h3>
        <p className="muted">
          Record a payment already made. Full and partial repayments reduce debt
          without adding spending.
        </p>
        <div className="input-row">
          <label>
            From
            <Select
              aria-label="Settlement from"
              value={from}
              onChange={(e) => setFrom(e.target.value as Party)}
            >
              {PARTIES.map((p) => (
                <option key={p} value={p}>
                  {partyName(document, p)}
                </option>
              ))}
            </Select>
          </label>
          <label>
            To
            <Select
              aria-label="Settlement to"
              value={to}
              onChange={(e) => setTo(e.target.value as Party)}
            >
              {PARTIES.map((p) => (
                <option key={p} value={p}>
                  {partyName(document, p)}
                </option>
              ))}
            </Select>
          </label>
        </div>
        <p className="muted">Outstanding: {money(limit)}</p>
        <div className="input-row">
          <label>
            Paid amount (€)
            <input
              aria-label="Settlement amount"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </label>
          <label>
            Payment date
            <input
              aria-label="Settlement date"
              type="date"
              min="2000-01-01"
              max={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>
        </div>
        <label>
          Note <small>Optional</small>
          <input
            aria-label="Settlement note"
            maxLength={200}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
        {(from === 'household' || to === 'household') && (
          <details className="advanced-options">
            <summary>Advanced options</summary>
            <label>
              Household account
              <Select
                aria-label="Settlement household fund"
                value={fund}
                onChange={(e) => setFund(e.target.value as Fund)}
              >
                <option value="operating">Operating</option>
                <option value="savings">Savings</option>
              </Select>
            </label>
          </details>
        )}
        {(error || (amount && validation)) && (
          <p className="validation" role="alert">
            {error || validation}
          </p>
        )}
        <div className="entry-actions">
          <button
            className="primary"
            type="submit"
            disabled={disabled || !candidate}
          >
            Record payment
          </button>
          <button className="text-button" type="button" onClick={close}>
            Cancel
          </button>
        </div>
      </fieldset>
    </form>
  );
}
function ReversalEditor({
  document,
  actor,
  disabled,
  commit,
  close,
  target,
}: { target: LedgerEvent } & Common) {
  const [id] = useState(() => crypto.randomUUID()),
    [createdAt] = useState(() => new Date().toISOString());
  const [reason, setReason] = useState(''),
    [error, setError] = useState('');
  return (
    <form
      className="ledger-editor"
      aria-label="Reverse entry"
      onSubmit={async (e) => {
        e.preventDefault();
        setError('');
        try {
          if (
            await commit(
              appendEntries(document, [
                {
                  id,
                  kind: 'reversal',
                  targetId: target.id,
                  reason: reason.trim(),
                  date: target.date,
                  actor,
                  createdAt,
                },
              ]),
            )
          )
            close();
        } catch (error) {
          setError((error as Error).message);
        }
      }}
    >
      <fieldset disabled={disabled}>
        <h3>
          Reverse recorded{' '}
          {target.kind === 'expense'
            ? 'expense'
            : target.kind === 'debt'
              ? 'debt'
              : target.kind === 'fund-movement'
                ? 'fund movement'
                : 'payment'}
        </h3>
        <p className="muted">
          The original stays in history. Its effect is reversed in its original
          period.
        </p>
        <label>
          Reason
          <input
            aria-label="Reversal reason"
            value={reason}
            maxLength={200}
            onChange={(e) => setReason(e.target.value)}
            required
          />
        </label>
        {error && (
          <p role="alert" className="validation">
            {error}
          </p>
        )}
        <div className="entry-actions">
          <button
            type="submit"
            className="primary"
            disabled={disabled || !reason.trim()}
          >
            Record reversal
          </button>
          <button type="button" className="text-button" onClick={close}>
            Cancel
          </button>
        </div>
      </fieldset>
    </form>
  );
}
export function LedgerPanel({
  tripFilter,
  document,
  member,
  month,
  today,
  disabled,
  commit,
  openSettings,
  onDirty,
  fundActivity,
  historyDirty,
  onHistoryDismiss,
}: {
  tripFilter?: {
    label: string;
    start: string | null;
    end: string | null;
  } | null;
  document: HouseholdPlan;
  member: '' | 'a' | 'b';
  month: string;
  today: string;
  disabled: boolean;
  commit: Commit;
  openSettings: () => void;
  onDirty: (dirty: boolean) => void;
  fundActivity: ReactNode;
  historyDirty: boolean;
  onHistoryDismiss: () => void;
}) {
  type Editor =
    | { type: 'entry' }
    | { type: 'expense'; original?: PostedExpense }
    | {
        type: 'settlement';
        suggestion?: { from: Party; to: Party; amountMinor: number };
      }
    | { type: 'reverse'; target: LedgerEvent };
  const [editor, setEditor] = useState<Editor | null>(null);
  const [settleOpen, setSettleOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(!!tripFilter);
  const [historyView, setHistoryView] = useState('entries');
  const panel = useRef<HTMLElement>(null);
  const historyPanel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (editor) {
      const root =
        editor.type === 'expense' || editor.type === 'reverse'
          ? historyPanel.current
          : panel.current;
      const form = root?.querySelector('form');
      form?.scrollIntoView({ block: 'start' });
      const field =
        form?.querySelector<HTMLElement>('[data-primary-field]') ??
        form?.querySelector<HTMLElement>('select, input');
      field?.focus({ preventScroll: true });
    }
  }, [editor]);
  const [year, index] = month.split('-').map(Number);
  const [fromDate, setFromDate] = useState(`${month}-01`),
    [toDate, setToDate] = useState(
      `${month}-${new Date(Date.UTC(year, index, 0)).getUTCDate()}`,
    );
  const [filterParty, setFilterParty] = useState('all'),
    [filterCategory, setFilterCategory] = useState('all');
  const selectedTripLabel = tripFilter?.label;
  const [filterLabel, setFilterLabel] = useState(selectedTripLabel ?? 'all');
  const [filterTraveler, setFilterTraveler] = useState('all');
  const [spendingScope, setSpendingScope] = useState<SpendingScope>('total');
  useEffect(() => {
    setFromDate(`${month}-01`);
    setToDate(`${month}-${new Date(Date.UTC(year, index, 0)).getUTCDate()}`);
  }, [month, year, index]);
  useEffect(() => {
    setFilterTraveler('all');
    if (selectedTripLabel) {
      setHistoryOpen(true);
      setHistoryView('entries');
      setFilterLabel(selectedTripLabel);
      setFromDate('2000-01-01');
      setToDate('2100-12-31');
    } else {
      setFilterLabel('all');
      setFromDate(`${month}-01`);
      setToDate(`${month}-${new Date(Date.UTC(year, index, 0)).getUTCDate()}`);
    }
  }, [selectedTripLabel, month, year, index]);
  const labelOptions = [
    ...new Set([
      ...document.trips.map((t) => t.label),
      ...document.ledger.flatMap((e) => (e.kind === 'expense' ? e.labels : [])),
    ]),
  ].sort();
  useEffect(() => onDirty(editor !== null), [editor, onDirty]);
  useEffect(() => () => onDirty(false), [onDirty]);
  const balances = netBalances(document.ledger),
    suggestions = suggestedPayments(document.ledger);
  const personalPayments = suggestions.filter(
    (payment) => payment.from === member || payment.to === member,
  );
  const reversed = new Set(
    document.ledger
      .filter((e) => e.kind === 'reversal')
      .map((e) => (e.kind === 'reversal' ? e.targetId : '')),
  );
  const categories = [
    ...new Set(
      document.ledger
        .filter((e): e is PostedExpense => e.kind === 'expense')
        .map((e) => e.category),
    ),
  ].sort();
  const matches = (event: LedgerEvent, includeParty = true): boolean => {
    const original =
      event.kind === 'reversal'
        ? document.ledger.find((e) => e.id === event.targetId)
        : event;
    if (!original) return false;
    const party = filterParty as Party;
    const partyMatch =
      filterParty === 'all' ||
      (original.kind === 'expense'
        ? original.payer === party ||
          (original.source === 'household' && party === 'household') ||
          original.shares[PARTIES.indexOf(party)] > 0
        : original.kind === 'settlement'
          ? original.from === party || original.to === party
          : original.kind === 'debt'
            ? original.debtor === party || original.creditor === party
            : original.kind === 'fund-movement'
              ? party === 'household'
              : false);
    return (
      (!includeParty || partyMatch) &&
      (filterTraveler === 'all' ||
        (original.kind === 'expense' &&
          expenseMatchesTraveler(
            document,
            original,
            Number(filterTraveler) as 0 | 1,
          ))) &&
      (filterLabel === 'all' ||
        (original.kind === 'expense' &&
          original.labels.includes(filterLabel))) &&
      (filterCategory === 'all' ||
        (original.kind === 'expense' && original.category === filterCategory))
    );
  };
  const history = document.ledger
    .filter((e) => e.date >= fromDate && e.date <= toDate && matches(e))
    .sort(
      (a, b) =>
        b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id),
    );
  const chartDoc = {
    ...document,
    ledger: document.ledger.filter(
      (e) => e.kind === 'reversal' || matches(e, false),
    ),
  };
  const spending =
      fromDate <= toDate
        ? categorySpending(chartDoc, fromDate, toDate, spendingScope)
        : [],
    total = spending.reduce((sum, e) => sum + e.amountMinor, 0);
  useBackLayer(
    editor !== null && editor.type !== 'entry',
    () => setEditor(null),
    () => confirmAction('Discard this unfinished entry?'),
  );
  function edit(value: Editor) {
    if (member) {
      if (value.type === 'settlement') setSettleOpen(true);
      setEditor(value);
    } else openSettings();
  }
  const common = member
    ? {
        document,
        actor: member,
        today,
        disabled,
        commit,
        close: () => setEditor(null),
      }
    : null;
  const label = (event: LedgerEvent): string => {
    if (event.kind === 'expense') return event.description;
    if (event.kind === 'settlement')
      return `Payment: ${partyName(document, event.from)} → ${partyName(document, event.to)}`;
    if (event.kind === 'debt')
      return (
        event.note ||
        `${partyName(document, event.debtor)} owes ${partyName(document, event.creditor)}`
      );
    if (event.kind === 'fund-movement') return event.note;
    const target = document.ledger.find((e) => e.id === event.targetId);
    return `Reversal: ${target?.kind === 'expense' ? target.description : target?.kind === 'fund-movement' ? target.note : target?.kind === 'debt' ? target.note || 'debt' : 'repayment'}`;
  };
  return (
    <>
      <section
        ref={panel}
        className="panel ledger-panel"
        aria-label="Balances and settlements"
      >
        <div className="section-heading">
          <div>
            <h2>Balances &amp; settlements</h2>
            <span className="subtle-label">All dates</span>
          </div>
          <HistoryButton
            label="Home history"
            open={historyOpen}
            disabled={editor !== null}
            onClick={() => setHistoryOpen(true)}
          />
        </div>
        {member && (
          <>
            <div className="balance-rows">
              <div className="balance-row selected-balance">
                <span>
                  {partyName(document, member)}{' '}
                  <small className="member-you">you</small>
                </span>
                <SignedMoney
                  testId={`balance-${member}`}
                  value={balances[member]}
                  label="Your net balance"
                />
              </div>
              <p className="balance-caption">
                {balances[member] > 0
                  ? 'You’re owed overall'
                  : balances[member] < 0
                    ? 'You owe overall'
                    : 'Balanced overall'}
              </p>
            </div>
            <details className="balance-details">
              <summary>Balance details</summary>
              <p className="muted">Suggested settlement of your net balance.</p>
              {personalPayments.length ? (
                personalPayments.map((payment) => (
                  <div
                    className="personal-settlement"
                    key={`${payment.from}:${payment.to}`}
                  >
                    <span>
                      {payment.to === member
                        ? `${partyName(document, payment.from)} owes you`
                        : `You owe ${partyName(document, payment.to)}`}
                    </span>
                    <strong>{money(payment.amountMinor)}</strong>
                  </div>
                ))
              ) : (
                <p className="muted">Nothing for you to receive or pay.</p>
              )}
            </details>
          </>
        )}
        <details
          className="settle-up-section"
          open={settleOpen}
          onToggle={(e) => setSettleOpen(e.currentTarget.open)}
        >
          <summary>Settle up</summary>
          {suggestions.length > 0 ? (
            <div className="suggested-payments">
              <h3>Suggested payments</h3>
              <p className="muted">
                Fewest payments for these three parties. Suggestions do not move
                money.
              </p>
              {suggestions.map((s) => (
                <div className="suggestion-row" key={`${s.from}:${s.to}`}>
                  <span>
                    {partyName(document, s.from)} → {partyName(document, s.to)}
                  </span>
                  <div>
                    <strong>{money(s.amountMinor)}</strong>
                    <button
                      className="secondary"
                      disabled={disabled || editor !== null}
                      onClick={() =>
                        edit({ type: 'settlement', suggestion: s })
                      }
                      aria-label={`Record payment from ${partyName(document, s.from)} to ${partyName(document, s.to)}`}
                    >
                      Record
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="settled-message">All balances are settled.</p>
          )}
          <button
            className="secondary"
            disabled={disabled || editor !== null || !suggestions.length}
            onClick={() => edit({ type: 'settlement' })}
          >
            Record a payment
          </button>
          {common && editor?.type === 'settlement' && (
            <SettlementEditor {...common} suggestion={editor.suggestion} />
          )}
        </details>
        <div className="entry-actions">
          <button
            className="primary"
            disabled={disabled || editor !== null}
            onClick={() => edit({ type: 'entry' })}
          >
            Add entry
          </button>
        </div>
        {!member && (
          <p className="muted">
            <button className="inline-link" onClick={openSettings}>
              Choose your name in Settings
            </button>{' '}
            to record expenses, debts and payments.
          </p>
        )}
      </section>
      {common && editor?.type === 'entry' && (
        <Modal
          title="Add entry"
          className="entry-dialog"
          beforeDismiss={() => confirmAction('Discard this unfinished entry?')}
          onDismiss={() => setEditor(null)}
        >
          {() => (
            <div className="entry-dialog-content">
              <EntryEditor {...common} />
            </div>
          )}
        </Modal>
      )}
      {historyOpen && (
        <Modal
          title="Home history"
          className="home-history-dialog"
          beforeDismiss={() =>
            editor || historyDirty
              ? confirmAction('Discard this unfinished edit and close history?')
              : Promise.resolve(true)
          }
          onDismiss={() => {
            setHistoryOpen(false);
            setEditor(null);
            onHistoryDismiss();
          }}
        >
          {() => (
            <div className="home-history-content" ref={historyPanel}>
              <ChoiceGroup
                label="History view"
                className="view-switch"
                value={historyView}
                disabled={editor !== null || historyDirty}
                onChange={setHistoryView}
                options={[
                  { value: 'entries', label: 'Entries' },
                  { value: 'spending', label: 'Spending' },
                  { value: 'funds', label: 'Funds' },
                ]}
              />
              <div hidden={historyView === 'funds'}>
                <details className="history-filter-options">
                  <summary>
                    Filters
                    {filterParty !== 'all' ||
                    filterCategory !== 'all' ||
                    filterTraveler !== 'all' ||
                    filterLabel !== 'all' ||
                    fromDate !== `${month}-01` ||
                    toDate !==
                      `${month}-${new Date(Date.UTC(year, index, 0)).getUTCDate()}`
                      ? ' · active'
                      : ''}
                  </summary>
                  <div className="history-filters">
                    <div className="input-row">
                      <label>
                        From date
                        <input
                          aria-label="History from date"
                          type="date"
                          min="2000-01-01"
                          max="2100-12-31"
                          value={fromDate}
                          onChange={(e) => setFromDate(e.target.value)}
                        />
                      </label>
                      <label>
                        To date
                        <input
                          aria-label="History to date"
                          type="date"
                          min="2000-01-01"
                          max="2100-12-31"
                          value={toDate}
                          onChange={(e) => setToDate(e.target.value)}
                        />
                      </label>
                    </div>
                    <div className="input-row">
                      <label>
                        Person / household
                        <Select
                          aria-label="History party"
                          value={filterParty}
                          onChange={(e) => setFilterParty(e.target.value)}
                        >
                          <option value="all">Everyone</option>
                          {PARTIES.map((p) => (
                            <option key={p} value={p}>
                              {partyName(document, p)}
                            </option>
                          ))}
                        </Select>
                      </label>
                      <label>
                        Category
                        <Select
                          aria-label="History category"
                          value={filterCategory}
                          onChange={(e) => setFilterCategory(e.target.value)}
                        >
                          <option value="all">All categories</option>
                          {categories.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </Select>
                      </label>
                    </div>
                    <label>
                      Label / trip
                      <Select
                        aria-label="History label"
                        value={filterLabel}
                        onChange={(e) => setFilterLabel(e.target.value)}
                      >
                        <option value="all">All labels</option>
                        {labelOptions.map((label) => (
                          <option key={label} value={label}>
                            {document.trips.find((t) => t.label === label)
                              ?.name ?? label}
                          </option>
                        ))}
                      </Select>
                    </label>
                    <label>
                      Who traveled
                      <Select
                        aria-label="History traveler"
                        value={filterTraveler}
                        onChange={(event) =>
                          setFilterTraveler(event.target.value)
                        }
                      >
                        <option value="all">All travelers</option>
                        {document.memberNames.map((name, index) => (
                          <option key={index} value={index}>
                            {name}
                          </option>
                        ))}
                      </Select>
                    </label>
                    <p className="muted">
                      Dates, category, labels and Who traveled also filter
                      spending. Who traveled uses each trip’s traveler list,
                      independently of the payer. Person / household filters
                      history involvement only; choose spending responsibility
                      below. Outstanding balances stay unchanged.
                    </p>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => {
                      setFromDate(`${month}-01`);
                      setToDate(
                        `${month}-${new Date(Date.UTC(year, index, 0)).getUTCDate()}`,
                      );
                      setFilterParty('all');
                      setFilterCategory('all');
                      setFilterLabel('all');
                      setFilterTraveler('all');
                    }}
                  >
                    Reset filters
                  </button>
                </details>
              </div>
              {historyView !== 'funds' && fromDate > toDate && (
                <p className="validation" role="alert">
                  From date must not follow To date.
                </p>
              )}
              {common && editor?.type === 'expense' && (
                <ExpenseEditor
                  key={editor.original?.id ?? 'new'}
                  {...common}
                  original={editor.original}
                />
              )}
              {common && editor?.type === 'reverse' && (
                <ReversalEditor {...common} target={editor.target} />
              )}
              <section
                className="panel ledger-history"
                hidden={historyView !== 'entries'}
                aria-label="Expenses, debts and payment history"
              >
                <h3>
                  Expenses, debts &amp; payment history (
                  {document.ledger.length})
                </h3>
                {filterLabel !== 'all' && (
                  <p className="muted">
                    Label:{' '}
                    {document.trips.find((t) => t.label === filterLabel)
                      ?.name ?? filterLabel}{' '}
                    ·{' '}
                    {fromDate === '2000-01-01' && toDate === '2100-12-31'
                      ? 'all dates'
                      : 'selected dates'}
                  </p>
                )}
                {history.length ? (
                  history.map((event) => (
                    <article
                      className={`activity-row ${reversed.has(event.id) ? 'reversed-entry' : ''}`}
                      key={event.id}
                      aria-label={`${event.kind}: ${label(event)}`}
                    >
                      <div className="activity-summary">
                        <strong className="activity-title">
                          {label(event)}
                        </strong>
                        {member ? (
                          <SignedMoney
                            value={memberImpact(event, member, document.ledger)}
                            label="Effect on your net balance"
                          />
                        ) : (
                          <span className="muted">Choose identity</span>
                        )}
                      </div>
                      {event.kind === 'expense' && (
                        <small className="activity-caption">
                          {partyName(document, event.payer)} paid{' '}
                          {money(event.amountMinor)}
                        </small>
                      )}
                      {event.kind === 'settlement' && (
                        <small className="activity-caption">
                          {partyName(document, event.from)} paid{' '}
                          {money(event.amountMinor)}
                        </small>
                      )}
                      {event.kind === 'debt' && (
                        <small className="activity-caption">
                          {partyName(document, event.debtor)} owes{' '}
                          {partyName(document, event.creditor)}{' '}
                          {money(event.amountMinor)} · debt
                        </small>
                      )}
                      {event.kind === 'fund-movement' && (
                        <small className="activity-caption">
                          Moved {money(event.amountMinor)}
                        </small>
                      )}
                      <details className="entry-details">
                        <summary>Details</summary>
                        <div className="entry-detail-content">
                          <p>
                            {event.date}
                            {reversed.has(event.id) ? ' · Reversed' : ''}
                          </p>
                          <p>
                            {event.actor === 'automatic' ? (
                              'Added automatically from recurring plan'
                            ) : (
                              <>
                                Recorded by {partyName(document, event.actor)} ·{' '}
                                {new Date(event.createdAt).toLocaleString()}
                              </>
                            )}
                          </p>
                          {event.kind === 'expense' && (
                            <>
                              <p>
                                Paid from{' '}
                                {event.source === 'household'
                                  ? `${event.fund ?? 'operating'} funds`
                                  : 'personal funds'}
                              </p>
                              <p>
                                {event.category}
                                {event.labels.length
                                  ? ` · ${event.labels.join(' · ')}`
                                  : ''}
                              </p>
                              <p>
                                {event.splitMode === 'equal'
                                  ? 'Equal split'
                                  : event.splitMode === 'percentage'
                                    ? 'Percentage split'
                                    : 'Exact amounts'}{' '}
                                ·{' '}
                                {PARTIES.filter((_, i) => event.shares[i] > 0)
                                  .map(
                                    (p) =>
                                      `${partyName(document, p)} ${money(event.shares[PARTIES.indexOf(p)])}`,
                                  )
                                  .join(' · ')}
                              </p>
                            </>
                          )}
                          {event.kind === 'settlement' && (
                            <>
                              {event.note && <p>{event.note}</p>}
                              {(event.from === 'household' ||
                                event.to === 'household') && (
                                <p>
                                  Household account: {event.fund ?? 'operating'}
                                </p>
                              )}
                              <p>
                                The signed amount shows debt reduction, not
                                income or spending.
                              </p>
                            </>
                          )}
                          {event.kind === 'debt' && (
                            <p>
                              {partyName(document, event.debtor)} owes{' '}
                              {partyName(document, event.creditor)}{' '}
                              {money(event.amountMinor)}. This debt does not
                              count as spending.
                            </p>
                          )}
                          {event.kind === 'fund-movement' && (
                            <p>
                              {event.from} →{' '}
                              {event.to === 'external'
                                ? 'outside tracked funds'
                                : event.to}
                              {' · '}no effect on personal debt
                            </p>
                          )}
                          {event.kind === 'reversal' && <p>{event.reason}</p>}
                          {!reversed.has(event.id) &&
                            event.kind !== 'reversal' && (
                              <div className="entry-actions">
                                {event.kind === 'expense' && (
                                  <button
                                    className="text-button"
                                    disabled={disabled || editor !== null}
                                    onClick={() =>
                                      edit({
                                        type: 'expense',
                                        original: event,
                                      })
                                    }
                                  >
                                    Correct
                                  </button>
                                )}
                                <button
                                  className="text-button"
                                  disabled={disabled || editor !== null}
                                  onClick={() =>
                                    edit({ type: 'reverse', target: event })
                                  }
                                >
                                  Reverse
                                </button>
                              </div>
                            )}
                        </div>
                      </details>
                    </article>
                  ))
                ) : (
                  <p className="empty-copy">No entries in this range.</p>
                )}
              </section>
              <section
                className="panel category-panel"
                aria-label="Spending by category"
                hidden={historyView !== 'spending'}
              >
                <h3>Spending by category</h3>
                <label className="spending-scope">
                  Spending for
                  <Select
                    aria-label="Spending scope"
                    value={spendingScope}
                    onChange={(e) =>
                      setSpendingScope(e.target.value as SpendingScope)
                    }
                  >
                    <option value="total">Total</option>
                    <option value="household">Household</option>
                    {(['a', 'b'] as const).map((p) => (
                      <option key={p} value={p}>
                        {partyName(document, p)}
                      </option>
                    ))}
                  </Select>
                </label>
                <small className="muted">
                  By who bears the cost, regardless of who paid. Date, category
                  and label filters apply.
                </small>
                <span className="sr-only" data-testid="actual-spending-total">
                  {money(total)}
                </span>
                <CategoryPie spending={spending} />
                {!spending.length && (
                  <p className="empty-copy">
                    No expenses for this view and date range.
                  </p>
                )}
              </section>
              <div hidden={historyView !== 'funds'}>{fundActivity}</div>
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
