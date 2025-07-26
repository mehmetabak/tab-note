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
        DOM.viewArea.innerHTML = renderMarkdown(DOM.editArea.value);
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
  }

  // =================================================================
  // == UI ACTIONS & INTERACTIONS
  // =================================================================

  function renderMarkdown(text) { if (isMarkedReady) return marked.parse(text); return text.replace(/</g, "<").replace(/>/g, ">"); }
  function switchToEditMode() { DOM.viewArea.style.display = 'none'; DOM.editArea.style.display = 'block'; DOM.editArea.focus(); const end = DOM.editArea.value.length; DOM.editArea.setSelectionRange(end, end); }
  function switchToViewMode() { DOM.viewArea.innerHTML = renderMarkdown(DOM.editArea.value); makeCheckboxesInteractive(); DOM.editArea.style.display = 'none'; DOM.viewArea.style.display = 'block'; saveNoteData.flush(); }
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
    const data = await chrome.storage.local.get(storageKey);
    const noteData = data[storageKey] || {};
    currentX = noteData.x || 60; currentY = noteData.y || 60;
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
  }, 300);
  
  // =================================================================
  // == HELPERS & SETTINGS
  // =================================================================
  
  function togglePin() { const isPinned = DOM.pinBtn.classList.contains('is-unpinned'); updatePinStatus(isPinned); saveNoteData(); }
  function updatePinStatus(shouldBePinned) { if (shouldBePinned) { DOM.pinBtn.classList.remove('is-unpinned'); DOM.container.style.position = 'fixed'; } else { DOM.pinBtn.classList.add('is-unpinned'); DOM.container.style.position = 'absolute'; } }
  function debounce(func, wait) { let timeout; const debounced = (...args) => { clearTimeout(timeout); timeout = setTimeout(() => func.apply(this, args), wait); }; debounced.flush = () => { clearTimeout(timeout); func.apply(this, []); }; return debounced; }
  async function loadSettings() { const data = await chrome.storage.local.get(settingsKey); const settings = data[settingsKey] || { fontSize: 14, opacity: 0.95 }; applySettings(settings); }
  function applySettings(settings) { DOM.body.style.fontSize = `${settings.fontSize}px`; DOM.container.style.backgroundColor = `rgba(40, 40, 40, ${settings.opacity})`; }
  async function toggleSettingsPanel() { const isHidden = DOM.settingsPanel.style.display === 'none' || DOM.settingsPanel.style.display === ''; if (isHidden) { switchToViewMode(); DOM.body.style.display = 'none'; DOM.settingsPanel.style.display = 'flex'; await renderSettingsPanel(); } else { DOM.settingsPanel.style.display = 'none'; DOM.body.style.display = 'block'; } }
  async function renderSettingsPanel() { const data = await chrome.storage.local.get(settingsKey); const settings = data[settingsKey] || { fontSize: 14, opacity: 0.95, template: '' }; DOM.settingsPanel.innerHTML = `<div class="settings-section"><h3>Appearance</h3><div class="settings-control"><span class="settings-label">Font Size</span><input type="range" id="font-size-slider" min="10" max="24" value="${settings.fontSize}"><span id="font-size-value">${settings.fontSize}px</span></div><div class="settings-control"><span class="settings-label">Opacity</span><input type="range" id="opacity-slider" min="0.2" max="1" step="0.05" value="${settings.opacity}"><span id="opacity-value">${Math.round(settings.opacity * 100)}%</span></div></div><div class="settings-section"><h3>Default Template</h3><textarea id="template-input" placeholder="e.g., # To-Do\n\n- [ ] Task 1">${settings.template}</textarea><button id="save-template-btn" class="settings-button">Save Template</button></div><div class="settings-section"><h3>All Notes</h3><input type="text" id="all-notes-search" placeholder="Search notes..."><div id="all-notes-list">Loading...</div></div>`; const fontSizeSlider = DOM.settingsPanel.querySelector('#font-size-slider'); fontSizeSlider.addEventListener('input', () => { DOM.settingsPanel.querySelector('#font-size-value').textContent = `${fontSizeSlider.value}px`; saveAndApplySettings({ fontSize: fontSizeSlider.value }); }); const opacitySlider = DOM.settingsPanel.querySelector('#opacity-slider'); opacitySlider.addEventListener('input', () => { DOM.settingsPanel.querySelector('#opacity-value').textContent = `${Math.round(opacitySlider.value * 100)}%`; saveAndApplySettings({ opacity: opacitySlider.value }); }); const saveTemplateBtn = DOM.settingsPanel.querySelector('#save-template-btn'); saveTemplateBtn.addEventListener('click', () => { const template = DOM.settingsPanel.querySelector('#template-input').value; saveAndApplySettings({ template: template }); saveTemplateBtn.textContent = 'Saved ✓'; setTimeout(() => { saveTemplateBtn.textContent = 'Save Template'; }, 2000); }); await renderAllNotesList(); DOM.settingsPanel.querySelector('#all-notes-search').addEventListener('input', (e) => { renderAllNotesList(e.target.value.toLowerCase()); }); }
  async function saveAndApplySettings(newSetting) { const data = await chrome.storage.local.get(settingsKey); let settings = data[settingsKey] || { fontSize: 14, opacity: 0.95, template: '' }; settings = { ...settings, ...newSetting }; await chrome.storage.local.set({ [settingsKey]: settings }); applySettings(settings); }
  async function renderAllNotesList(searchTerm = '') { const listContainer = DOM.settingsPanel.querySelector('#all-notes-list'); listContainer.innerHTML = 'Loading...'; const allData = await chrome.storage.local.get(null); let noteItems = ''; for (const key in allData) { if (key.startsWith('tab_note_v9_final_')) { const noteData = allData[key]; const url = `https://${key.substring('tab_note_v9_final_'.length)}`; if (searchTerm && !noteData.content.toLowerCase().includes(searchTerm) && !url.toLowerCase().includes(searchTerm)) continue; noteItems += `<div class="note-list-item" data-key="${key}" data-url="${url}"><div class="info"><span class="url">${url}</span><span class="snippet">${noteData.content.substring(0, 40).replace(/\n/g, ' ')}...</span></div><div class="actions"><button class="btn-goto" title="Go to Tab">➔</button><button class="btn-delete" title="Delete Note">🗑️</button></div></div>`; } } listContainer.innerHTML = noteItems || 'No notes found.'; listContainer.querySelectorAll('.btn-goto').forEach(btn => btn.addEventListener('click', (e) => chrome.runtime.sendMessage({ action: 'open_tab', url: e.currentTarget.closest('.note-list-item').dataset.url }))); listContainer.querySelectorAll('.btn-delete').forEach(btn => btn.addEventListener('click', async (e) => { const item = e.currentTarget.closest('.note-list-item'); if (confirm(`Delete note for ${item.dataset.url}?`)) { await chrome.storage.local.remove(item.dataset.key); item.remove(); } })); }
  
  // =================================================================
  // == MESSAGE LISTENER (ENTRY POINT)
  // =================================================================

  chrome.runtime.onMessage.addListener((request) => {
    if (request.action === "toggle_note") init();
  });

})();