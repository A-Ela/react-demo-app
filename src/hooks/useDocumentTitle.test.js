import { renderHook } from '@testing-library/react';
import useDocumentTitle from './useDocumentTitle';

describe('useDocumentTitle', () => {
  test('prefixes the page title with the app name', () => {
    renderHook(() => useDocumentTitle('Users'));
    expect(document.title).toBe('Users · React Demo App');
  });
  test('falls back to the app name when there is no title', () => {
    renderHook(() => useDocumentTitle(''));
    expect(document.title).toBe('React Demo App');
  });
  test('updates when the title changes', () => {
    const { rerender } = renderHook(({ t }) => useDocumentTitle(t), { initialProps: { t: 'A' } });
    rerender({ t: 'B' });
    expect(document.title).toBe('B · React Demo App');
  });
});
