// The native select remains the form's source of truth; IRONLOG renders its own picker.
export function initIronSelects(root = document) {
  const enhanced = new WeakMap();
  let active = null;
  let serial = 0;
  const make = (tag, cls, value) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const button = (cls, value) => {
    const node = make('button', cls, value);
    node.type = 'button';
    return node;
  };
  const normalize = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr');
  const labelFor = select => select.getAttribute('aria-label') ||
    Array.from(select.labels || [], label => label.textContent.trim()).filter(Boolean).join(' ') || 'Choisir une option';
  const disabled = option => option.disabled || (option.parentElement?.tagName === 'OPTGROUP' && option.parentElement.disabled);
  function sync(select) {
    const state = enhanced.get(select);
    if (!state) return;
    state.label.textContent = select.selectedOptions[0]?.textContent.trim() || 'Choisir une option';
    state.trigger.disabled = select.matches(':disabled');
    state.trigger.setAttribute('aria-label', labelFor(select) + ' : ' + state.label.textContent);
    state.trigger.classList.toggle('is-placeholder', !select.value);
  }
  function close(restore = true) {
    const picker = active;
    if (!picker) return;
    active = null;
    picker.trigger.setAttribute('aria-expanded', 'false');
    picker.dialog.close();
    picker.dialog.remove();
    document.body.classList.remove('iron-picker-open');
    window.visualViewport?.removeEventListener('resize', picker.resize);
    window.visualViewport?.removeEventListener('scroll', picker.resize);
    if (restore && picker.trigger.isConnected && !picker.trigger.disabled) picker.trigger.focus({preventScroll: true});
  }
  function open(select) {
    const state = enhanced.get(select);
    if (!state || select.matches(':disabled')) return;
    close(false);
    const dialog = make('dialog', 'iron-picker');
    const title = make('h2', 'iron-picker-title', labelFor(select));
    title.id = 'iron-picker-title-' + (++serial);
    dialog.setAttribute('aria-labelledby', title.id);
    const handle = make('div', 'iron-picker-handle');
    handle.setAttribute('aria-hidden', 'true');
    const head = make('header', 'iron-picker-head');
    const closeButton = button('iron-picker-close', '×');
    closeButton.setAttribute('aria-label', 'Fermer la liste');
    closeButton.autofocus = true;
    closeButton.addEventListener('click', () => close());
    head.append(title, closeButton);
    const list = make('div', 'iron-picker-list');
    list.setAttribute('role', 'group');
    list.setAttribute('aria-label', 'Options disponibles');
    dialog.append(handle, head);
    const options = Array.from(select.options);
    let search = null;
    let visibleButtons = [];
    if (options.length >= 8) {
      const field = make('div', 'iron-picker-search');
      const icon = make('span', 'iron-picker-search-icon', '⌕');
      icon.setAttribute('aria-hidden', 'true');
      search = make('input', 'iron-picker-query');
      search.type = 'search';
      search.placeholder = 'Rechercher…';
      search.setAttribute('aria-label', 'Rechercher une option');
      search.autocomplete = 'off';
      field.append(icon, search);
      dialog.append(field);
      search.addEventListener('input', populate);
    }
    dialog.append(list);
    function choose(index) {
      const option = select.options[index];
      if (!option || disabled(option) || select.matches(':disabled')) return;
      const changed = select.selectedIndex !== index;
      select.selectedIndex = index;
      sync(select);
      close();
      if (changed) {
        select.dispatchEvent(new Event('input', {bubbles:true}));
        select.dispatchEvent(new Event('change', {bubbles:true}));
      }
    }
    function populate() {
      const needle = normalize(search?.value.trim() || '');
      list.replaceChildren();
      visibleButtons = [];
      let lastGroup = null;
      let count = 0;
      options.forEach((option, index) => {
        const name = option.textContent.trim();
        if (option.hidden || !normalize(name).includes(needle)) return;
        const group = option.parentElement?.tagName === 'OPTGROUP' ? option.parentElement : null;
        if (group && group !== lastGroup) list.append(make('div', 'iron-picker-group', group.label));
        lastGroup = group;
        count++;
        const selected = index === select.selectedIndex;
        const row = button('iron-picker-option' + (selected ? ' is-selected' : ''));
        row.disabled = !!disabled(option);
        row.setAttribute('aria-pressed', String(selected));
        const nameNode = make('span', 'iron-picker-option-label', name);
        const mark = make('span', 'iron-picker-check', selected ? '✓' : '');
        mark.setAttribute('aria-hidden', 'true');
        row.append(nameNode, mark);
        row.addEventListener('click', () => choose(index));
        list.append(row);
        if (!row.disabled) visibleButtons.push(row);
      });
      if (!count) {
        const empty = make('p', 'iron-picker-empty', 'Aucun résultat.');
        empty.setAttribute('role', 'status');
        list.append(empty);
      }
    }
    populate();
    const resize = () => {
      const viewport = window.visualViewport;
      if (!viewport) return;
      dialog.style.setProperty('--picker-height', Math.round(viewport.height) + 'px');
      dialog.style.setProperty('--picker-bottom', Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop)) + 'px');
    };
    active = {select, trigger:state.trigger, dialog, resize};
    state.trigger.setAttribute('aria-expanded', 'true');
    document.body.append(dialog);
    document.body.classList.add('iron-picker-open');
    dialog.showModal();
    resize();
    window.visualViewport?.addEventListener('resize', resize);
    window.visualViewport?.addEventListener('scroll', resize);
    closeButton.focus({preventScroll:true});
    const selected = list.querySelector('.is-selected');
    if (selected) list.scrollTop = Math.max(0, selected.offsetTop - list.offsetTop - 60);
    dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
    });
    dialog.addEventListener('keydown', event => {
      const index = visibleButtons.indexOf(document.activeElement);
      if (!visibleButtons.length) return;
      let next;
      if (event.key === 'ArrowDown') next = index < 0 ? 0 : (index + 1) % visibleButtons.length;
      else if (event.key === 'ArrowUp') next = index < 0 ? visibleButtons.length - 1 : (index - 1 + visibleButtons.length) % visibleButtons.length;
      else if (index >= 0 && event.key === 'Home') next = 0;
      else if (index >= 0 && event.key === 'End') next = visibleButtons.length - 1;
      else return;
      event.preventDefault();
      visibleButtons[next].focus();
    });
  }
  function enhance(select) {
    if (enhanced.has(select)) { sync(select); return; }
    if (!select.isConnected || select.multiple || select.size > 1 || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
    const wrap = make('div', 'iron-select-wrap');
    const trigger = button('iron-select-trigger');
    const label = make('span', 'iron-select-label');
    const arrow = make('span', 'iron-select-chevron');
    arrow.setAttribute('aria-hidden', 'true');
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.append(label, arrow);
    select.before(wrap);
    wrap.append(select, trigger);
    select.classList.add('iron-select-native');
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');
    enhanced.set(select, {trigger, label});
    trigger.addEventListener('click', () => open(select));
    sync(select);
  }
  function scan(node) {
    if (node.nodeType !== 1 && node.nodeType !== 9) return;
    if (node.matches?.('select')) enhance(node);
    node.querySelectorAll?.('select').forEach(enhance);
  }
  // Capture Escape before the app's underlying modal handler can close both layers.
  root.addEventListener('keydown', event => {
    if (active && event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      close();
    }
  }, true);
  root.addEventListener('click', event => {
    const label = event.target.closest?.('label');
    const select = label?.control;
    if (!select || !enhanced.has(select) || event.target.closest('button,input,select,a')) return;
    event.preventDefault();
    open(select);
  });
  root.addEventListener('change', event => { if (enhanced.has(event.target)) sync(event.target); });
  root.addEventListener('invalid', event => {
    const state = enhanced.get(event.target);
    if (!state) return;
    event.preventDefault();
    state.trigger.focus();
    open(event.target);
  }, true);
  root.addEventListener('reset', event => {
    queueMicrotask(() => event.target.querySelectorAll('select').forEach(sync));
  });
  const observer = new MutationObserver(records => {
    if (active && (!active.select.isConnected || active.select.matches(':disabled'))) close(false);
    const update = new Set();
    for (const record of records) {
      const select = record.target.closest?.('select');
      if (select) update.add(select);
      if (record.type === 'childList') for (const node of record.addedNodes) scan(node);
    }
    update.forEach(sync);
  });
  observer.observe(root.body || root, {subtree:true, childList:true, attributes:true, attributeFilter:['disabled','selected','label','hidden']});
  scan(root);
}
