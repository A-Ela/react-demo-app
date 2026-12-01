import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { caretAfter, countSignificant, formatPhoneInput } from '../utils/phone';

/**
 * A text input that reformats the phone number as it is typed or pasted.
 * `onChange` receives the formatted string (not the event). The caret stays next to
 * the digit being edited, so fixing a digit in the middle doesn't throw it to the end.
 */
const PhoneInput = forwardRef(function PhoneInput({ value, onChange, ...props }, ref) {
  const inputRef = useRef(null);
  const pendingCaret = useRef(null);
  useImperativeHandle(ref, () => inputRef.current);

  useLayoutEffect(() => {
    if (pendingCaret.current !== null) {
      inputRef.current.setSelectionRange(pendingCaret.current, pendingCaret.current);
      pendingCaret.current = null;
    }
  }, [value]);

  const handleChange = (event) => {
    const input = event.target;
    const raw = input.value;
    const formatted = formatPhoneInput(raw);

    // Nothing was rewritten, so the browser's caret is already right. Some input types
    // (email, number) have no caret to manage and throw if asked to move it.
    if (formatted !== raw && input.selectionStart !== null) {
      const digitsBeforeCaret = countSignificant(raw.slice(0, input.selectionStart));
      const caret = caretAfter(formatted, digitsBeforeCaret);
      if (formatted === value) {
        // React won't re-render for an unchanged value, so restore the caret ourselves.
        queueMicrotask(() => input.setSelectionRange(caret, caret));
      } else {
        pendingCaret.current = caret;
      }
    }
    onChange(formatted);
  };

  return <input ref={inputRef} {...props} value={value} onChange={handleChange} />;
});

export default PhoneInput;
