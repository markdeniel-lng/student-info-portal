import { useEffect } from 'react';

/** Sets the browser tab title for each page (helps screen-reader and tab navigation). */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | SorSU Student Portal`;
  }, [title]);
}
