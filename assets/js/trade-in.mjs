import { catalog } from './catalog-snapshot.mjs?v=perf-format3';
// Educational formula, independent of the DOM. Monetary values are not offers.
export function estimateTradeIn(model, storage, condition) {
  // Reject objects/arrays before property-key coercion can hide invalid input.
  if (typeof model !== 'string' || typeof condition !== 'string') {
    throw new TypeError('Модель і стан потрібно обрати зі списків.');
  }
  const product = catalog.products.find(p => p.id === model);
  if (!product || typeof storage !== 'number' || !Number.isFinite(storage) || !product.storage.includes(storage) || !Object.hasOwn(catalog.tradeRules.condition, condition)) throw new RangeError('Оберіть модель, сумісну пам’ять і стан пристрою.');
  const values = [product.tradeBase, catalog.tradeRules.storage[storage], catalog.tradeRules.condition[condition]];
  if (values.some(value => typeof value !== 'number' || !Number.isFinite(value) || value <= 0)) {
    throw new RangeError('Правила оцінки тимчасово недоступні. Спробуйте пізніше.');
  }
  const result = Math.round(values.reduce((total, value) => total * value, 1));
  if (!Number.isSafeInteger(result) || result <= 0) {
    throw new RangeError('Не вдалося безпечно розрахувати оцінку.');
  }
  return result;
}
