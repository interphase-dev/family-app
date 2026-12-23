import {
  useLayoutEffect,
  useRef,
  useState,
  type InputHTMLAttributes,
} from 'react';
import { formatMoneyInput, moneyInputSymbols } from './money-input';

export function MoneyInput({
  value,
  onValueChange,
  ...props
}: Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange' | 'type' | 'inputMode'
> & {
  value: string;
  onValueChange: (value: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [caret, setCaret] = useState<{ position: number } | null>(null);
  const { decimal, group } = moneyInputSymbols();
  useLayoutEffect(() => {
    if (caret !== null && document.activeElement === input.current)
      input.current?.setSelectionRange(caret.position, caret.position);
  }, [value, caret]);
  return (
    <input
      {...props}
      ref={input}
      type="text"
      inputMode="decimal"
      maxLength={props.maxLength ?? 32}
      value={value}
      placeholder={props.placeholder ?? `0${decimal}00`}
      onChange={(event) => {
        let raw = event.currentTarget.value;
        const position = event.currentTarget.selectionStart ?? raw.length;
        const change = event.nativeEvent as InputEvent;
        const editing =
          change.data?.length === 1 || change.inputType?.startsWith('delete');
        // Physical keyboards may send either decimal key, regardless of locale.
        if (
          change.data?.length === 1 &&
          /[.,]/.test(change.data) &&
          change.data !== decimal
        )
          raw = raw.slice(0, position - 1) + decimal + raw.slice(position);
        const formatted = formatMoneyInput(raw, undefined, editing);
        const logicalPosition =
          raw.slice(0, position).split(group).join('').length +
          (raw.startsWith(decimal) ? 1 : 0);
        let nextCaret = position;
        if (formatted !== raw) {
          nextCaret = 0;
          let count = 0;
          while (nextCaret < formatted.length && count < logicalPosition)
            if (formatted[nextCaret++] !== group) count++;
        }
        if (
          change.inputType === 'deleteContentForward' &&
          formatted[nextCaret] === group
        )
          nextCaret++;
        setCaret({ position: nextCaret });
        onValueChange(formatted);
      }}
    />
  );
}
