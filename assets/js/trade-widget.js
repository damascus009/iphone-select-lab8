import {readTradeSelection,saveTradeSelection} from './trade-selection.mjs?v=perf-format1';
import { catalog } from './catalog-snapshot.mjs?v=perf-format1';
import { estimateTradeIn } from './trade-in.mjs?v=perf-format1';

const form = document.querySelector('#trade-form');
if (form) {
  const model = form.querySelector('#trade-model');
  const storage = form.querySelector('#trade-storage');
  const condition = form.querySelector('#trade-condition');
  const result = form.querySelector('#trade-result');
  const error = form.querySelector('#trade-error');
  const detail = form.querySelector('#trade-breakdown');
  const submit = form.querySelector('[type="submit"]');
  const use = form.querySelector('#trade-use');
  let selection = null;
  const moneyFormatter = new Intl.NumberFormat('uk-UA', {
    style: 'currency', currency: 'UAH', maximumFractionDigits: 0
  });
  const money = value => moneyFormatter.format(value);

  function updateMemory() {
    const product = catalog.products.find(item => item.id === model.value);
    const previous = storage.value;
    storage.replaceChildren(new Option(product ? 'Оберіть пам’ять' : 'Спочатку оберіть модель', ''));
    for (const size of product?.storage ?? []) {
      storage.add(new Option(size >= 1024 ? `${size/1024} ТБ` : `${size} ГБ`, String(size)));
    }
    storage.disabled = !product;
    if (product?.storage.includes(Number(previous))) storage.value = previous;
    form.querySelector('#trade-base').textContent = product
      ? `Базова оцінка ${product.name}: ${money(product.tradeBase)}.`
      : 'Оберіть модель, щоб побачити базову оцінку.';
  }

  function render() {
    selection = null;
    use.disabled = true;
    for (const field of [model, storage, condition]) field.removeAttribute('aria-invalid');
    error.textContent = '';
    detail.textContent = '';
    const missing = [[model, 'модель'], [storage, 'пам’ять'], [condition, 'стан']]
      .filter(([field]) => !field.value);
    submit.disabled = missing.length > 0;
    if (missing.length) {
      result.textContent = `Для оцінки оберіть: ${missing.map(([, label]) => label).join(', ')}.`;
      result.dataset.state = 'incomplete';
      return;
    }
    try {
      // Strict DOM parsing; no parseInt('256abc') or implicit empty-to-zero conversion.
      if (!/^\d{3,4}$/.test(storage.value)) throw new RangeError('Оберіть коректний обсяг пам’яті зі списку.');
      const size = Number(storage.value);
      const amount = estimateTradeIn(model.value, size, condition.value);
      const product = catalog.products.find(item => item.id === model.value);
      selection = {model:model.value,storage:size,condition:condition.value};
      use.disabled = false;
      result.textContent = `Оцінка вашого iPhone: ${money(amount)}.`;
      result.dataset.state = 'success';
      detail.textContent = `${money(product.tradeBase)} × ${catalog.tradeRules.storage[size]} × ${catalog.tradeRules.condition[condition.value]} = ${money(amount)}.`;
    } catch (reason) {
      submit.disabled = true;
      result.textContent = 'Оцінку не розраховано. Перевірте обрані параметри.';
      result.dataset.state = 'error';
      error.textContent = reason instanceof TypeError || reason instanceof RangeError
        ? reason.message : 'Не вдалося розрахувати оцінку. Спробуйте обрати параметри знову.';
      for (const field of [model, storage, condition]) field.setAttribute('aria-invalid', 'true');
    }
  }

  model.addEventListener('change', () => { updateMemory(); render(); });
  for (const event of ['input', 'change']) form.addEventListener(event, render);
  form.addEventListener('submit', event => { event.preventDefault(); render(); });
  form.addEventListener('reset', () => { saveTradeSelection(null); setTimeout(() => { updateMemory(); render(); }, 0); });
  use.addEventListener('click', () => {
    render();
    if (!selection || !saveTradeSelection(selection)) return;
    window.dispatchEvent(new CustomEvent('exchange-catalog-reset'));
    location.hash = 'models';
    const heading=document.querySelector('#models-title');heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});
    requestAnimationFrame(()=>document.querySelector('#models').scrollIntoView({block:'start',behavior:'instant'}));
  });
  window.addEventListener('trade-selection-change', () => {
    if (!readTradeSelection()) {
      model.value = ''; condition.value = ''; updateMemory(); render();
    }
  });
  const saved = readTradeSelection();
  if (saved) model.value = saved.model;
  updateMemory();
  if (saved) { storage.value = String(saved.storage); condition.value = saved.condition; }
  render();
}
