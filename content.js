// content.js

(function() {
  if (window.tabNoteInitialized) return;
  window.tabNoteInitialized = true;

  // --- STATE & CONFIGURATION ---
  const storageKey = `tab_note_v9_final_${window.location.hostname}`;
  const settingsKey = 'tab_note_settings';
  const DOM = {};
  let isMarkedReady = false;
  let isDragging = false, isResizing = false;
  let currentX, currentY, initialX, initialY, startMouseX, startMouseY;
  let startWidth, startHeight;

  // =================================================================
  // == INITIALIZATION & UI CREATION
  // =================================================================

  function init() {
    if (document.getElementById('tab-note-container')) {
      DOM.container.classList.toggle('hidden');
      return;
    }
    
    buildUI();
    cacheDOMElements();
    attachEventListeners();
    
    loadNoteData();
    loadSettings();
    waitForMarked();
  }

  function waitForMarked() {
    if (typeof marked !== 'undefined') {
      isMarkedReady = true;
      marked.setOptions({ breaks: true, gfm: true, smartLists: true });
      if (DOM.viewArea) {
        renderMarkdownInto(DOM.viewArea, DOM.editArea.value);
        makeCheckboxesInteractive();
      }
    } else {
      setTimeout(waitForMarked, 100);
    }
  }

  function buildUI() {
    const container = document.createElement('div');
    container.id = 'tab-note-container';
    container.innerHTML = `
      <div id="tab-note-header">
        <div class="header-controls-left">
          <div class="control-btn btn-hide" title="Minimize Note">
            <svg viewBox="0 0 8 8"><path d="M1 4L7 4" stroke-width="1.2" stroke="currentColor"></path></svg>
          </div>
          <div class="control-btn btn-pin" title="Toggle Pin Mode (Fixed/Absolute)">
            <svg class="icon-locked" viewBox="0 0 8 8"><path d="M6 3.5V2.5C6 1.67 5.33 1 4.5 1S3 1.67 3 2.5V3.5M2 3.5H7V7H2V3.5Z" stroke="currentColor" fill="none"></path></svg>
            <svg class="icon-unlocked" viewBox="0 0 8 8"><path d="M6 3.5V2.5C6 1.67 5.33 1 4.5 1S3 1.67 3 2.5M2 3.5H7V7H2V3.5Z" stroke="currentColor" fill="none"></path></svg>
          </div>
        </div>
        <div class="header-controls-right">
          <div id="btn-copy" class="header-icon-btn" title="Copy Content">
            <svg class="icon-copy" fill="currentColor" viewBox="0 0 16 16"><path d="M13 0H6a2 2 0 0 0-2 2 2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2 2 2 0 0 0 2-2V2a2 2 0 0 0-2-2zM5 4a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4z"/><path d="M2 2a1 1 0 0 1 1-1h4.586a1 1 0 0 1 .707.293l2.414 2.414a1 1 0 0 1 .293.707V6h-1V5a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h1v1H3a2 2 0 0 1-2-2V2z"/></svg>
            <svg class="icon-copied" fill="currentColor" viewBox="0 0 16 16"><path d="M12.736 3.97a.733.733 0 0 1 1.047 0c.286.289.29.756.01 1.05L7.88 12.01a.733.733 0 0 1-1.065.02L3.217 8.384a.757.757 0 0 1 0-1.06.733.733 0 0 1 1.047 0l3.052 3.093 5.4-6.425a.247.247 0 0 1 .02-.022Z"/></svg>
          </div>
          <div id="btn-snap" class="header-icon-btn" title="Snap to Corner">
            <svg fill="currentColor" viewBox="0 0 16 16"><path d="M4.146.146A.5.5 0 0 1 4.5 0h7a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0V1H4.5a.5.5 0 0 1-.354-.146zM1.5 6.5A.5.5 0 0 1 2 6h7v5.5a.5.5 0 0 1-1 0V7H2a.5.5 0 0 1-.5-.5z"/><path d="M4 1.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5v-1zM10 .5a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5h1zM6 13.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5v-1z"/></svg>
          </div>
          <div id="btn-settings" class="header-icon-btn" title="Settings">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
          </div>
        </div>
      </div>
      <div id="tab-note-body">
        <div id="tab-note-content-view"></div>
        <textarea id="tab-note-content-edit" spellcheck="false"></textarea>
      </div>
      <div id="tab-note-settings-panel"></div>
      <div id="tab-note-resizer"></div>
    `;
    document.body.appendChild(container);
  }

  function cacheDOMElements() {
    const c = document.getElementById('tab-note-container');
    DOM.container = c; DOM.header = c.querySelector('#tab-note-header'); DOM.resizer = c.querySelector('#tab-note-resizer');
    DOM.hideBtn = c.querySelector('.btn-hide'); DOM.pinBtn = c.querySelector('.btn-pin'); DOM.snapBtn = c.querySelector('#btn-snap');
    DOM.copyBtn = c.querySelector('#btn-copy'); DOM.settingsBtn = c.querySelector('#btn-settings');
    DOM.body = c.querySelector('#tab-note-body'); DOM.editArea = c.querySelector('#tab-note-content-edit');
    DOM.viewArea = c.querySelector('#tab-note-content-view'); DOM.settingsPanel = c.querySelector('#tab-note-settings-panel');
  }

  function attachEventListeners() {
    DOM.header.addEventListener('mousedown', onDragStart);
    DOM.resizer.addEventListener('mousedown', onResizeStart);
    DOM.hideBtn.addEventListener('click', () => DOM.container.classList.add('hidden'));
    DOM.pinBtn.addEventListener('click', togglePin);
    DOM.snapBtn.addEventListener('click', snapToCorner);
    DOM.copyBtn.addEventListener('click', copyContent);
    DOM.settingsBtn.addEventListener('click', toggleSettingsPanel);
    DOM.viewArea.addEventListener('click', handleViewAreaClick);
    DOM.editArea.addEventListener('blur', switchToViewMode);
    DOM.editArea.addEventListener('input', saveNoteData);
    chrome.storage.onChanged.addListener((changes, areaName) => {
      handleSyncStorageChange(changes, areaName).catch((error) => {
        console.error('Cloud sync update failed:', error);
        reportSyncStatus(`Cloud sync update failed: ${error.message}`);
      });
    });
  }

  // =================================================================
  // == UI ACTIONS & INTERACTIONS
  // =================================================================

  function escapeHtml(text) {
    return text.replace(/[&<>"']/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
  }

  function renderMarkdownInto(target, text) {
    const markdown = String(text || '');
    const html = isMarkedReady ? marked.parse(markdown) : escapeHtml(markdown).replace(/\n/g, '<br>');
    const template = document.createElement('template');
    template.innerHTML = html;
    const allowedTags = new Set([
      'A', 'BLOCKQUOTE', 'BR', 'CODE', 'DEL', 'EM', 'H1', 'H2', 'H3', 'H4',
      'H5', 'H6', 'HR', 'INPUT', 'LI', 'OL', 'P', 'PRE', 'S', 'STRONG',
      'TABLE', 'TBODY', 'TD', 'TH', 'THEAD', 'TR', 'UL'
    ]);

    template.content.querySelectorAll('*').forEach((element) => {
      if (!allowedTags.has(element.tagName)) {
        element.replaceWith(document.createTextNode(element.textContent || ''));
        return;
      }
      Array.from(element.attributes).forEach(({ name, value }) => {
        const keepClass = name === 'class' &&
          value.split(/\s+/).every((token) => ['task-list-item', 'contains-task-list'].includes(token));
        const keepInputAttribute = element.tagName === 'INPUT' &&
          ['type', 'checked', 'disabled'].includes(name) &&
          (name !== 'type' || value === 'checkbox');
        const keepTitle = name === 'title';
        const keepSafeLink = element.tagName === 'A' && name === 'href' &&
          isSafeLink(value);
        if (!keepClass && !keepInputAttribute && !keepTitle && !keepSafeLink) {
          element.removeAttribute(name);
        }
      });
      if (element.tagName === 'INPUT' && element.getAttribute('type') !== 'checkbox') {
        element.remove();
      }
    });
    target.replaceChildren(template.content);
  }

  function isSafeLink(value) {
    try {
      return ['http:', 'https:', 'mailto:'].includes(new URL(value, location.href).protocol);
    } catch {
      return false;
    }
  }

  function switchToEditMode() { DOM.viewArea.style.display = 'none'; DOM.editArea.style.display = 'block'; DOM.editArea.focus(); const end = DOM.editArea.value.length; DOM.editArea.setSelectionRange(end, end); }
  function switchToViewMode() { renderMarkdownInto(DOM.viewArea, DOM.editArea.value); makeCheckboxesInteractive(); DOM.editArea.style.display = 'none'; DOM.viewArea.style.display = 'block'; saveNoteData.flush(); }
  function snapToCorner() { const noteWidth = DOM.container.offsetWidth; const margin = 20; currentX = window.innerWidth - noteWidth - margin; currentY = margin; DOM.container.style.transition = 'transform 0.3s cubic-bezier(0.25, 1, 0.5, 1)'; DOM.container.style.transform = `translate(${currentX}px, ${currentY}px)`; setTimeout(() => { DOM.container.style.transition = ''; }, 300); updatePinStatus(true); saveNoteData(); }
  
  function copyContent() {
    navigator.clipboard.writeText(DOM.editArea.value).then(() => {
      const copyIcon = DOM.copyBtn.querySelector('.icon-copy');
      const copiedIcon = DOM.copyBtn.querySelector('.icon-copied');
      copyIcon.style.display = 'none';
      copiedIcon.style.display = 'block';
      setTimeout(() => {
        copyIcon.style.display = 'block';
        copiedIcon.style.display = 'none';
      }, 2000);
    });
  }

  // =================================================================
  // == INTERACTIVE CHECKBOX LOGIC
  // =================================================================
  
  function handleViewAreaClick(event) {
    if (event.target.tagName === 'INPUT' && event.target.type === 'checkbox') {
      updateTaskState(event.target);
    } else {
      switchToEditMode();
    }
  }

  function makeCheckboxesInteractive() {
    DOM.viewArea.querySelectorAll('input[type="checkbox"]').forEach(box => box.disabled = false);
  }
  
  function updateTaskState(clickedCheckbox) {
    const allCheckboxes = Array.from(DOM.viewArea.querySelectorAll('input[type="checkbox"]'));
    const clickedIndex = allCheckboxes.indexOf(clickedCheckbox);
    
    let rawText = DOM.editArea.value;
    let taskIndex = -1;

    const updatedText = rawText.replace(/- \[[ x]\]/g, (match) => {
      taskIndex++;
      if (taskIndex === clickedIndex) {
        return clickedCheckbox.checked ? '- [x]' : '- [ ]';
      }
      return match;
    });

    DOM.editArea.value = updatedText;
    saveNoteData();
  }

  // =================================================================
  // == HIGH-PERFORMANCE MOVEMENT & RESIZING
  // =================================================================
  
  function onDragStart(e) { if (e.target.closest('.control-btn') || e.target.closest('.header-icon-btn')) return; e.preventDefault(); isDragging = true; initialX = currentX; initialY = currentY; startMouseX = e.clientX; startMouseY = e.clientY; DOM.container.classList.add('is-dragging'); document.addEventListener('mousemove', onDragMove); document.addEventListener('mouseup', onDragEnd); }
  function onDragMove(e) { if (!isDragging) return; const dx = e.clientX - startMouseX; const dy = e.clientY - startMouseY; currentX = initialX + dx; currentY = initialY + dy; DOM.container.style.transform = `translate(${currentX}px, ${currentY}px)`; }
  function onDragEnd() { isDragging = false; DOM.container.classList.remove('is-dragging'); document.removeEventListener('mousemove', onDragMove); document.removeEventListener('mouseup', onDragEnd); saveNoteData(); }
  function onResizeStart(e) { e.preventDefault(); isResizing = true; startMouseX = e.clientX; startMouseY = e.clientY; startWidth = DOM.container.offsetWidth; startHeight = DOM.container.offsetHeight; DOM.container.classList.add('is-dragging'); document.addEventListener('mousemove', onResizeMove); document.addEventListener('mouseup', onResizeEnd); }
  function onResizeMove(e) { if (!isResizing) return; const dw = e.clientX - startMouseX; const dh = e.clientY - startMouseY; DOM.container.style.width = `${startWidth + dw}px`; DOM.container.style.height = `${startHeight + dh}px`; }
  function onResizeEnd() { isResizing = false; DOM.container.classList.remove('is-dragging'); document.removeEventListener('mousemove', onResizeMove); document.removeEventListener('mouseup', onResizeEnd); saveNoteData(); }

  // =================================================================
  // == DATA & SETTINGS MANAGEMENT
  // =================================================================

  async function loadNoteData() {
    const settingsData = await chrome.storage.local.get(settingsKey);
    if (settingsData[settingsKey]?.cloudSyncEnabled) await pullSyncedNotes();
    const data = await chrome.storage.local.get(storageKey);
    const noteData = TabNoteData.normalizeNote(data[storageKey]) || {};
    currentX = noteData.x ?? 60; currentY = noteData.y ?? 60;
    const width = noteData.width || '350px'; const height = noteData.height || '400px';
    const isPinned = noteData.isPinned !== false;
    DOM.container.style.transform = `translate(${currentX}px, ${currentY}px)`;
    DOM.container.style.width = width; DOM.container.style.height = height;
    const settings = (await chrome.storage.local.get(settingsKey))[settingsKey] || {};
    let defaultContent = "### TabNote Pro\n\n- [ ] Make an awesome extension\n- [x] Add interactive checkboxes\n- Click to edit!";
    if (settings.template) defaultContent = settings.template;
    DOM.editArea.value = noteData.content || defaultContent;
    switchToViewMode();
    updatePinStatus(isPinned);
  }

  const saveNoteData = debounce(async () => {
    if (!DOM.container || DOM.container.classList.contains('hidden')) return;
    const data = { content: DOM.editArea.value, x: currentX, y: currentY, width: DOM.container.style.width, height: DOM.container.style.height, isPinned: !DOM.pinBtn.classList.contains('is-unpinned') };
    await chrome.storage.local.set({ [storageKey]: data });
    const settings = (await chrome.storage.local.get(settingsKey))[settingsKey];
    if (settings?.cloudSyncEnabled) {
      try {
        await syncNotesToCloud({ [storageKey]: data });
      } catch (error) {
        reportSyncStatus(`Saved locally; cloud sync failed: ${error.message}`);
      }
    }
  }, 300);
  
  // =================================================================
  // == HELPERS & SETTINGS
  // =================================================================
  
  function togglePin() { const isPinned = DOM.pinBtn.classList.contains('is-unpinned'); updatePinStatus(isPinned); saveNoteData(); }
  function updatePinStatus(shouldBePinned) { if (shouldBePinned) { DOM.pinBtn.classList.remove('is-unpinned'); DOM.container.style.position = 'fixed'; } else { DOM.pinBtn.classList.add('is-unpinned'); DOM.container.style.position = 'absolute'; } }
  function debounce(func, wait) { let timeout; const debounced = (...args) => { clearTimeout(timeout); timeout = setTimeout(() => func.apply(this, args), wait); }; debounced.flush = () => { clearTimeout(timeout); func.apply(this, []); }; return debounced; }
  function normalizeSettings(settings = {}) {
    const fontSize = Number(settings.fontSize);
    const opacity = Number(settings.opacity);
    return {
      fontSize: Number.isFinite(fontSize) ? Math.min(24, Math.max(10, fontSize)) : 14,
      opacity: Number.isFinite(opacity) ? Math.min(1, Math.max(0.2, opacity)) : 0.95,
      template: typeof settings.template === 'string' ? settings.template.slice(0, 10000) : '',
      theme: ['dark', 'light', 'ocean'].includes(settings.theme) ? settings.theme : 'dark',
      cloudSyncEnabled: settings.cloudSyncEnabled === true
    };
  }

  async function loadSettings() {
    const data = await chrome.storage.local.get(settingsKey);
    applySettings(normalizeSettings(data[settingsKey]));
  }

  function applySettings(settings) {
    DOM.body.style.fontSize = `${settings.fontSize}px`;
    DOM.container.dataset.theme = settings.theme;
    DOM.container.style.setProperty('--tab-note-opacity', settings.opacity);
  }
  async function toggleSettingsPanel() { const isHidden = DOM.settingsPanel.style.display === 'none' || DOM.settingsPanel.style.display === ''; if (isHidden) { switchToViewMode(); DOM.body.style.display = 'none'; DOM.settingsPanel.style.display = 'flex'; await renderSettingsPanel(); } else { DOM.settingsPanel.style.display = 'none'; DOM.body.style.display = 'block'; } }
  async function renderSettingsPanel() {
    const data = await chrome.storage.local.get(settingsKey);
    const settings = normalizeSettings(data[settingsKey]);
    DOM.settingsPanel.innerHTML = `
      <div class="settings-section">
        <h3>Appearance</h3>
        <div class="settings-control"><span class="settings-label">Font Size</span><input type="range" id="font-size-slider" min="10" max="24"><span id="font-size-value"></span></div>
        <div class="settings-control"><span class="settings-label">Opacity</span><input type="range" id="opacity-slider" min="0.2" max="1" step="0.05"><span id="opacity-value"></span></div>
        <label class="settings-label" for="theme-select">Theme</label>
        <select id="theme-select"><option value="dark">Dark</option><option value="light">Light</option><option value="ocean">Ocean</option></select>
        <label class="settings-label"><input id="cloud-sync-toggle" type="checkbox"> Sync notes with this Chrome profile</label>
        <span class="settings-label">Optional. Chrome sync has storage limits; notes stay local if a note exceeds them.</span>
        <span id="cloud-sync-status" role="status"></span>
      </div>
      <div class="settings-section">
        <h3>Default Template</h3>
        <textarea id="template-input" placeholder="e.g., # To-Do\n\n- [ ] Task 1"></textarea>
        <button id="save-template-btn" class="settings-button">Save Template</button>
      </div>
      <div class="settings-section">
        <h3>All Notes</h3>
        <input type="text" id="all-notes-search" placeholder="Search notes...">
        <div id="all-notes-list">Loading...</div>
      </div>
      <div class="settings-section">
        <h3>Backup</h3>
        <button id="export-notes-btn" class="settings-button">Export Notes (JSON)</button>
        <button id="import-notes-btn" class="settings-button">Import Notes (JSON)</button>
        <input id="import-notes-file" type="file" accept="application/json,.json" hidden>
        <span id="backup-status" role="status"></span>
      </div>`;

    const fontSizeSlider = DOM.settingsPanel.querySelector('#font-size-slider');
    const opacitySlider = DOM.settingsPanel.querySelector('#opacity-slider');
    const themeSelect = DOM.settingsPanel.querySelector('#theme-select');
    const templateInput = DOM.settingsPanel.querySelector('#template-input');
    fontSizeSlider.value = settings.fontSize;
    opacitySlider.value = settings.opacity;
    themeSelect.value = settings.theme;
    DOM.settingsPanel.querySelector('#cloud-sync-toggle').checked = settings.cloudSyncEnabled;
    templateInput.value = settings.template;
    DOM.settingsPanel.querySelector('#font-size-value').textContent = `${settings.fontSize}px`;
    DOM.settingsPanel.querySelector('#opacity-value').textContent = `${Math.round(settings.opacity * 100)}%`;

    fontSizeSlider.addEventListener('input', () => {
      DOM.settingsPanel.querySelector('#font-size-value').textContent = `${fontSizeSlider.value}px`;
      saveAndApplySettings({ fontSize: fontSizeSlider.value });
    });
    opacitySlider.addEventListener('input', () => {
      DOM.settingsPanel.querySelector('#opacity-value').textContent = `${Math.round(opacitySlider.value * 100)}%`;
      saveAndApplySettings({ opacity: opacitySlider.value });
    });
    themeSelect.addEventListener('change', () => saveAndApplySettings({ theme: themeSelect.value }));
    const syncToggle = DOM.settingsPanel.querySelector('#cloud-sync-toggle');
    syncToggle.addEventListener('change', async () => {
      syncToggle.disabled = true;
      try {
        if (syncToggle.checked) {
          await enableCloudSync();
          reportSyncStatus('Cloud sync enabled for this Chrome profile.');
        } else {
          await disableCloudSync();
          reportSyncStatus('Cloud copies removed; this device keeps its local notes.');
        }
      } catch (error) {
        syncToggle.checked = !syncToggle.checked;
        reportSyncStatus(error.message);
      } finally {
        syncToggle.disabled = false;
      }
    });

    const saveTemplateBtn = DOM.settingsPanel.querySelector('#save-template-btn');
    saveTemplateBtn.addEventListener('click', () => {
      saveAndApplySettings({ template: templateInput.value });
      saveTemplateBtn.textContent = 'Saved ✓';
      setTimeout(() => { saveTemplateBtn.textContent = 'Save Template'; }, 2000);
    });
    DOM.settingsPanel.querySelector('#all-notes-search').addEventListener('input', (event) => {
      renderAllNotesList(event.target.value.toLowerCase());
    });
    DOM.settingsPanel.querySelector('#export-notes-btn').addEventListener('click', exportNotes);
    const importInput = DOM.settingsPanel.querySelector('#import-notes-file');
    DOM.settingsPanel.querySelector('#import-notes-btn').addEventListener('click', () => importInput.click());
    importInput.addEventListener('change', importNotes);
    await renderAllNotesList();
  }

  async function saveAndApplySettings(newSetting) {
    const data = await chrome.storage.local.get(settingsKey);
    const settings = normalizeSettings({ ...data[settingsKey], ...newSetting });
    await chrome.storage.local.set({ [settingsKey]: settings });
    applySettings(settings);
  }

  async function syncNotesToCloud(notes) {
    const existing = await chrome.storage.sync.get(null);
    const updates = {};
    for (const [noteKey, rawNote] of Object.entries(notes)) {
      if (!TabNoteData.isNoteKey(noteKey)) continue;
      const note = TabNoteData.normalizeNote(rawNote);
      if (!note || !TabNoteData.syncEntryFits(noteKey, note)) {
        throw new Error('A note is too large for Chrome sync. It remains saved locally.');
      }
      const syncKey = TabNoteData.syncKeyForNote(noteKey);
      if (existing[syncKey]?.key && existing[syncKey].key !== noteKey) {
        throw new Error('A Chrome sync key collision was detected.');
      }
      updates[syncKey] = { key: noteKey, note };
    }

    const combined = { ...existing, ...updates };
    if (new TextEncoder().encode(JSON.stringify(combined)).length > 90 * 1024) {
      throw new Error('Chrome sync storage is full. Notes remain saved locally.');
    }
    await chrome.storage.sync.set(updates);
  }

  async function enableCloudSync() {
    const localData = await chrome.storage.local.get(null);
    const notes = Object.fromEntries(
      Object.entries(localData).filter(([key]) => TabNoteData.isNoteKey(key))
    );
    await syncNotesToCloud(notes);
    await saveAndApplySettings({ cloudSyncEnabled: true });
    await pullSyncedNotes();
  }

  async function disableCloudSync() {
    const currentSettings = (await chrome.storage.local.get(settingsKey))[settingsKey];
    await saveAndApplySettings({ cloudSyncEnabled: false });
    const syncData = await chrome.storage.sync.get(null);
    const keys = Object.keys(syncData).filter((key) => key.startsWith(TabNoteData.syncPrefix));
    try {
      if (keys.length) await chrome.storage.sync.remove(keys);
    } catch (error) {
      await saveAndApplySettings({ cloudSyncEnabled: currentSettings?.cloudSyncEnabled === true });
      throw error;
    }
  }

  async function pullSyncedNotes() {
    const syncData = await chrome.storage.sync.get(null);
    const notes = {};
    for (const [syncKey, entry] of Object.entries(syncData)) {
      if (
        !syncKey.startsWith(TabNoteData.syncPrefix) ||
        !TabNoteData.isNoteKey(entry?.key) ||
        TabNoteData.syncKeyForNote(entry.key) !== syncKey
      ) continue;
      const note = TabNoteData.normalizeNote(entry.note);
      if (note) notes[entry.key] = note;
    }
    if (Object.keys(notes).length) await chrome.storage.local.set(notes);
  }

  async function handleSyncStorageChange(changes, areaName) {
    if (areaName !== 'sync') return;
    const settings = (await chrome.storage.local.get(settingsKey))[settingsKey];
    if (!settings?.cloudSyncEnabled) return;

    for (const [syncKey, change] of Object.entries(changes)) {
      const entry = change.newValue;
      if (!syncKey.startsWith(TabNoteData.syncPrefix)) continue;
      if (!entry && TabNoteData.isNoteKey(change.oldValue?.key)) {
        await chrome.storage.local.remove(change.oldValue.key);
        if (change.oldValue.key === storageKey) DOM.container.classList.add('hidden');
        if (DOM.settingsPanel.style.display === 'flex') await renderAllNotesList();
        continue;
      }
      if (!TabNoteData.isNoteKey(entry?.key) || TabNoteData.syncKeyForNote(entry.key) !== syncKey) continue;
      const note = TabNoteData.normalizeNote(entry.note);
      if (!note) continue;
      await chrome.storage.local.set({ [entry.key]: note });
      if (entry.key === storageKey) {
        currentX = note.x;
        currentY = note.y;
        DOM.container.style.width = note.width;
        DOM.container.style.height = note.height;
        DOM.container.style.transform = `translate(${currentX}px, ${currentY}px)`;
        DOM.editArea.value = note.content;
        renderMarkdownInto(DOM.viewArea, note.content);
        makeCheckboxesInteractive();
      }
      if (DOM.settingsPanel.style.display === 'flex') await renderAllNotesList();
    }
  }

  function reportSyncStatus(message) {
    const status = DOM.settingsPanel?.querySelector('#cloud-sync-status');
    if (status) status.textContent = message;
  }

  async function exportNotes() {
    const storage = await chrome.storage.local.get(null);
    const blob = new Blob([TabNoteData.exportNotes(storage)], { type: 'application/json' });
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = 'tabnote-backup.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
  }

  async function importNotes(event) {
    const input = event.currentTarget;
    const status = DOM.settingsPanel.querySelector('#backup-status');
    try {
      const file = input.files?.[0];
      if (!file) return;
      const imported = TabNoteData.parseBackup(await file.text());
      await chrome.storage.local.set(imported);
      const settings = (await chrome.storage.local.get(settingsKey))[settingsKey];
      if (settings?.cloudSyncEnabled) await syncNotesToCloud(imported);
      const currentNote = imported[storageKey];
      if (currentNote) {
        DOM.editArea.value = currentNote.content;
        renderMarkdownInto(DOM.viewArea, currentNote.content);
        makeCheckboxesInteractive();
      }
      status.textContent = 'Notes imported.';
      await renderAllNotesList();
    } catch (error) {
      status.textContent = error.message;
    } finally {
      input.value = '';
    }
  }

  async function renderAllNotesList(searchTerm = '') {
    const listContainer = DOM.settingsPanel.querySelector('#all-notes-list');
    const settings = (await chrome.storage.local.get(settingsKey))[settingsKey];
    if (settings?.cloudSyncEnabled) await pullSyncedNotes();
    const allData = await chrome.storage.local.get(null);
    listContainer.replaceChildren();
    let count = 0;
    for (const [key, noteData] of Object.entries(allData)) {
      if (!TabNoteData.isNoteKey(key) || typeof noteData?.content !== 'string') continue;
      const hostname = key.substring('tab_note_v9_final_'.length);
      const url = `https://${hostname}`;
      if (
        searchTerm &&
        !noteData.content.toLowerCase().includes(searchTerm) &&
        !url.toLowerCase().includes(searchTerm)
      ) continue;

      const item = document.createElement('div');
      item.className = 'note-list-item';
      item.dataset.key = key;
      item.dataset.url = url;
      const info = document.createElement('div');
      info.className = 'info';
      const urlLabel = document.createElement('span');
      urlLabel.className = 'url';
      urlLabel.textContent = url;
      const snippet = document.createElement('span');
      snippet.className = 'snippet';
      snippet.textContent = `${noteData.content.substring(0, 40).replace(/\n/g, ' ')}...`;
      info.append(urlLabel, snippet);
      const actions = document.createElement('div');
      actions.className = 'actions';
      const goButton = document.createElement('button');
      goButton.className = 'btn-goto';
      goButton.title = 'Go to Tab';
      goButton.textContent = '➔';
      goButton.addEventListener('click', () => chrome.runtime.sendMessage({ action: 'open_tab', url }));
      const deleteButton = document.createElement('button');
      deleteButton.className = 'btn-delete';
      deleteButton.title = 'Delete Note';
      deleteButton.textContent = '🗑️';
      deleteButton.addEventListener('click', async () => {
        if (!confirm(`Delete note for ${url}?`)) return;
        await chrome.storage.local.remove(key);
        const currentSettings = (await chrome.storage.local.get(settingsKey))[settingsKey];
        if (currentSettings?.cloudSyncEnabled) {
          await chrome.storage.sync.remove(TabNoteData.syncKeyForNote(key));
        }
        item.remove();
      });
      actions.append(goButton, deleteButton);
      item.append(info, actions);
      listContainer.appendChild(item);
      count++;
    }
    if (!count) listContainer.textContent = 'No notes found.';
  }
  
  // =================================================================
  // == MESSAGE LISTENER (ENTRY POINT)
  // =================================================================

  chrome.runtime.onMessage.addListener((request) => {
    if (request.action === "toggle_note") init();
  });

})();