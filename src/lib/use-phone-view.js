import { useEffect, useState } from 'react';

// Match the phone-only CSS adjustments; tablets retain kiosk behavior.
export function usePhoneView() {
  const [phone, setPhone] = useState(() => window.matchMedia('(max-width: 600px)').matches);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 600px)');
    const update = () => setPhone(query.matches);
    query.addEventListener('change', update);
    update();
    return () => query.removeEventListener('change', update);
  }, []);
  return phone;
}
