// Cienka warstwa nad IndexedDB. Trzy magazyny: projekty, wersje projektów i własna biblioteka.
let opening;
function db() {
  return (opening ??= new Promise((ok, fail) => {
    const r = indexedDB.open('dolina-kreator', 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore('projects', { keyPath: 'id' });
      r.result.createObjectStore('versions', { keyPath: 'key' }).createIndex('project', 'project');
      r.result.createObjectStore('library', { keyPath: 'id' });
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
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
