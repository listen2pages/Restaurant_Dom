import serviceMessages from './service-messages.json';
import type { Locale } from './routing';
import { globalMessages } from './global-messages';

const dictionaries: Record<'en' | 'ru', Record<string, string>> = serviceMessages;

function translateDynamic(text: string, locale: 'en' | 'ru'): string | null {
  let match = /^(?:Analiza AI niedostępna|Usługa AI jest niedostępna) \((\d+)\)\. Spróbuj ponownie\.$/.exec(text);
  if (match) {
    return locale === 'en'
      ? `AI service is unavailable (${match[1]}). Try again.`
      : `Сервис ИИ недоступен (${match[1]}). Попробуйте снова.`;
  }

  match = /^Wiersz (\d+): (.+)$/.exec(text);
  if (match) {
    const rest = translate(match[2], locale);
    return locale === 'en' ? `Row ${match[1]}: ${rest}` : `Строка ${match[1]}: ${rest}`;
  }

  match = /^(\d+) wierszy ma daty poza wybranym miesiącem; nie wliczono ich do tego raportu\.$/.exec(text);
  if (match) {
    return locale === 'en'
      ? `${match[1]} rows have dates outside the selected month and were excluded from this report.`
      : `${match[1]} строк содержат даты вне выбранного месяца и не включены в этот отчёт.`;
  }

  match = /^Brak sprzedaży z datą w miesiącu ([^.]+)\. (?:Daty w pliku: ([^—]+) — ([^.]+)\. Miesiące: ([^.]+)\.|Plik nie zawiera pozycji sprzedaży\.) Wybierz miesiąc zgodny z datami sprzedaży albo sprawdź kolumnę i format dat w mapowaniu\. Miesiąc przesłania pliku nie zmienia dat sprzedaży\.$/.exec(text);
  if (match) {
    const [, period, firstDate, lastDate, monthsRaw] = match;
    if (firstDate && lastDate && monthsRaw) {
      const months = monthsRaw.replace(/ wierszy\)/g, locale === 'en' ? ' rows)' : ' строк)');
      return locale === 'en'
        ? `No sales dated in ${period}. Dates in file: ${firstDate.trim()} — ${lastDate.trim()}. Months: ${months}. Select a month matching the sales dates or check the date column and format in mapping. The upload month does not change sales dates.`
        : `Нет продаж с датой в месяце ${period}. Даты в файле: ${firstDate.trim()} — ${lastDate.trim()}. Месяцы: ${months}. Выберите месяц, соответствующий датам продаж, или проверьте столбец и формат дат. Месяц загрузки файла не меняет даты продаж.`;
    }
    return locale === 'en'
      ? `No sales dated in ${period}. The file contains no sales rows. Select a month matching the sales dates or check the date column and format in mapping.`
      : `Нет продаж с датой в месяце ${period}. Файл не содержит строк продаж. Выберите месяц, соответствующий датам продаж, или проверьте столбец и формат дат.`;
  }

  match = /^Sprawdź kolumnę: (.+)\.$/.exec(text);
  if (match) {
    return locale === 'en' ? `Check column: ${match[1]}.` : `Проверьте столбец: ${match[1]}.`;
  }

  match = /^Nieprawidłowe ustawienie (lineFile|moneyMode|tipMode|dateFormat): (.+)$/.exec(text);
  if (match) {
    return locale === 'en'
      ? `Invalid ${match[1]} setting: ${match[2]}`
      : `Некорректная настройка ${match[1]}: ${match[2]}`;
  }

  return null;
}

export function translate(text: string, locale: Locale): string {
  if (locale !== 'en' && globalMessages[text]) {
    return globalMessages[text][locale];
  }
  if (locale !== 'en') {
    const prefix = Object.keys(globalMessages).find(k => k.endsWith(' ') && text.startsWith(k));
    if (prefix) return globalMessages[prefix][locale] + text.slice(prefix.length);
  }
  if (locale === 'pl') return text;
  const dictionary = dictionaries[locale];
  if (dictionary[text]) return dictionary[text];
  const dynamic = translateDynamic(text, locale);
  if (dynamic) return dynamic;
  // Validation messages may append an unchanged user-entered name or number.
  const prefix = Object.keys(dictionary)
    .filter(key => key.endsWith(' ') || key.endsWith(':'))
    .sort((a, b) => b.length - a.length)
    .find(key => text.startsWith(key));
  return prefix ? dictionary[prefix] + text.slice(prefix.length) : text;
}
