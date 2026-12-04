'use client';

import { useEffect, useState } from 'react';

export default function Toast() {
  const [msg, setMsg] = useState('');
  const [show, setShow] = useState(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const on = (e: Event) => {
      setMsg((e as CustomEvent<string>).detail);
      setShow(true);
      clearTimeout(t);
      t = setTimeout(() => setShow(false), 1800);
    };
    window.addEventListener('app:toast', on);
    return () => {
      window.removeEventListener('app:toast', on);
      clearTimeout(t);
    };
  }, []);
  return (
    <div className={`toast${show ? ' show' : ''}`} role="status" aria-live="polite">
      {msg}
    </div>
  );
}
