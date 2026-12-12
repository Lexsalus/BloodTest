// Testy zgodności grup krwi (AB0 i RhD, krwinki czerwone)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GROUPS, canGive, describe } from '../js/data/grupy.js';

const g = (id) => GROUPS.find((x) => x.id === id);
const ids = (list) => list.map((x) => x.id).sort();

test('uniwersalny dawca i biorca krwinek', () => {
  assert.equal(describe(g('0-')).giveTo.length, 8);
  assert.equal(describe(g('AB+')).receiveFrom.length, 8);
  assert.deepEqual(ids(describe(g('0-')).receiveFrom), ['0-']);
});

test('liczba możliwych dawców dla każdej grupy', () => {
  const expected = { '0-': 1, '0+': 2, 'A-': 2, 'A+': 4, 'B-': 2, 'B+': 4, 'AB-': 4, 'AB+': 8 };
  for (const [id, n] of Object.entries(expected)) assert.equal(describe(g(id)).receiveFrom.length, n, id);
});

test('biorca Rh− dostaje tylko krwinki Rh−; dawca bez obcych antygenów AB0', () => {
  for (const r of GROUPS) for (const d of GROUPS) {
    const ok = (!d.a || r.a) && (!d.b || r.b) && (!d.rh || r.rh);
    assert.equal(canGive(d, r), ok, `${d.id} → ${r.id}`);
    if (!r.rh && d.rh) assert.equal(canGive(d, r), false);
  }
});

test('opis antygenów i przeciwciał', () => {
  assert.match(describe(g('A+')).tip, /antygeny A, D \(Rh\)/);
  assert.match(describe(g('A+')).tip, /anty-B/);
  assert.match(describe(g('AB-')).tip, /brak przeciwciał anty-A i anty-B/);
  assert.match(describe(g('0-')).tip, /brak antygenów A, B i D/);
  assert.match(describe(g('A+')).antiDTip, /częściowe D/);
});
