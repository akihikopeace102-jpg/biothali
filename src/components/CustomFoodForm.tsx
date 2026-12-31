import { useId, useState } from 'react';
import { CUSTOM_FOOD_CATEGORIES, CATEGORY_LABEL_KEYS } from '../data/foodLibrary';
import { t, type TranslationKey } from '../data/i18n';
import { makeCustomFood, type CustomDietKind } from '../lib/customFoods';
import type { FoodCategory, FoodItem, Language } from '../types/nutrition';

interface CustomFoodFormProps {
  lang: Language;
  customFoods: FoodItem[];
  onAdd: (food: FoodItem) => void;
  onRemove: (id: string) => void;
}

type ErrorKey = 'customFoodErrorName' | 'customFoodErrorValues';

const PHYTATE_OPTIONS: Array<{ id: FoodItem['phytateLevel']; labelKey: TranslationKey }> = [
  { id: 'none', labelKey: 'phytateNone' },
  { id: 'low', labelKey: 'phytateLow' },
  { id: 'moderate', labelKey: 'phytateModerate' },
  { id: 'high', labelKey: 'phytateHigh' },
];

const DIET_OPTIONS: Array<{ id: CustomDietKind; labelKey: TranslationKey }> = [
  { id: 'veg', labelKey: 'customDietVeg' },
  { id: 'egg', labelKey: 'customDietEgg' },
  { id: 'nonveg', labelKey: 'customDietNonVeg' },
];

function cleanDecimal(raw: string): string {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  const [whole, ...rest] = cleaned.split('.');
  const wholePart = whole.slice(0, 6);
  if (rest.length === 0) return wholePart;
  return `${wholePart}.${rest.join('').slice(0, 2)}`;
}

