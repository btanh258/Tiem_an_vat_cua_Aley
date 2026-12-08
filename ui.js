(function () {
  'use strict';

  const game = window.AleyGame;
  const byId = id => document.getElementById(id);
  if (!game) {
    const message = document.createElement('p');
    message.className = 'startup-error';
    message.textContent = 'Chưa mở được tiệm. Hãy kiểm tra tệp game.js và tải lại trang.';
    byId('shop').prepend(message);
    return;
  }

  const { INGREDIENTS, RECIPES } = game;
  const ingredientById = new Map(INGREDIENTS.map(item => [item.id, item]));
  const recipeById = new Map(RECIPES.map(item => [item.id, item]));
  const numberFormat = new Intl.NumberFormat('vi-VN');
  const money = value => `${numberFormat.format(value)} ₫`;
  const dialog = byId('paper-dialog');
  const dialogBody = byId('dialog-body');
  const rendered = new Map();
  let state;
  let chosenRecipe = null;
  let dialogKind = null;
  let orderKey;
  let effectTimer;
  let counterNote;
  let fryFrame;
  let activeFryStart;

  const portraitPaths = {
    bao: 'tuxedo', linh: 'grey', mai: 'ginger', hanh: 'calico', nam: 'cream', an: 'brown'
  };
  const stationNames = { drink: 'Pha chế', fry: 'Món chiên' };
  const compactIngredientNames = { traChanh: 'Trà chanh', traTac: 'Trà tắc' };
  const dialogTitles = {
    order: 'Phiếu gọi món', recipes: 'Thực đơn', stock: 'Kho hàng', help: 'Cách chơi',
    journal: 'Nhật ký tiệm', summary: 'Hết ca rồi!', reset: 'Mở lại từ đầu?'
  };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function icon(name) {
    const namespace = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(namespace, 'svg');
    const use = document.createElementNS(namespace, 'use');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', `#icon-${name}`);
    svg.append(use);
    return svg;
  }

  function foodArt(item, kind) {
    const image = element('img', 'food-art');
    image.alt = '';
    image.draggable = false;
    image.addEventListener('error', () => {
      const fallback = icon((item.group || item.station) === 'drink' ? 'tea' : 'fry');
      fallback.classList.add('food-art', 'food-fallback');
      image.replaceWith(fallback);
    }, { once: true });
    image.src = `art/${kind}/${item.id}.png`;
    return image;
  }

  function control(label, className, action, value) {
    const button = element('button', className, label);
    button.type = 'button';
    button.dataset.action = action;
    if (value) button.dataset.value = value;
    return button;
  }

  function setText(id, text) {
    const node = byId(id);
    if (node.textContent !== text) node.textContent = text;
  }

  function changeList(node, key, content) {
    if (rendered.get(node) === key) return;
    const focusKey = node.contains(document.activeElement) && document.activeElement.dataset.focusKey;
    node.replaceChildren(...content());
    rendered.set(node, key);
    if (focusKey) {
      const match = [...node.querySelectorAll('[data-focus-key]')].find(button => button.dataset.focusKey === focusKey);
      if (match && !match.disabled) match.focus({ preventScroll: true });
    }
  }

  function matches(required, actual) {
    return required.length === actual.length && required.every(id => actual.includes(id));
  }

  function currentRecipe() {
    if (state.phase !== 'service') return null;
    if (state.prep) return recipeById.get(state.prep.recipeId);
    if (state.tray.length >= 2 || matches(state.customer.items, state.tray)) return null;
    const pending = state.customer.items.find(id => !state.tray.includes(id));
    const preferred = recipeById.get(chosenRecipe);
    if (preferred?.unlockShift <= state.shift && !state.tray.includes(preferred.id)) return preferred;
    return recipeById.get(pending);
  }

  function servingReady() {
    return state.phase === 'service' && !state.prep && matches(state.customer.items, state.tray);
  }

  function selectRecipe(id) {
    const next = game.dispatch('select', id);
    if (next.prep?.recipeId === id) {
      chosenRecipe = id;
      return true;
    }
    return false;
  }

  function doAction(action, value) {
    if (action === 'ingredient') {
      const recipe = currentRecipe();
      if (!state.prep && recipe) selectRecipe(recipe.id);
    }
    return game.dispatch(action, value);
  }

  function selectStation(station) {
    const nextRecipe = state.customer?.items.map(id => recipeById.get(id)).find(recipe =>
      recipe.station === station && !state.tray.includes(recipe.id)) ||
      RECIPES.find(recipe => recipe.station === station && recipe.unlockShift <= state.shift && !state.tray.includes(recipe.id));
    if (nextRecipe) selectRecipe(nextRecipe.id);
  }

  function renderStatus() {
    setText('shift-label', `Ca ${state.shift} · ${state.shiftName}`);
    setText('shift-count', `${state.served}/${state.goal} đơn`);
    byId('shift-count').closest('button').setAttribute('aria-label',
      `Nhật ký và tiến độ ca: ${state.served} trên ${state.goal} đơn`);
    setText('cash', money(state.cash));
    setText('reputation', String(state.reputation));
    const meter = byId('shift-meter');
    changeList(meter, `${state.served}:${state.goal}`, () => Array.from({ length: state.goal }, (_, index) =>
      element('span', index < state.served ? 'done' : '')));
    const button = byId('sound-button');
    button.setAttribute('aria-pressed', String(state.sound));
    button.title = state.sound ? 'Tắt âm thanh' : 'Bật âm thanh';
    byId('sound-icon').setAttribute('href', state.sound ? '#icon-sound' : '#icon-muted');
  }

  function playCounterEffect(text, symbol) {
    const node = byId('stage-effect');
    clearTimeout(effectTimer);
    node.classList.remove('animating');
    node.replaceChildren(symbol ? icon(symbol) : text);
    requestAnimationFrame(() => {
      node.classList.add('animating');
      effectTimer = setTimeout(() => node.replaceChildren(), 1380);
    });
  }

  function renderCounter() {
    const { customer } = state;
    const guest = byId('guest');
    byId('stage').dataset.shift = String((state.shift - 1) % 4 + 1);
    guest.hidden = !customer;
    byId('guest-bubble').hidden = !customer;
    if (!customer) return;

    const guestImage = byId('guest-art');
    const path = customer.image || `art/customers/${portraitPaths[customer.portrait] || 'ginger'}.png`;
    if (guestImage.getAttribute('src') !== path || !guest.classList.contains('guest-enter')) {
      guest.classList.remove('guest-enter');
      if (guestImage.getAttribute('src') !== path) guestImage.src = path;
      requestAnimationFrame(() => guest.classList.add('guest-enter'));
    }
    setText('guest-name', customer.name);
    setText('guest-quote', customer.quote);
    setText('bubble-total', money(customer.total));
    byId('bubble-order').setAttribute('aria-label', `Chi tiết đơn của ${customer.name}`);
    changeList(byId('bubble-items'), customer.items.join('|'), () =>
      customer.items.map(id => element('li', '', recipeById.get(id).name)));
  }

  function ingredientTile(item, index) {
    const amount = state.inventory[item.id];
    const picked = Boolean(state.prep?.ingredients.includes(item.id));
    const button = control('', `ingredient${amount ? '' : ' is-empty'}`, 'ingredient', item.id);
    button.dataset.focusKey = item.id;
    button.disabled = !currentRecipe() || state.prep?.step > 0;
    if (!amount && !picked && !button.disabled) {
      button.dataset.open = 'stock';
      button.dataset.storeItem = item.id;
    }
    button.setAttribute('aria-pressed', String(picked));
    button.setAttribute('aria-label', `${item.name}, ${amount ? `còn ${amount}` : 'hết hàng, mở kho'}`);
    button.setAttribute('aria-keyshortcuts', String(index + 1));
    const shortcut = element('span', 'ingredient-shortcut', String(index + 1));
    const quantity = element('span', 'ingredient-count', String(amount));
    shortcut.setAttribute('aria-hidden', 'true');
    quantity.setAttribute('aria-hidden', 'true');
    const name = element('span', 'ingredient-name');
    const shortName = compactIngredientNames[item.id];
    if (shortName) name.append(element('span', 'ingredient-name-short', shortName));
    name.append(element('span', shortName ? 'ingredient-name-full' : '', item.name));
    button.append(shortcut, quantity, foodArt(item, 'ingredients'), name);
    return button;
  }

  function renderWorkbench() {
    const recipe = currentRecipe();
    const selected = state.prep?.ingredients || [];
    const station = recipe?.station || recipeById.get(state.tray.at(-1))?.station || 'drink';
    const available = INGREDIENTS.filter(item => item.group === station && item.unlockShift <= state.shift);
    const ingredientKey = JSON.stringify([station, Boolean(recipe), selected, state.prep?.step,
      available.map(item => state.inventory[item.id])]);
    changeList(byId('ingredients'), ingredientKey, () => available.map(ingredientTile));

    for (const button of document.querySelectorAll('[data-station]')) {
      button.setAttribute('aria-pressed', String(button.dataset.station === station));
      button.disabled = state.phase !== 'service' || state.prep?.step > 0 || servingReady();
    }

    const prepArt = byId('prep-art');
    const benchRecipe = recipe || recipeById.get(state.tray.at(-1));
    changeList(prepArt, benchRecipe?.id || '', () => [benchRecipe ? foodArt(benchRecipe, 'recipes') : icon('plate')]);
    setText('prep-name', benchRecipe?.name || 'Chọn món');
    byId('recipe-picker').querySelector('.recipe-picker-label').textContent =
      recipe ? 'Món đang làm' : benchRecipe ? 'Đã lên khay' : 'Thực đơn';
    byId('recipe-picker').disabled = state.phase !== 'service' || state.prep?.step > 0 || servingReady();
    byId('clear-button').disabled = !state.prep;

    const step = state.prep?.step || 0;
    changeList(byId('prep-checklist'), `${recipe?.id}|${step}|${selected.join('|')}|${servingReady()}`, () => {
      if (step > 0) return [element('li', 'prep-stage', `Bước ${step + 1}/${recipe.steps.length}`)];
      if (recipe) return recipe.ingredients.map(id =>
        element('li', selected.includes(id) ? 'checked' : '', ingredientById.get(id).name));
      return [element('li', 'prep-stage', servingReady() ? 'Khay đã đủ món' : 'Kiểm tra khay phục vụ')];
    });

    const prepare = byId('prepare-button');
    const prepareLabel = !recipe ? 'Đã chuẩn bị xong' : state.prep?.stepLabel || recipe.steps[0];
    setText('prepare-label', prepareLabel);
    prepare.disabled = !recipe || selected.length === 0;
    prepare.setAttribute('aria-keyshortcuts', 'C');
    renderFryTiming();
  }

  function renderFryTiming() {
    const clock = state.prep?.fryTiming;
    const timing = byId('fry-timing');
    timing.hidden = !clock;
    if (!clock) {
      cancelAnimationFrame(fryFrame);
      activeFryStart = undefined;
      return;
    }
    if (activeFryStart === clock.startedAt) return;
    activeFryStart = clock.startedAt;
    cancelAnimationFrame(fryFrame);
    const track = timing.querySelector('.fry-track');
    track.hidden = clock.reducedMotion;
    if (clock.reducedMotion) {
      setText('fry-instruction', 'Có thể gắp để nhận tiền boa.');
      return;
    }
    track.style.setProperty('--sweet-start', `${clock.sweetStart / clock.duration * 100}%`);
    track.style.setProperty('--sweet-width', `${(clock.sweetEnd - clock.sweetStart) / clock.duration * 100}%`);
    const needle = byId('fry-needle');
    const updateNeedle = () => {
      const elapsed = Math.max(0, Math.min(clock.duration, Date.now() - clock.startedAt));
      needle.style.left = `${elapsed / clock.duration * 100}%`;
      track.classList.toggle('is-sweet', elapsed >= clock.sweetStart && elapsed <= clock.sweetEnd);
      if (elapsed < clock.duration) {
        fryFrame = requestAnimationFrame(updateNeedle);
      } else {
        setText('fry-instruction', 'Vẫn có thể vớt món lên khay.');
      }
    };
    setText('fry-instruction', 'Vớt lúc kim vào vùng vàng để nhận tiền boa.');
    updateNeedle();
  }

  function orderLine(item) {
    const { tray } = state;
    const line = element('li');
    const copy = element('span', 'order-item-text');
    const status = tray.includes(item.id) ? 'Đã lên khay' : item.station === 'drink' ? 'Đồ uống' : 'Món chiên';
    copy.append(element('strong', '', item.name), element('span', '', status));
    line.append(foodArt(item, 'recipes'), copy, element('strong', 'order-item-price', money(item.price)));
    return line;
  }

  function trayPlate(id) {
    const item = recipeById.get(id);
    const plate = element('div', item ? 'tray-slot is-filled' : 'tray-slot');
    if (!item) {
      plate.append(icon('plate'), element('span', 'tray-empty-name', 'Đang chờ món'));
      return plate;
    }
    const remove = control('', 'remove-plate', 'clear', id);
    remove.dataset.focusKey = id;
    remove.title = `Bỏ ${item.name} khỏi khay`;
    remove.setAttribute('aria-label', remove.title);
    remove.append(icon('close'));
    plate.append(foodArt(item, 'recipes'), element('span', 'tray-plate-name', item.name), remove);
    return plate;
  }

  function renderTicket() {
    const { customer, tray } = state;
    const items = customer?.items || [];
    const actual = tray.filter(id => items.includes(id)).length;
    setText('ticket-number', `#${String(state.served + (customer ? 1 : 0)).padStart(2, '0')}`);
    setText('order-guest', customer?.name || 'Đã đóng quầy');
    setText('order-item-count', `${items.length} món`);
    setText('order-total', money(customer?.total || 0));
    setText('tray-count', `${actual}/${items.length}`);
    changeList(byId('order-items'), JSON.stringify([items, tray]), () =>
      items.map(id => orderLine(recipeById.get(id))));
    const slots = [...tray];
    while (slots.length < (items.length || 1)) slots.push('');
    changeList(byId('tray-slots'), slots.join('|') + slots.length, () => slots.map(trayPlate));

    const defaultFeedback = 'Chọn nguyên liệu theo công thức để bắt đầu.';
    let message = state.feedback.text.startsWith('Chọn món khách gọi') ? defaultFeedback : state.feedback.text;
    let type = state.feedback.type;
    if (counterNote) ({ message, type } = counterNote);
    setText('feedback', message);
    byId('feedback').dataset.type = type;
    const button = byId('serve-button');
    button.disabled = !servingReady();
    button.setAttribute('aria-keyshortcuts', 'Enter');
    const localNote = byId('bench-feedback');
    localNote.hidden = type !== 'warning' || Boolean(dialogKind);
    if (!localNote.hidden) setText('bench-feedback', message);
  }

  function labelledGroup(title, contents) {
    const group = element('section', 'dialog-group');
    const list = element('div', 'dialog-list');
    list.append(...contents);
    group.append(element('h3', '', title), list);
    return group;
  }

  function menuItem(item) {
    const button = control('', `menu-item${currentRecipe()?.id === item.id ? ' active' : ''}`, 'choose-recipe', item.id);
    const locked = state.shift < item.unlockShift;
    const onTray = state.tray.includes(item.id);
    button.disabled = locked || onTray || state.phase !== 'service' || state.prep?.step > 0 || servingReady();
    button.dataset.focusKey = item.id;
    const copy = element('span', 'dialog-item-text');
    const ingredients = item.ingredients.map(id => ingredientById.get(id).name.toLocaleLowerCase('vi'));
    copy.append(element('strong', '', item.name), element('small', '', `${ingredients.join(' · ')}`));
    const end = element('span', 'dialog-item-end', locked ? `Ca ${item.unlockShift}` : onTray ? 'Trên khay' : money(item.price));
    if (locked) end.prepend(icon('lock'), ' ');
    button.append(foodArt(item, 'recipes'), copy, end);
    return button;
  }

  function stockItem(item) {
    const entry = element('div', 'stock-item');
    const copy = element('span', 'dialog-item-text');
    copy.append(element('strong', '', item.name), element('small', '', `Trong kho: ${state.inventory[item.id]}`));
    const free = state.emergencyStock.includes(item.id);
    const label = free ? 'Nhận 1 · 0 ₫' : `+ 1 · ${money(item.cost)}`;
    const buy = control(label, 'buy-button', 'buy', item.id);
    buy.dataset.focusKey = item.id;
    buy.disabled = state.phase !== 'service' || state.inventory[item.id] >= 999 || (!free && state.cash < item.cost);
    buy.setAttribute('aria-label', free ? `Nhận một ${item.name} miễn phí` : `Nhập một ${item.name}, ${money(item.cost)}`);
    entry.append(foodArt(item, 'ingredients'), copy, buy);
    return entry;
  }

  function drawJournal() {
    const list = element('ul', 'quest-list');
    for (const quest of state.quests) {
      const entry = element('li');
      entry.append(
        element('strong', '', quest.name),
        element('span', '', quest.complete ? 'Hoàn thành' : `${quest.progress}/${quest.goal} · ${money(quest.reward)}`),
        element('p', '', quest.description)
      );
      list.append(entry);
    }
    const subtitle = element('p', 'dialog-subtitle', `Đã đón ${state.lifetimeServed} lượt khách qua ${state.shift} ca.`);
    const reset = control('Mở lại từ đầu', 'reset-button', 'ask-reset');
    const content = [subtitle, list, reset];
    if (!state.saveAvailable) content.unshift(element('p', 'dialog-feedback', 'Trình duyệt đang chặn lưu tiến độ.'));
    return content;
  }

  function drawSummary() {
    const summary = state.summary;
    if (!summary) return [];
    const subtitle = element('p', 'dialog-subtitle', `Aley đã phục vụ ${summary.served} lượt khách trong ca ${state.shift}.`);
    const lines = element('dl', 'summary-lines');
    const amounts = [
      ['Tiền bán hàng', summary.earnings], ['Boa canh bếp', summary.tips], ['Thưởng hết ca', summary.bonus],
      ['Thưởng nhật ký', summary.questRewards], ['Xu bé mèo tìm được', summary.catTip],
      ['Tổng thu', summary.total]
    ];
    for (const [label, value] of amounts) {
      if (!value) continue;
      const line = element('div');
      line.append(element('dt', '', label), element('dd', '', money(value)));
      lines.append(line);
    }
    const unlocks = summary.unlocks.map(id => recipeById.get(id).name);
    const next = control(`Mở ca ${state.shift + 1}`, 'action-button next-button', 'next');
    next.append(icon('arrow'));
    return [
      subtitle, lines,
      ...(unlocks.length ? [element('p', 'summary-unlocks', `Ca tới có ${unlocks.join(', ')}.`)] : []),
      next
    ];
  }

  function drawOrderDetails() {
    const { customer } = state;
    const quote = element('p', 'dialog-subtitle', `${customer.name}: “${customer.quote}”`);
    const items = element('ul', 'order-items');
    items.append(...customer.items.map(id => orderLine(recipeById.get(id))));
    const total = element('div', 'order-total');
    total.append(element('span', '', 'Tổng đơn'), element('strong', '', money(customer.total)));
    return [quote, items, total];
  }

  function renderDialog() {
    if (!dialogKind) return;
    setText('dialog-title', dialogTitles[dialogKind]);
    dialog.querySelector('[data-close]').hidden = dialogKind === 'summary';
    if (dialogKind === 'order') {
      changeList(dialogBody, `order:${state.shift}:${state.served}:${state.tray.join(',')}`, drawOrderDetails);
    } else if (dialogKind === 'recipes') {
      const key = JSON.stringify([dialogKind, state.prep, state.tray, state.shift, currentRecipe()?.id]);
      changeList(dialogBody, key, () => [
        ...(state.prep?.step > 0
          ? [element('p', 'dialog-feedback', 'Hoàn thành hoặc dọn món đang chế biến để đổi món.')]
          : []),
        ...Object.keys(stationNames).map(station => labelledGroup(stationNames[station],
          RECIPES.filter(item => item.station === station).map(menuItem)))
      ]);
    } else if (dialogKind === 'stock') {
      const key = JSON.stringify([dialogKind, state.inventory, state.shift, state.cash, state.feedback.text]);
      changeList(dialogBody, key, () => {
        const children = [element('p', 'dialog-subtitle', `Tiền trong quỹ: ${money(state.cash)}`)];
        if (/^(Đã nhập|Bạn hàng|Chưa đủ tiền|Kho nguyên liệu)/.test(state.feedback.text)) {
          const message = element('p', 'dialog-feedback', state.feedback.text);
          message.setAttribute('role', 'status');
          children.push(message);
        }
        children.push(...Object.keys(stationNames).map(station => labelledGroup(stationNames[station],
          INGREDIENTS.filter(item => item.group === station && item.unlockShift <= state.shift).map(stockItem))));
        return children;
      });
    } else if (dialogKind === 'help') {
      changeList(dialogBody, 'help', () => [byId('help-template').content.cloneNode(true)]);
    } else if (dialogKind === 'journal') {
      changeList(dialogBody, `journal:${state.lifetimeServed}:${state.shift}`, drawJournal);
    } else if (dialogKind === 'summary') {
      changeList(dialogBody, `summary:${state.shift}:${state.summary.total}`, drawSummary);
    } else if (dialogKind === 'reset') {
      changeList(dialogBody, 'reset', () => [
        element('p', 'dialog-subtitle', 'Xóa tiến độ của tiệm trên trình duyệt này và quay lại ca 1.'),
        control('Xóa tiến độ và mở lại', 'action-button serve-button', 'reset')
      ]);
    }
  }

  function openDialog(kind, stockItemId) {
    if (state.phase === 'summary' && kind !== 'summary') return;
    dialogKind = kind;
    renderDialog();
    if (!dialog.open) {
      dialog.showModal();
      dialog.scrollTop = 0;
    }
    if (stockItemId) {
      const buy = [...dialogBody.querySelectorAll('[data-focus-key]')].find(button => button.dataset.focusKey === stockItemId);
      if (buy && !buy.disabled) buy.focus();
    }
  }

  function closeDialog() {
    dialogKind = null;
    if (dialog.open) dialog.close();
  }

  function render(next) {
    const previous = state;
    state = next;
    const key = `${state.shift}:${state.served}`;
    if (key !== orderKey) chosenRecipe = state.prep?.recipeId || null;
    if (previous && state.lifetimeServed > previous.lifetimeServed) {
      const tip = Object.values(previous.trayTips || {}).reduce((total, amount) => total + amount, 0);
      playCounterEffect(`+${money(previous.customer.total + tip)}`);
      counterNote = { message: `${previous.customer.name} vừa nhận món. ${previous.customer.thanks}`, type: 'success' };
    } else {
      counterNote = null;
    }
    orderKey = key;
    renderStatus();
    renderCounter();
    renderWorkbench();
    renderTicket();

    if (state.phase === 'summary') {
      openDialog('summary');
    } else if (dialogKind === 'summary') {
      closeDialog();
    } else {
      renderDialog();
    }
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const { open, action, value, station, storeItem } = button.dataset;
    if (open) {
      openDialog(open, storeItem);
      return;
    }
    if (station) {
      selectStation(station);
      return;
    }
    if (button.hasAttribute('data-close')) {
      closeDialog();
      return;
    }
    if (action === 'choose-recipe') {
      if (selectRecipe(value)) {
        closeDialog();
        byId('recipe-picker').focus({ preventScroll: true });
      }
    } else if (action === 'ask-reset') {
      openDialog('reset');
    } else if (action === 'reset') {
      closeDialog();
      game.dispatch('reset');
    } else if (action) {
      doAction(action, value);
      if (action === 'pet') playCounterEffect('', 'heart');
    }
  });

  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    if (dialogKind !== 'summary') closeDialog();
  });

  dialog.addEventListener('click', event => {
    if (event.target !== dialog || dialogKind === 'summary') return;
    const { top, right, bottom, left } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) closeDialog();
  });

  document.addEventListener('keydown', event => {
    if (dialog.open || event.ctrlKey || event.metaKey || event.altKey || event.repeat ||
        event.target.matches('input, textarea, select, [contenteditable]')) return;
    const key = event.key.toLowerCase();
    let button;
    if (/^[1-9]$/.test(key)) button = byId('ingredients').querySelectorAll('button')[Number(key) - 1];
    if (key === 'c') button = byId('prepare-button');
    if (key === 'enter' && !event.target.closest('button, a')) button = byId('serve-button');
    if (key === 'm') button = document.querySelector('[data-open="recipes"]');
    if (key === 'k') button = document.querySelector('[data-open="stock"]');
    if (button && !button.disabled) {
      event.preventDefault();
      button.click();
    }
  });

  const guestImage = byId('guest-art');
  guestImage.addEventListener('error', () => {
    if (!guestImage.getAttribute('src')?.endsWith('/ginger.png')) guestImage.src = 'art/customers/ginger.png';
  });

  game.subscribe(render);
})();
