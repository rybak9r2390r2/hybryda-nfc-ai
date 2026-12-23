// Dostęp do GPS i ekranu telefonu. Położenie jest używane tylko na bieżąco i nigdzie się nie zapisuje.
import { useEffect, useState } from 'preact/hooks';

export const secure = () => window.isSecureContext;
export function useLive() {
  const [geo, setGeo] = useState({ on: false });
  useEffect(() => {
    if (!geo.on) return;
    const id = navigator.geolocation.watchPosition(
      ({ coords }) => setGeo((g) => ({ ...g, pos: [coords.latitude, coords.longitude], accuracy: coords.accuracy, error: '' })),
      (e) => setGeo((g) => (e.code === 1 ? { on: false, error: 'Telefon nie pozwolił na GPS. Zmienisz to w ustawieniach strony w przeglądarce.' } : { ...g, error: 'Szukam sygnału GPS…' })),
      { enableHighAccuracy: true, maximumAge: 4000, timeout: 20000 });
    return () => navigator.geolocation.clearWatch(id);
  }, [geo.on]);
  useEffect(() => {
    let lock, gone = false;
    const hold = async () => { if (document.hidden) return; try { const l = await navigator.wakeLock?.request('screen'); if (gone) l?.release(); else lock = l; } catch { /* bateria oszczędzana */ } };
    hold(); document.addEventListener('visibilitychange', hold);
    return () => { gone = true; document.removeEventListener('visibilitychange', hold); lock?.release().catch(() => {}); };
  }, []);
  const toggle = () => {
    if (geo.on) return setGeo({ on: false });
    if (!secure() || !navigator.geolocation) return setGeo({ on: false, error: 'GPS działa tylko przy bezpiecznym połączeniu (HTTPS). Zaliczaj miejsca ręcznie.' });
    setGeo({ on: true, error: 'Szukam sygnału GPS…' });
  };
  return { ...geo, toggle };
}
