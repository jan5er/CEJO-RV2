import type { CountryIndicator } from '@/api/types';

export const INDICATORS: CountryIndicator[] = ['population', 'area', 'gdp_per_capita', 'population_density'];

// Enobarvna lestvica od svetle do temne; modra bi se zlila z morjem na zemljevidu
export const CLASS_COLORS = ['#fef0d9', '#fdcc8a', '#fc8d59', '#e34a33', '#b30000'];

const integer = new Intl.NumberFormat('sl-SI', { maximumFractionDigits: 0 });
const oneDecimal = new Intl.NumberFormat('sl-SI', { maximumFractionDigits: 1 });
const twoDecimals = new Intl.NumberFormat('sl-SI', { maximumFractionDigits: 2 });

export const formatIndicator = (indicator: CountryIndicator, value: number) => {
  switch (indicator) {
    case 'population':
      return value >= 1_000_000 ? `${twoDecimals.format(value / 1_000_000)} mio.` : integer.format(value);
    case 'gdp_per_capita':
      return `${integer.format(value)} USD`;
    case 'area':
      return `${integer.format(value)} km²`;
    case 'population_density':
      return `${oneDecimal.format(value)} preb./km²`;
  }
};

const roundToTwoDigits = (value: number) => {
  if (value <= 0) return 0;
  const step = 10 ** (Math.floor(Math.log10(value)) - 1);
  return Number((Math.round(value / step) * step).toPrecision(2));
};

// Kvantili, da je v vsakem razredu približno enako držav; meje zaokrožimo na dve števki za berljivo legendo
export const classBreaks = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const breaks: number[] = [];
  for (let index = 1; index < CLASS_COLORS.length; index++) {
    const value = roundToTwoDigits(sorted[Math.floor((index * sorted.length) / CLASS_COLORS.length)]);
    if (value > (breaks.at(-1) ?? 0)) breaks.push(value);
  }
  return breaks;
};

export const classColor = (value: number, breaks: number[]) =>
  CLASS_COLORS[breaks.filter((limit) => value >= limit).length];

const unitOf = (formatted: string) => formatted.replace(/^[\d.,\s]+/, '');

export const classLabels = (indicator: CountryIndicator, breaks: number[]) =>
  [0, ...breaks].map((low, index) => {
    const high = breaks[index];
    if (index === 0) return `< ${formatIndicator(indicator, high)}`;
    if (high === undefined) return `≥ ${formatIndicator(indicator, low)}`;
    const from = formatIndicator(indicator, low);
    const to = formatIndicator(indicator, high);
    // Enoto izpišemo samo enkrat, razen kadar se razlikuje (npr. 550.000 – 1,2 mio.)
    const fromWithoutUnit = unitOf(from) === unitOf(to) ? from.slice(0, from.length - unitOf(from).length).trim() : from;
    return `${fromWithoutUnit} – ${to}`;
  });
