// Cienka warstwa nad IndexedDB: projekty, ich wersje, własna biblioteka i rozgrywki.
let opening;
function db() {
  return (opening ??= new Promise((ok, fail) => {
    const r = indexedDB.open('dolina-kreator', 2);
    r.onupgradeneeded = ({ oldVersion }) => {
      if (oldVersion < 1) {
        r.result.createObjectStore('projects', { keyPath: 'id' });
        r.result.createObjectStore('versions', { keyPath: 'key' }).createIndex('project', 'project');
        r.result.createObjectStore('library', { keyPath: 'id' });
      }
      if (oldVersion < 2) r.result.createObjectStore('plays', { keyPath: 'id' }).createIndex('project', 'project');
    };
    // Inna karta z nowszą wersją chce zmienić bazę. Zwalniamy ją, a przy następnym zapisie otworzymy od nowa.
    r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); opening = null; }; ok(r.result); };
    r.onerror = () => { opening = null; fail(r.error); };
    r.onblocked = () => { opening = null; fail(new Error('Zamknij inne karty z kreatorem i odśwież stronę.')); };
  }));
}
async function run(store, mode, fn) {
  const d = await db();
  return new Promise((ok, fail) => {
    const tx = d.transaction(store, mode);
    const req = fn(tx.objectStore(store));
    tx.oncomplete = () => ok(req?.result);
    tx.onerror = tx.onabort = () => fail(tx.error);
  });
}
export const get = (s, id) => run(s, 'readonly', (o) => o.get(id));
export const all = (s) => run(s, 'readonly', (o) => o.getAll());
export const put = (s, v) => run(s, 'readwrite', (o) => o.put(v));
export const del = (s, id) => run(s, 'readwrite', (o) => o.delete(id));
export const versionsOf = (id) => run('versions', 'readonly', (o) => o.index('project').getAll(id));
export const playsOf = (id) => run('plays', 'readonly', (o) => o.index('project').getAll(id));
