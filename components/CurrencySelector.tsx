'use client';

import { useLocale } from '@/i18n/navigation';
import { useRegionalSettings } from '@/i18n/useRegionalSettings';
import { DEFAULT_DISPLAY_CURRENCY, setPreferredCurrency } from '@/utils/global-settings';

const POPULAR_CURRENCIES: { code: string; label: string }[] = [
  { code: 'USD', label: '$ USD' },
  { code: 'EUR', label: '€ EUR' },
  { code: 'GBP', label: '£ GBP' },
  { code: 'PLN', label: 'zł PLN' },
  { code: 'CHF', label: 'CHF' },
  { code: 'CAD', label: 'C$ CAD' },
  { code: 'AUD', label: 'A$ AUD' },
  { code: 'JPY', label: '¥ JPY' },
  { code: 'SEK', label: 'kr SEK' },
  { code: 'NOK', label: 'kr NOK' },
  { code: 'DKK', label: 'kr DKK' },
  { code: 'CZK', label: 'Kč CZK' },
  { code: 'INR', label: '₹ INR' },
  { code: 'BRL', label: 'R$ BRL' },
  { code: 'MXN', label: 'MX$ MXN' },
  { code: 'AED', label: 'AED' },
  { code: 'TRY', label: '₺ TRY' },
  { code: 'UAH', label: '₴ UAH' },
  { code: 'RUB', label: '₽ RUB' },
];

const POPULAR_SET = new Set(POPULAR_CURRENCIES.map(c => c.code));

const OTHER_CURRENCIES: string[] = (() => {
  try {
    return Intl.supportedValuesOf('currency').filter(code => !POPULAR_SET.has(code));
  } catch {
    return [];
  }
})();

const labels = {
  en: {
    aria: 'Display currency (UI only, numbers stay unchanged)',
    popular: 'Popular currencies',
    all: 'All currencies',
  },
  pl: {
    aria: 'Waluta wyświetlania (tylko interfejs, kwoty bez przeliczania)',
    popular: 'Popularne waluty',
    all: 'Wszystkie waluty',
  },
  ru: {
    aria: 'Валюта отображения (только интерфейс, числа без конвертации)',
    popular: 'Популярные валюты',
    all: 'Все валюты',
  },
};

export default function CurrencySelector() {
  const locale = useLocale();
  const currency = useRegionalSettings() || DEFAULT_DISPLAY_CURRENCY;
  const t = labels[locale] || labels.en;

  return (
    <select
      aria-label={t.aria}
      title={t.aria}
      value={currency}
      className="currency-selector"
      onChange={event => setPreferredCurrency(event.target.value)}
    >
      <optgroup label={t.popular}>
        {POPULAR_CURRENCIES.map(item => (
          <option key={item.code} value={item.code}>
            {item.label}
          </option>
        ))}
      </optgroup>
      {OTHER_CURRENCIES.length > 0 && (
        <optgroup label={t.all}>
          {OTHER_CURRENCIES.map(code => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </optgroup>
      )}
    </select>
  );
}
