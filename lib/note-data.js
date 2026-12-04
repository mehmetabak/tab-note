(function (root) {
  const NOTE_PREFIX = 'tab_note_v9_final_';
  const SYNC_PREFIX = 'tab_note_sync_v1_';
  const MAX_NOTE_LENGTH = 1024 * 1024;
  const MAX_BACKUP_LENGTH = 10 * 1024 * 1024;

  function isNoteKey(key) {
    if (typeof key !== 'string' || !key.startsWith(NOTE_PREFIX)) return false;
    const hostname = key.slice(NOTE_PREFIX.length);
    if (!hostname || /[^a-z0-9.-]/i.test(hostname)) return false;
    try {
      return new URL(`https://${hostname}`).hostname === hostname;
    } catch {
      return false;
    }
  }

  function normalizeNote(note) {
    if (!note || typeof note !== 'object' || Array.isArray(note)) return null;
    if (typeof note.content !== 'string' || note.content.length > MAX_NOTE_LENGTH) return null;

    const dimension = (value, min, fallback) => {
      const match = typeof value === 'string' && value.match(/^(\d+(?:\.\d+)?)px$/);
      const parsed = match ? Number(match[1]) : NaN;
      return `${Number.isFinite(parsed) ? Math.min(2000, Math.max(min, parsed)) : fallback}px`;
    };
    const coordinate = (value) => (
      Number.isFinite(value) ? Math.min(10000, Math.max(-10000, value)) : 60
    );

    return {
      content: note.content,
      x: coordinate(note.x),
      y: coordinate(note.y),
      width: dimension(note.width, 280, 350),
      height: dimension(note.height, 250, 400),
      isPinned: note.isPinned !== false
    };
  }

  function exportNotes(storage) {
    const notes = Object.entries(storage || {})
      .filter(([key]) => isNoteKey(key))
      .map(([key, note]) => ({ key, note: normalizeNote(note) }))
      .filter((entry) => entry.note);
    return JSON.stringify({ format: 'tabnote-backup', version: 1, notes }, null, 2);
  }

  function parseBackup(value) {
    if (typeof value !== 'string' || value.length > MAX_BACKUP_LENGTH) {
      throw new Error('Backup file is too large or invalid.');
    }
    let backup;
    try {
      backup = JSON.parse(value);
    } catch {
      throw new Error('Backup file is not valid JSON.');
    }
    if (
      backup?.format !== 'tabnote-backup' ||
      backup.version !== 1 ||
      !Array.isArray(backup.notes) ||
      backup.notes.length > 5000
    ) {
      throw new Error('Unsupported TabNote backup format.');
    }

    const notes = {};
    for (const entry of backup.notes) {
      if (!isNoteKey(entry?.key)) throw new Error('Backup contains an invalid note key.');
      const note = normalizeNote(entry.note);
      if (!note) throw new Error('Backup contains invalid note data.');
      notes[entry.key] = note;
    }
    return notes;
  }

  function syncKeyForNote(noteKey) {
    if (!isNoteKey(noteKey)) throw new Error('Invalid note key.');
    const hostname = noteKey.slice(NOTE_PREFIX.length);
    let hash = 2166136261;
    for (let index = 0; index < hostname.length; index++) {
      hash ^= hostname.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return `${SYNC_PREFIX}${(hash >>> 0).toString(16)}`;
  }

  function syncEntryFits(noteKey, note, maxBytes = 8192) {
    const key = syncKeyForNote(noteKey);
    const payload = JSON.stringify({
      key: noteKey,
      note: normalizeNote(note)
    });
    return new TextEncoder().encode(`${key}${payload}`).length <= maxBytes;
  }

  async function syncNotes(storageArea, notes, maxTotalBytes = 90 * 1024) {
    const existing = await storageArea.get(null);
    const updates = {};
    for (const [noteKey, rawNote] of Object.entries(notes)) {
      if (!isNoteKey(noteKey)) continue;
      const note = normalizeNote(rawNote);
      if (!note || !syncEntryFits(noteKey, note)) {
        throw new Error('A note is too large for Chrome sync. It remains saved locally.');
      }
      const syncKey = syncKeyForNote(noteKey);
      if (existing[syncKey]?.key && existing[syncKey].key !== noteKey) {
        throw new Error('A Chrome sync key collision was detected.');
      }
      updates[syncKey] = { key: noteKey, note };
    }

    const combined = { ...existing, ...updates };
    if (new TextEncoder().encode(JSON.stringify(combined)).length > maxTotalBytes) {
      throw new Error('Chrome sync storage is full. Notes remain saved locally.');
    }
    if (Object.keys(updates).length) await storageArea.set(updates);
  }

  function readSyncedNotes(syncData) {
    const notes = {};
    for (const [syncKey, entry] of Object.entries(syncData || {})) {
      if (
        !syncKey.startsWith(SYNC_PREFIX) ||
        !isNoteKey(entry?.key) ||
        syncKeyForNote(entry.key) !== syncKey
      ) continue;
      const note = normalizeNote(entry.note);
      if (note) notes[entry.key] = note;
    }
    return notes;
  }

  root.TabNoteData = {
    exportNotes,
    parseBackup,
    isNoteKey,
    normalizeNote,
    syncKeyForNote,
    syncEntryFits,
    syncNotes,
    readSyncedNotes,
    syncPrefix: SYNC_PREFIX
  };
})(globalThis);
