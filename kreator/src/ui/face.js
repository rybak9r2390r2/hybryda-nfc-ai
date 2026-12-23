// Rysunek postaci składany z części. Zwraca tekst SVG, bo używa go też mapa i później wydruk.
export const SHAPES = {
  cat: 'Kot', owl: 'Sowa', wolf: 'Wilk', fox: 'Lis', dragon: 'Smok', golem: 'Golem', goblin: 'Goblin', badger: 'Borsuk', rabbit: 'Królik',
  bear: 'Niedźwiedź', cloud: 'Chmura', ghost: 'Duch', blot: 'Kleks', robot: 'Budzik', human: 'Człowiek',
};
export const HATS = { none: 'Bez czapki', beret: 'Beret', crown: 'Korona', wizard: 'Kapelusz maga', admiral: 'Kapelusz admirała', cap: 'Czapka', bow: 'Kokarda', glasses: 'Okulary' };
const INK = '#241d47';

function mix(hex, to, t) {
  const n = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = n(hex), b = n(to);
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
const both = (g) => `${g}<g transform="translate(120) scale(-1 1)">${g}</g>`;

export function faceSvg(look, size = 48) {
  const c = /^#[0-9a-f]{6}$/i.test(look?.color) ? look.color : '#8f7bea';
  const s = SHAPES[look?.shape] ? look.shape : 'cat', hat = look?.hat;
  const d = mix(c, INK, 0.38), l = mix(c, '#ffffff', 0.58);
  const oval = (rx, ry, y) => `<ellipse cx="60" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/><path d="M60 ${y + ry}A${rx} ${ry} 0 0 0 ${60 + rx * 0.87} ${y - ry * 0.5}Q${60 + rx * 0.84} ${y + ry * 0.62} 60 ${y + ry}" fill="${d}" opacity=".42"/>`;
  const back = {
    cat: both(`<path d="M20 52L20 12L50 32Z" fill="${c}"/><path d="M27 40L27 24L40 33Z" fill="#ffb3b3"/>`),
    wolf: both(`<path d="M22 54L14 6L52 32Z" fill="${d}"/><path d="M26 42L22 20L40 33Z" fill="${l}"/>`),
    fox: both(`<path d="M18 56L16 4L54 32Z" fill="${c}"/><path d="M16 4L17 24L33 16Z" fill="${INK}"/><path d="M26 42L24 27L42 34Z" fill="${l}"/>`),
    goblin: both(`<path d="M28 60Q4 52 0 30Q22 32 38 44Z" fill="${c}"/><path d="M26 54Q12 48 8 36Q20 38 32 47Z" fill="${d}"/>`),
    dragon: both(`<path d="M34 36Q20 24 26 4Q42 14 48 30Z" fill="#ffc93c"/><path d="M20 72Q4 68 2 52Q14 54 24 60Z" fill="${d}"/>`),
    owl: both(`<path d="M22 46L18 14L52 30Z" fill="${d}"/>`),
    golem: '<path d="M48 28L52 8L66 12L72 28Z" fill="#62c98b"/><path d="M62 14Q74 4 80 14Q72 20 62 14" fill="#8ce0aa"/>',
    badger: both(`<circle cx="28" cy="34" r="12" fill="${d}"/><circle cx="28" cy="34" r="6" fill="${l}"/>`),
    bear: both(`<circle cx="26" cy="36" r="15" fill="${c}"/><circle cx="26" cy="36" r="8" fill="${l}"/>`),
    rabbit: both(`<path d="M44 40Q26 20 34 2Q50 4 54 36Z" fill="${c}"/><path d="M45 32Q36 18 38 9Q46 14 50 32Z" fill="#ffb3b3"/>`),
    robot: both(`<circle cx="34" cy="24" r="14" fill="#ffc93c"/><path d="M36 100L26 114" stroke="${d}" stroke-width="8" stroke-linecap="round"/>`),
    human: `<path d="M16 66Q12 22 60 20T104 66L96 92H24Z" fill="${c}"/>`,
  }[s] || '';
  const head = {
    golem: `<path d="M22 40L40 26L84 28L100 46L98 92L78 107L36 105L20 88Z" fill="${c}"/><path d="M84 28L100 46L98 92L78 107L82 62Z" fill="${d}" opacity=".5"/><path d="M30 44L44 38M34 96L48 99" stroke="${l}" stroke-width="4" stroke-linecap="round"/>`,
    cloud: `<path d="M28 96A22 22 0 0 1 20 54A24 24 0 0 1 52 30A28 28 0 0 1 98 50A24 24 0 0 1 94 96Z" fill="${c}"/><path d="M28 96A22 22 0 0 1 12 82Q60 92 112 72A24 24 0 0 1 94 96Z" fill="${d}" opacity=".35"/>`,
    ghost: `<path d="M20 110V62A40 40 0 0 1 100 62V110L87 99L73 110L60 99L47 110L33 99Z" fill="${c}"/><path d="M84 30A40 40 0 0 1 100 62V110L87 99Z" fill="${d}" opacity=".3"/>`,
    blot: `<path d="M58 22Q78 12 84 32Q108 34 98 56Q118 74 96 84Q92 110 70 100Q52 116 42 98Q14 100 24 76Q4 60 26 48Q30 24 58 22Z" fill="${c}"/><circle cx="106" cy="104" r="6" fill="${c}"/><circle cx="14" cy="26" r="5" fill="${c}"/>`,
    robot: `<circle cx="60" cy="66" r="42" fill="${c}"/><circle cx="60" cy="66" r="33" fill="#fffdf4"/><path d="M60 36V41M60 91V96M30 66H35M85 66H90" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
    human: '<ellipse cx="60" cy="68" rx="35" ry="37" fill="#f6c9a4"/>' + `<path d="M24 62Q24 26 62 26Q96 28 96 62Q78 58 70 42Q54 60 24 62Z" fill="${c}"/>`,
  }[s] || oval(44, 41, 66);
  const mask = s === 'fox' ? both('<path d="M17 70Q34 66 44 74Q54 82 60 84V107Q24 104 17 70Z" fill="#fff6e6"/>') : s === 'badger' ? both('<path d="M34 30Q50 40 48 78Q30 84 24 60Q24 40 34 30Z" fill="#fff"/><path d="M40 34Q50 50 47 72Q34 72 33 56Z" fill="#241d47" opacity=".8"/>') : '';
  const eyes = s === 'owl' ? both(`<circle cx="42" cy="58" r="18" fill="#fff"/><circle cx="44" cy="59" r="8" fill="${INK}"/><circle cx="47" cy="56" r="3" fill="#fff"/>`)
    : both(`<circle cx="43" cy="60" r="7.5" fill="${s === 'badger' ? '#fff' : INK}"/><circle cx="${s === 'badger' ? 44 : 46}" cy="${s === 'badger' ? 60 : 57}" r="${s === 'badger' ? 4 : 2.8}" fill="${s === 'badger' ? INK : '#fff'}"/>`);
  const smile = `<path d="M48 84Q60 95 72 84" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  const mouth = {
    owl: '<path d="M52 72H68L60 86Z" fill="#ff9f1c"/>',
    goblin: `<ellipse cx="60" cy="72" rx="9" ry="7" fill="${d}"/><path d="M42 84Q60 98 78 84" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M50 88L54 79L58 90Z" fill="#fff"/>`,
    fox: `<path d="M52 80H68L60 89Z" fill="${INK}"/><path d="M49 93Q56 97 60 90Q64 97 71 93" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
    golem: `<path d="M46 84H74" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
    ghost: `<ellipse cx="60" cy="82" rx="7" ry="9" fill="${INK}"/>`, cloud: `<path d="M48 84Q60 76 72 84" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
    blot: smile, human: smile, robot: `<path d="M48 80H72" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M60 66L74 52" stroke="#e4572e" stroke-width="4" stroke-linecap="round"/>`,
  }[s] || `<ellipse cx="60" cy="81" rx="21" ry="14" fill="${l}"/><path d="M54 75H66L60 81Z" fill="${INK}"/><path d="M50 86Q56 91 60 84Q64 91 70 86" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  const top = {
    beret: '<path d="M28 34Q32 6 66 9Q100 11 94 33Q62 23 28 34" fill="#5a4bb8"/><circle cx="66" cy="8" r="5" fill="#ffc93c"/>',
    crown: '<path d="M34 34L30 8L46 20L60 4L74 20L90 8L86 34Z" fill="#ffc93c"/><path d="M34 34L33 27H87L86 34Z" fill="#e89b1c"/><circle cx="60" cy="24" r="4" fill="#e0416b"/>',
    wizard: '<path d="M40 30L66 -2L82 30Z" fill="#4b3fa0"/><ellipse cx="60" cy="31" rx="42" ry="7" fill="#2b2458"/><path d="M62 12L65 18L71 19L66 23L67 29L62 26L57 29L58 23L53 19L59 18Z" fill="#ffc93c"/>',
    admiral: '<path d="M10 34Q34 -4 60 6Q86 -4 110 34Q60 18 10 34Z" fill="#2b2458"/><path d="M14 32Q60 15 106 32" fill="none" stroke="#ffc93c" stroke-width="4"/><circle cx="60" cy="15" r="6" fill="#ffc93c"/>',
    cap: '<path d="M28 36Q28 8 60 8T92 36Z" fill="#e4572e"/><path d="M60 36Q96 28 116 40Q90 44 60 40Z" fill="#b8391a"/>',
    bow: '<path d="M60 22L36 8V36ZM60 22L84 8V36Z" fill="#f0508a"/><circle cx="60" cy="22" r="6" fill="#c42f66"/>',
    glasses: both('<circle cx="42" cy="60" r="15" fill="#ffffff44" stroke="#241d47" stroke-width="4"/>') + '<path d="M56 58Q60 54 64 58" fill="none" stroke="#241d47" stroke-width="4"/>',
  }[hat] || '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 -4 120 124" aria-hidden="true">${back}${head}${mask}${eyes}${mouth}${top}</svg>`;
}
