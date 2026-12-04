const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require.resolve('../lib/note-data.js'), 'utf8');
const context = vm.createContext({ URL, TextEncoder });
vm.runInContext(source, context);
const { exportNotes, parseBackup, syncEntryFits, syncKeyForNote } = context.TabNoteData;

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
