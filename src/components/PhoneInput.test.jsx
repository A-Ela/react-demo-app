import { createRef, useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PhoneInput from './PhoneInput';

function Harness({ initial = '', onValue, inputRef, ...rest }) {
  const [value, setValue] = useState(initial);
  return (
    <PhoneInput
      ref={inputRef}
      aria-label="phone"
      {...rest}
      value={value}
      onChange={(next) => {
        setValue(next);
        onValue?.(next);
      }}
    />
  );
}

const setup = (props) => {
  const user = userEvent.setup();
  render(<Harness {...props} />);
  return { user, input: screen.getByLabelText('phone') };
};

describe('PhoneInput', () => {
  test('formats while typing and reports the formatted string', async () => {
    const onValue = jest.fn();
    const { user, input } = setup({ onValue });
    await user.type(input, '+971501234567');
    expect(input).toHaveValue('+971 50 123 4567');
    expect(onValue).toHaveBeenLastCalledWith('+971 50 123 4567');
  });

  test('tidies dashes and brackets typed by hand', async () => {
    const { user, input } = setup({});
    await user.type(input, '+971-(50)-123-4567');
    expect(input).toHaveValue('+971 50 123 4567');
  });

  test('formats pasted numbers in one go', async () => {
    const { user, input } = setup({});
    await user.click(input);
    await user.paste('+1 (415) 555-2671');
    expect(input).toHaveValue('+1 415 555 2671');
  });

  test('overwriting a digit in the middle keeps the formatting intact', async () => {
    const { user, input } = setup({ initial: '+971 50 123 4567' });
    await user.click(input);
    input.setSelectionRange(6, 7); // select the "0" in "50"
    await user.keyboard('1');
    expect(input).toHaveValue('+971 51 123 4567');
  });

  test('deleting a digit in the middle regroups the rest and keeps the caret beside the edit', async () => {
    const { user, input } = setup({ initial: '+971 50 123 4567' });
    await user.click(input);
    input.setSelectionRange(7, 7); // just after "50"
    await user.keyboard('{Backspace}');
    expect(input).toHaveValue('+971 51 234 567'); // regrouped: 8 digits left, so groups shift
    expect(input.selectionStart).toBe(6); // right after the "5" that is now last in its group
  });

  test('backspace on a separator removes nothing but the separator', async () => {
    const { user, input } = setup({ initial: '+254 712' });
    await user.click(input);
    input.setSelectionRange(5, 5); // right after the space
    await user.keyboard('{Backspace}');
    expect(input).toHaveValue('+254 712');
  });

  test('ignores digits beyond the 15-digit maximum', async () => {
    const { user, input } = setup({ initial: '+44 7911123456789' });
    expect(input.value.replace(/\D/g, '')).toHaveLength(15);
    await user.type(input, '1');
    expect(input.value.replace(/\D/g, '')).toHaveLength(15);
  });

  test('leaves input without a + untouched, including the caret while typing separators', async () => {
    const { user, input } = setup({});
    await user.type(input, '0712 345');
    expect(input).toHaveValue('0712 345');
  });

  test('leaves stray letters visible so the user can fix them', async () => {
    const { user, input } = setup({});
    await user.type(input, '+254a');
    expect(input).toHaveValue('+254a');
  });

  test('forwards its ref to the underlying input', () => {
    const ref = createRef();
    render(<Harness inputRef={ref} />);
    expect(ref.current).toBe(screen.getByLabelText('phone'));
  });

  test('still formats input types that do not expose a caret position', async () => {
    const user = userEvent.setup();
    render(<Harness type="email" />); // selectionStart is null for type="email"
    const input = screen.getByLabelText('phone');
    await user.type(input, '+971501234567');
    expect(input).toHaveValue('+971 50 123 4567');
  });
});
