import { useEffect } from 'react';

const APP_NAME = 'React Demo App';

/** Keeps the browser tab title in step with the current page. */
export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${APP_NAME}` : APP_NAME;
  }, [title]);
}
