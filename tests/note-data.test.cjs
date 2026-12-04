const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require.resolve('../lib/note-data.js'), 'utf8');
const context = vm.createContext({ URL, TextEncoder });
vm.runInContext(source, context);
const {
  exportNotes,
  parseBackup,
  readSyncedNotes,
  syncEntryFits,
  syncKeyForNote,
  syncNotes
} = context.TabNoteData;

test('exports only valid note records and normalizes dimensions', () => {
  const exported = JSON.parse(exportNotes({
    ['tab_note_v9_final_example.com']: {
      content: '# Hello',
      width: '99999px',
      height: 'bad',
      x: 25,
      isPinned: false
    },
    tab_note_settings: { template: 'not a note' }
  }));

  assert.equal(exported.notes.length, 1);
  assert.equal(exported.notes[0].note.width, '2000px');
  assert.equal(exported.notes[0].note.height, '400px');
  assert.equal(exported.notes[0].note.isPinned, false);
});

test('imports supported backup data without allowing arbitrary storage keys', () => {
  const backup = JSON.stringify({
    format: 'tabnote-backup',
    version: 1,
    notes: [{
      key: 'tab_note_v9_final_example.com',
      note: { content: 'Note', x: 10, y: 20 }
    }]
  });

  assert.equal(
    parseBackup(backup)['tab_note_v9_final_example.com'].content,
    'Note'
  );
  assert.throws(() => parseBackup(JSON.stringify({
    format: 'tabnote-backup',
    version: 1,
    notes: [{ key: 'tab_note_settings', note: { content: 'overwrite' } }]
  })));
});

test('rejects malformed, oversized, and unsupported backups', () => {
  assert.throws(() => parseBackup('not json'));
  assert.throws(() => parseBackup(JSON.stringify({ format: 'other', version: 1, notes: [] })));
  assert.throws(() => parseBackup(JSON.stringify({
    format: 'tabnote-backup',
    version: 1,
    notes: [{ key: 'tab_note_v9_final_example.com', note: { content: 3 } }]
  })));
});

test('creates stable sync keys and enforces the per-item storage limit', () => {
  const noteKey = 'tab_note_v9_final_example.com';
  assert.equal(syncKeyForNote(noteKey), syncKeyForNote(noteKey));
  assert.equal(syncEntryFits(noteKey, { content: 'small note' }), true);
  assert.equal(syncEntryFits(noteKey, { content: 'x'.repeat(9000) }), false);
  assert.throws(() => syncKeyForNote('tab_note_settings'));
});

test('syncs valid notes and reads only matching note records', async () => {
  const data = {};
  const storage = {
    get: async () => data,
    set: async (updates) => Object.assign(data, updates)
  };
  const noteKey = 'tab_note_v9_final_example.com';
  await syncNotes(storage, { [noteKey]: { content: 'Shared note' } });

  assert.equal(Object.keys(readSyncedNotes(data)).length, 1);
  assert.equal(readSyncedNotes(data)[noteKey].content, 'Shared note');
  assert.equal(Object.keys(readSyncedNotes({
    unexpected: { key: noteKey, note: { content: 'x' } }
  })).length, 0);
});

test('does not partially sync when per-item or total quotas are exceeded', async () => {
  const data = {};
  const storage = {
    get: async () => data,
    set: async (updates) => Object.assign(data, updates)
  };
  const noteKey = 'tab_note_v9_final_example.com';

  await assert.rejects(() => syncNotes(storage, {
    [noteKey]: { content: 'x'.repeat(9000) }
  }), /too large/);
  await assert.rejects(() => syncNotes(storage, {
    [noteKey]: { content: 'small' }
  }, 1), /storage is full/);
  assert.deepEqual(data, {});
});
