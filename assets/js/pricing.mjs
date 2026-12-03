import { catalog } from './catalog-snapshot.mjs?v=perf-format2';

// Prices are whole hryvnias; group digits without repeated locale initialization.
export const formatPrice = value => `${Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')}\u00a0грн`;
export const storageLabel = value => value >= 1024 ? `${value/1024} ТБ` : `${value} ГБ`;
export const accessories = catalog.configurationPricing.accessories;

export function calculateConfiguration(id, selection = {}) {
  const product = catalog.products.find(item => item.id === id);
  if (!product || !selection || typeof selection !== 'object' || Array.isArray(selection)) throw new RangeError('Оберіть модель і сумісну конфігурацію.');
  const storage = selection.storage === undefined ? product.storage[0] : selection.storage;
  const color = selection.color === undefined ? product.colors[0] : selection.color;
  const accessoryId = selection.accessory === undefined ? 'none' : selection.accessory;
  const accessory = accessories.find(item => item.id === accessoryId);
  const colorIndex = product.colors.indexOf(color);
  if (!product.storage.includes(storage) || colorIndex < 0 || !accessory) throw new RangeError('Некоректна пам’ять, колір або аксесуар.');
  const rules = catalog.configurationPricing;
  const storageExtra = rules.storage[storage] - rules.storage[product.storage[0]];
  const colorExtra = colorIndex * rules.colorStep;
  const price = product.price + storageExtra + colorExtra + accessory.price;
  if (!Number.isSafeInteger(price) || price <= 0) throw new RangeError('Не вдалося розрахувати ціну.');
  const key = storage === product.storage[0] && colorIndex === 0 && accessory.id === 'none'
    ? id : `${id}|${storage}|${encodeURIComponent(color)}|${accessory.id}`;
  return { id, name:product.name, storage, color, accessory:accessory.id, accessoryName:accessory.name,
    basePrice:product.price, storageExtra, colorExtra, accessoryExtra:accessory.price, price, key };
}

export function configurationForKey(key) {
  if (typeof key !== 'string' || key.length > 250) return null;
  try {
    if (!key.includes('|')) return calculateConfiguration(key);
    const parts = key.split('|');
    if (parts.length !== 4 || !/^\d+$/.test(parts[1])) return null;
    const config = calculateConfiguration(parts[0], {storage:Number(parts[1]),color:decodeURIComponent(parts[2]),accessory:parts[3]});
    return config.key === key ? config : null;
  } catch { return null; }
}

export const configurationDescription = config => `${storageLabel(config.storage)}, ${config.color}, ${config.accessoryName}`;
