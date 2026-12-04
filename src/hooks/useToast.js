import { useState, useCallback, useRef } from 'react';

export function useToast() {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const toast = useCallback((msg, type = 'info') => {
    // Contador en lugar de Date.now(): dos avisos en el mismo milisegundo
    // generaban ids (keys de React) repetidos.
    const id = ++nextId.current;
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  return { toasts, toast };
}
