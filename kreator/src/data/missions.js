// Tajne misje na karteczki. Żadna nie każe kłamać w ważnych sprawach, oddalać się ani chować przed opiekunem.
export const MISSIONS = [
  'Trzy razy powiedz „ogórek” tak, by nikt nie zapytał dlaczego.', 'Spraw, żeby ktoś dorosły powiedział „o rany”.',
  'Przybij piątkę każdemu, także jednemu drzewu.', 'Mów „dzień dobry” do trzech rzeczy, które nie odpowiadają.',
  'Przez całą przygodę salutuj, gdy ktoś powie „skarpetka”.', 'Opowiedz komuś coś bardzo zwykłego bardzo tajemniczym głosem.',
  'Znajdź kamyk, który wygląda na mądrego, i zapytaj go o radę.', 'Pochwal każdego za coś innego.',
  'Dwa razy wtrąć do rozmowy słowo „hipopotam”.', 'Naucz kogoś swojego tajnego uścisku dłoni.',
  'Raz idź tak, jakby podłoga była z galarety.', 'Niech ktoś zanuci melodię, którą zaczniesz.',
];
export function dealMissions(own, n, rnd = Math.random) {
  const pool = [...(own.some((x) => x.trim()) ? own.filter((x) => x.trim()) : MISSIONS)], out = [];
  for (let i = 0; i < n; i++) out.push(pool.length ? pool.splice(Math.floor(rnd() * pool.length), 1)[0] : '');
  return out;
}
