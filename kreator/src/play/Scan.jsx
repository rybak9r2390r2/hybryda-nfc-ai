// Rozpoznanie miejsca: kod QR z aparatu, naklejka NFC albo krótki kod wpisany ręcznie.
import { useEffect, useRef, useState } from 'preact/hooks';
import jsQR from 'jsqr';
import { readMark } from '../model/code.js';
import { Icon } from '../ui/icons.jsx';

export function Scan({ p, onPlace, onClose }) {
  const video = useRef(), [text, setText] = useState(''), [info, setInfo] = useState('Uruchamiam aparat…'), [cam, setCam] = useState(true);
  const found = useRef(false);
  const got = (t) => { const o = readMark(p, t); if (o && !found.current) { found.current = true; navigator.vibrate?.(80); onPlace(o); } return !!o; };
  useEffect(() => {
    let stream, raf, last = 0, gone = false;
    const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
    const look = (now) => {
      if (gone) return;
      raf = requestAnimationFrame(look);
      const v = video.current; if (!v?.videoWidth || now - last < 180) return;
      last = now; const k = Math.min(1, 640 / v.videoWidth); c.width = v.videoWidth * k; c.height = v.videoHeight * k; g.drawImage(v, 0, 0, c.width, c.height);
      const r = jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'dontInvert' });
      if (r?.data && !got(r.data)) setInfo('Ten kod nie należy do tej przygody.');
    };
    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) { setCam(false); setInfo('Aparat działa tylko przy bezpiecznym połączeniu (HTTPS). Wpisz krótki kod spod obrazka.'); return; }
      try { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); if (gone) return s.getTracks().forEach((t) => t.stop()); stream = s; video.current.srcObject = s; await video.current.play(); setInfo('Skieruj aparat na kod.'); raf = requestAnimationFrame(look); } catch { if (!gone) { setCam(false); setInfo('Nie udało się włączyć aparatu. Wpisz krótki kod spod obrazka.'); } }
    })();
    const stop = new AbortController();
    if ('NDEFReader' in window) { const n = new window.NDEFReader(); n.onreading = (e) => { for (const r of e.message.records) if (r.recordType === 'text') got(new TextDecoder(r.encoding || 'utf-8').decode(r.data)); }; n.scan({ signal: stop.signal }).catch(() => {}); }
    return () => { gone = true; cancelAnimationFrame(raf); stop.abort(); stream?.getTracks().forEach((t) => t.stop()); };
  }, []);
  const send = (e) => { e.preventDefault(); if (!got(text)) setInfo('Nie znam takiego kodu. Sprawdź litery.'); };
  return <div class="scan stack" role="dialog" aria-label="Skanowanie miejsca"><div class="row between"><h2>Zeskanuj miejsce</h2><button type="button" aria-label="Zamknij skaner" onClick={onClose}><Icon k="x" /></button></div>
    {cam && <video ref={video} muted playsinline />}<p role="status">{info}</p>
    <form class="row nowrap" onSubmit={send}><input type="text" aria-label="Krótki kod" placeholder="Krótki kod, np. 4F2A" autocapitalize="characters" autocomplete="off" value={text} onInput={(e) => setText(e.target.value)} /><button type="submit" class="primary">Sprawdź</button></form></div>;
}
