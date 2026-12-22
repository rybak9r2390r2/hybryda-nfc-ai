// Jeden czytnik, jeden aktywny gest. Logika naliczania energii zostaje w Pythonie.
const HOLD_MS = 400;
const box = document.getElementById("cards");
let cardSet = 0, gesture = null, locked = false;
function begin(el, slot, pointer) {
  if (gesture || locked || forestMode) return;
  const item = gesture = {el, slot, pointer, start:performance.now()};
  el.classList.add("down");
  item.timer = setTimeout(() => {
    item.hold = true;
    post({type:"card_hold_start", slot});
  }, HOLD_MS);
}
function finish(cancel = false) {
  if (!gesture) return;
  const {el, slot, start, timer, hold} = gesture;
  gesture = null;
  clearTimeout(timer);
  el.classList.remove("down");
  if (cancel) {
    if (hold) post({type:"card_cancel", slot});
  } else if (hold) {
    post({type:"card_hold_end", slot, duration_ms:Math.round(performance.now()-start)});
  } else {
    post({type:"card_tap", slot});
  }
}
function previewCharge(m) {
  const item = gesture;
  if (!item || item.slot !== m.card.slot) return;
  function tick() {
    if (gesture !== item || currentScene !== m.scene_id) return;
    const gain = Math.floor((performance.now()-item.start)/100) * m.per_100ms;
    draw({...m, charge:Math.min(100, m.charge+gain)});
    if (m.charge+gain < 100) requestAnimationFrame(tick);
  }
  tick();
}
function buildCards(list) {
  finish(true);
  box.replaceChildren();
  cardSet = Object.keys(list).length;
  box.dataset.count = cardSet;
  for (const [id, c] of Object.entries(list)) {
    const el = document.createElement("button"), slot = +id;
    el.type = "button";
    el.className = "card";
    el.style.setProperty("--tone", c.color);
    el.textContent = c.name;
    const label = document.createElement("small");
    label.textContent = "Slot " + slot;
    el.prepend(emblem(slot));
    el.dataset.slot = slot;
    el.append(label);
    el.onpointerdown = e => {
      if (e.button || !e.isPrimary || gesture || locked) return;
      el.setPointerCapture(e.pointerId);
      begin(el, slot, e.pointerId);
    };
    el.onpointerup = e => {
      if (gesture?.pointer === e.pointerId) {
        const r = el.getBoundingClientRect();
        finish(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom);
      }
    };
    el.onpointercancel = el.onlostpointercapture = e => {
      if (gesture?.pointer === e.pointerId) finish(true);
    };
    el.onkeydown = e => {
      if (e.key===" " || e.key==="Enter") {
        e.preventDefault();
        if (!e.repeat) begin(el,slot,"key");
      }
    };
    el.onkeyup = e => {
      if (gesture?.el===el && (e.key===" " || e.key==="Enter")) finish();
    };
    el.onblur = () => { if (gesture?.el===el) finish(true); };
    box.append(el);
  }
}
window.addEventListener("blur",()=>finish(true));
window.addEventListener("keydown",e=>{ if(e.key==="Escape") finish(true); });
buildCards(CARDS);
