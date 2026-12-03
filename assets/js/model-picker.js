import { catalog } from './catalog-snapshot.mjs?v=config2';
import { formatPrice } from './cart-state.mjs?v=shop3';

const triggers = [...document.querySelectorAll('[data-model-picker]')];
if (triggers.length) {
  const models = [
    { name: 'iPhone 18 Pro', id: 'iphone18-featured', note: 'Авторський концепт проєкту' },
    ...catalog.products.map(product => ({
      name: product.name, id: product.id,
      note: `Від ${formatPrice(product.price)}`
    }))
  ];
  const dialog = document.createElement('dialog');
  dialog.id = 'model-picker-dialog';
  dialog.className = 'model-picker';
  dialog.setAttribute('aria-labelledby', 'model-picker-title');
  dialog.setAttribute('aria-describedby', 'model-picker-help');
  dialog.innerHTML = `
    <div class="model-picker-heading">
      <h2 id="model-picker-title">Знайти свою модель</h2>
      <button class="model-picker-close" type="button" aria-label="Закрити вибір моделі">×</button>
    </div>
    <p id="model-picker-help">Оберіть iPhone, щоб перейти до його картки в каталозі.</p>
    <label for="model-picker-query">Назва моделі</label>
    <input id="model-picker-query" type="search" placeholder="Наприклад, iPhone 16 Pro" autocomplete="off" autofocus>
    <p id="model-picker-count" role="status" aria-live="polite"></p>
    <ul class="model-picker-list" aria-label="Моделі iPhone"></ul>
    <p class="model-picker-empty" hidden>Такої моделі немає в каталозі. Спробуйте іншу назву.</p>`;
  document.body.append(dialog);
  const query = dialog.querySelector('input');
  const list = dialog.querySelector('ul');
  const normalize = value => value.toLocaleLowerCase('uk').replace(/\s+/g, ' ').trim();
  let opener;

  function choose(model) {
    dialog.close();
    const catalogSearch = document.querySelector('#catalog-model-search');
    if (!catalogSearch) return;
    window.dispatchEvent(new CustomEvent('exchange-catalog-reset'));
    catalogSearch.value = model.name;
    catalogSearch.dispatchEvent(new Event('input', { bubbles: true }));
    const card = model.id === 'iphone18-featured'
      ? document.getElementById(model.id)
      : document.querySelector(`[data-product-id="${model.id}"]`);
    const details=card?.closest('details');if(details)details.open=true;
    const heading = card?.querySelector('h3');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
    card?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  function render() {
    const words = normalize(query.value).split(' ').filter(Boolean);
    const matches = models.filter(model => words.every(word => normalize(model.name).includes(word)));
    list.replaceChildren(...matches.map(model => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      const name = document.createElement('strong'); name.textContent = model.name;
      const note = document.createElement('span'); note.textContent = model.note;
      button.append(name, note);
      button.addEventListener('click', () => choose(model));
      item.append(button);
      return item;
    }));
    dialog.querySelector('#model-picker-count').textContent = `Знайдено моделей: ${matches.length}`;
    dialog.querySelector('.model-picker-empty').hidden = matches.length > 0;
  }

  triggers.forEach(trigger => trigger.addEventListener('click', () => {
    opener = trigger;
    const menu = trigger.closest('details');
    if (menu) { menu.open = false; opener = menu.querySelector('summary'); }
    query.value = ''; render(); dialog.showModal();
    document.documentElement.classList.add('model-picker-open');
    query.focus();
  }));
  query.addEventListener('input', render);
  query.addEventListener('keydown', event => {
    if (event.key === 'Enter') { event.preventDefault(); list.querySelector('button')?.click(); }
  });
  dialog.querySelector('.model-picker-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); dialog.close(); }
  });
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('model-picker-open');
    if (document.activeElement === document.body) opener?.focus();
  });
  dialog.addEventListener('cancel', () => opener?.focus());
}
