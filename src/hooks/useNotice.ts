import { useCallback, useState } from 'react';

export function useNotice() {
  const [notice, setNotice] = useState('');

  const showNotice = useCallback((text: string, ms = 1200) => {
    setNotice(text);
    window.setTimeout(() => {
      setNotice((curr) => (curr === text ? '' : curr));
    }, ms);
  }, []);

  return { notice, setNotice, showNotice };
}
