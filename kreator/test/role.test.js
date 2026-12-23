import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleProject } from '../src/data/sample.js';
import { newProject, make } from '../src/model/schema.js';
import { beings } from '../src/model/edit.js';
import { roleCard } from '../src/model/role.js';

const p = sampleProject(), by = (n) => beings(p).find((o) => o.name.startsWith(n));
test('każda postać z przykładu ma co grać', () => {
  for (const o of beings(p)) { const c = roleCard(p, o.id); assert.ok(c.scenes.length || c.trials.length, o.name); }
});
test('rola nie zdradza tajemnic pozostałych postaci', () => {
  for (const o of beings(p)) { const text = JSON.stringify(roleCard(p, o.id)); for (const x of beings(p)) if (x !== o && x.secret) assert.ok(!text.includes(x.secret), `${o.name} zna tajemnicę: ${x.name}`); assert.ok(!text.includes('"guilty"')); }
});
test('Kamyk dostaje rozmowę, zadanie przy moście i finał, z miejscem według dom/ogród', () => {
  const c = roleCard(p, by('Kamyk').id); assert.deepEqual(c.scenes.map((s) => s.kind), ['talk', 'task', 'finale']);
  assert.match(c.scenes[1].cue, /Po scenie/); assert.equal(c.trials.length, 1); assert.ok(c.trials[0].answers.some((a) => a.right));
  const out = c.homes[0].real; assert.notEqual(roleCard({ ...p, venue: p.venue === 'home' ? 'out' : 'home' }, by('Kamyk').id).homes[0].real, out);
});
test('rozmowa zaczyna się od zwykłego początku, a postać wie, co dać dzieciom', () => {
  const c = roleCard(p, by('Nela').id); assert.equal(c.talk[0].when, 'Na początku rozmowy.'); assert.match(c.talk[1].when, /^Gdy: /);
  assert.deepEqual(c.talk[0].options.find((r) => r.kids === 'A widziałaś go?').gives, ['Chusteczka']); assert.ok(c.walk.length > 1);
});
test('przeciwnik ma swoje spotkanie, a pusta postać nic nie psuje', () => {
  assert.ok(roleCard(p, by('Skarpetnik').id).foe.intents.length); const q = newProject(), c = make.chars(); q.chars.push(c);
  assert.deepEqual(roleCard(q, c.id).scenes, []); assert.equal(roleCard(q, 'nie ma'), null);
});