function positive(raw: string): number {
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

/**
 * Collapsible "Add a food that is not listed" form. Values stay in this
 * browser. On submit the new food is registered by App and added to the plate.
 */
export function CustomFoodForm({ lang, customFoods, onAdd, onRemove }: CustomFoodFormProps) {
  const baseId = useId();
  const [name, setName] = useState('');
  const [serving, setServing] = useState('');
  const [category, setCategory] = useState<FoodCategory>('vegetable');
  const [dietKind, setDietKind] = useState<CustomDietKind>('veg');
  const [phytate, setPhytate] = useState<FoodItem['phytateLevel']>('low');
  const [iron, setIron] = useState('');
  const [protein, setProtein] = useState('');
  const [vitaminC, setVitaminC] = useState('');
  const [calcium, setCalcium] = useState('');
  const [energy, setEnergy] = useState('');
  const [fiber, setFiber] = useState('');
  const [price, setPrice] = useState('');
  const [errorKey, setErrorKey] = useState<ErrorKey | null>(null);
  const [addedName, setAddedName] = useState<string | null>(null);

  const handleCategory = (next: FoodCategory) => {
    setCategory(next);
    // Dals, grains and seeds usually carry more phytate than vegetables or fruit.
    if (next === 'grain' || next === 'legume' || next === 'nut_seed') {
      setPhytate((current) => (current === 'none' ? 'moderate' : current));
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAddedName(null);
    const trimmed = name.trim();
    if (!trimmed) {
      setErrorKey('customFoodErrorName');
      return;
    }
    const values = {
      ironMg: positive(iron),
      proteinG: positive(protein),
      vitaminCMg: positive(vitaminC),
      calciumMg: positive(calcium),
      energyKcal: positive(energy),
      fiberG: positive(fiber),
      priceInr: positive(price),
    };
    if (
      values.ironMg === 0 &&
      values.proteinG === 0 &&
      values.vitaminCMg === 0 &&
      values.calciumMg === 0 &&
      values.energyKcal === 0 &&
      values.fiberG === 0 &&
      values.priceInr === 0
    ) {
      setErrorKey('customFoodErrorValues');
      return;
    }
    try {
      const food = makeCustomFood({
        name: trimmed,
        servingLabel: serving,
        category,
        dietKind,
        phytateLevel: phytate,
        ...values,
      });
      onAdd(food);
      setErrorKey(null);
      setAddedName(food.name.en);
      setName('');
      setServing('');
      setIron('');
      setProtein('');
      setVitaminC('');
      setCalcium('');
      setEnergy('');
      setFiber('');
      setPrice('');
    } catch {
      setErrorKey('customFoodErrorName');
    }
  };

  const fieldClass =
    'mt-1 w-full rounded-xl bg-subtle px-3 py-2 text-sm font-medium text-ink placeholder:text-ink-muted/70';

  return (
    <details className="mt-5 border-t border-black/[0.06] pt-4">
      <summary className="cursor-pointer text-sm font-semibold text-leaf">{t(lang, 'customFoodsTitle')}</summary>
      <p className="mt-2 text-xs leading-relaxed text-ink-muted break-anywhere">
        {t(lang, 'customFoodsIntro')}
      </p>

      <form className="mt-4 space-y-3" onSubmit={handleSubmit} noValidate>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`${baseId}-name`} className="field-label">
              {t(lang, 'customFoodNameLabel')}
            </label>
            <input
              id={`${baseId}-name`}
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={t(lang, 'customFoodNamePlaceholder')}
              maxLength={80}
              autoComplete="off"
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor={`${baseId}-serving`} className="field-label">
              {t(lang, 'customFoodServingLabel')}
            </label>
            <input
              id={`${baseId}-serving`}
              type="text"
              value={serving}
              onChange={(event) => setServing(event.target.value)}
              placeholder={t(lang, 'customFoodServingPlaceholder')}
              maxLength={60}
              autoComplete="off"
              className={fieldClass}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`${baseId}-category`} className="field-label">
              {t(lang, 'customFoodCategory')}
            </label>
            <select
              id={`${baseId}-category`}
              value={category}
              onChange={(event) => handleCategory(event.target.value as FoodCategory)}
              className={fieldClass}
            >
              {CUSTOM_FOOD_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {t(lang, CATEGORY_LABEL_KEYS[item])}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${baseId}-diet`} className="field-label">
              {t(lang, 'customFoodDiet')}
            </label>
            <select
              id={`${baseId}-diet`}
              value={dietKind}
              onChange={(event) => setDietKind(event.target.value as CustomDietKind)}
              className={fieldClass}
            >
              {DIET_OPTIONS.map((item) => (
                <option key={item.id} value={item.id}>
                  {t(lang, item.labelKey)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <fieldset>
          <legend className="field-label">{t(lang, 'customFoodNutrientsTitle')}</legend>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label htmlFor={`${baseId}-iron`} className="text-xs text-ink-muted">
                {t(lang, 'customFoodIron')}
              </label>
              <input
                id={`${baseId}-iron`}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={iron}
                onChange={(event) => setIron(cleanDecimal(event.target.value))}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor={`${baseId}-protein`} className="text-xs text-ink-muted">
                {t(lang, 'customFoodProtein')}
              </label>
              <input
                id={`${baseId}-protein`}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={protein}
                onChange={(event) => setProtein(cleanDecimal(event.target.value))}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor={`${baseId}-vitc`} className="text-xs text-ink-muted">
                {t(lang, 'customFoodVitaminC')}
              </label>
              <input
                id={`${baseId}-vitc`}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={vitaminC}
                onChange={(event) => setVitaminC(cleanDecimal(event.target.value))}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor={`${baseId}-calcium`} className="text-xs text-ink-muted">
                {t(lang, 'customFoodCalcium')}
              </label>
              <input
                id={`${baseId}-calcium`}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={calcium}
                onChange={(event) => setCalcium(cleanDecimal(event.target.value))}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor={`${baseId}-energy`} className="text-xs text-ink-muted">
                {t(lang, 'customFoodEnergy')}
              </label>
              <input
                id={`${baseId}-energy`}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={energy}
                onChange={(event) => setEnergy(cleanDecimal(event.target.value))}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor={`${baseId}-fiber`} className="text-xs text-ink-muted">
                {t(lang, 'customFoodFiber')}
              </label>
              <input
                id={`${baseId}-fiber`}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={fiber}
                onChange={(event) => setFiber(cleanDecimal(event.target.value))}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor={`${baseId}-price`} className="text-xs text-ink-muted">
                {t(lang, 'customFoodPrice')}
              </label>
              <input
                id={`${baseId}-price`}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={price}
                onChange={(event) => setPrice(cleanDecimal(event.target.value))}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor={`${baseId}-phytate`} className="text-xs text-ink-muted">
                {t(lang, 'customFoodPhytate')}
              </label>
              <select
                id={`${baseId}-phytate`}
                value={phytate}
                onChange={(event) => setPhytate(event.target.value as FoodItem['phytateLevel'])}
                className={fieldClass}
              >
                {PHYTATE_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {t(lang, option.labelKey)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </fieldset>

        {errorKey ? (
          <p role="alert" className="text-xs font-medium text-alert break-anywhere">
            {t(lang, errorKey)}
          </p>
        ) : null}
        {addedName ? (
          <p role="status" className="text-xs font-medium text-leaf break-anywhere">
            {t(lang, 'customFoodAdded', { name: addedName })}
          </p>
        ) : null}

        <button type="submit" className="btn-secondary w-full sm:w-auto">
          {t(lang, 'customFoodSubmit')}
        </button>
      </form>

      {customFoods.length > 0 ? (
        <div className="mt-5 border-t border-black/[0.06] pt-4">
          <h4 className="text-sm font-semibold text-ink">{t(lang, 'customFoodListTitle')}</h4>
          <ul className="mt-2 divide-y divide-black/[0.06]">
            {customFoods.map((food) => (
              <li key={food.id} className="flex items-center justify-between gap-3 py-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium leading-snug text-ink break-anywhere">{food.name[lang]}</p>
                  <p className="text-xs text-ink-muted break-anywhere">{food.servingLabel[lang]}</p>
                </div>
                <button
                  type="button"
                  className="shrink-0 rounded-full px-2 py-1 text-xs font-medium text-alert transition-colors hover:bg-alert-soft"
                  onClick={() => onRemove(food.id)}
                  aria-label={t(lang, 'customFoodRemoveAria', { food: food.name[lang] })}
                >
                  {t(lang, 'customFoodRemove')}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="mt-3 text-[11px] leading-relaxed text-ink-muted break-anywhere">
        {t(lang, 'customFoodNote')}
      </p>
    </details>
  );
}
