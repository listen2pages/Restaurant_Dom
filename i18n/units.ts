import type { Locale } from './routing';

const shortUnits: Record<Locale, Record<string, string>> = {
  en: {
    mg: 'mg',
    g: 'g',
    kg: 'kg',
    ml: 'ml',
    cl: 'cl',
    dl: 'dl',
    l: 'l',
    szt: 'pcs',
    cm: 'cm',
    m: 'm',
    opak: 'pack',
  },
  pl: {
    mg: 'mg',
    g: 'g',
    kg: 'kg',
    ml: 'ml',
    cl: 'cl',
    dl: 'dl',
    l: 'l',
    szt: 'szt.',
    cm: 'cm',
    m: 'm',
    opak: 'opak.',
  },
  ru: {
    mg: 'мг',
    g: 'г',
    kg: 'кг',
    ml: 'мл',
    cl: 'сл',
    dl: 'дл',
    l: 'л',
    szt: 'шт.',
    cm: 'см',
    m: 'м',
    opak: 'уп.',
  },
};

const fullMeasures: Record<Locale, Record<string, string>> = {
  en: {
    mg: 'mg',
    g: 'gram',
    kg: 'kilogram',
    ml: 'millilitre',
    cl: 'centilitre',
    dl: 'decilitre',
    l: 'litre',
    szt: 'piece',
    cm: 'centimetre',
    m: 'metre',
    opak: 'pack',
  },
  pl: {
    mg: 'mg',
    g: 'gram',
    kg: 'kilogram',
    ml: 'mililitr',
    cl: 'centylitr',
    dl: 'decylitr',
    l: 'litr',
    szt: 'sztuka',
    cm: 'centymetr',
    m: 'metr',
    opak: 'opakowanie',
  },
  ru: {
    mg: 'мг',
    g: 'грамм',
    kg: 'килограмм',
    ml: 'миллилитр',
    cl: 'сантилитр',
    dl: 'децилитр',
    l: 'литр',
    szt: 'штука',
    cm: 'сантиметр',
    m: 'метр',
    opak: 'упаковка',
  },
};

export function unitShort(unit: string, locale: Locale): string {
  return shortUnits[locale]?.[unit] ?? unit;
}

export function measureLabel(unit: string, locale: Locale): string {
  return fullMeasures[locale]?.[unit] ?? unit;
}
