import { requestJson } from './api';
import type { ClimateStation, ClimateStationSummary, CountryData, CountryIndicator, IndicatorValue } from './types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isMonthly = (value: unknown): value is number[] =>
  Array.isArray(value) && value.length === 12 && value.every((month) => typeof month === 'number');

const isStationSummary = (value: unknown): value is ClimateStationSummary =>
  isRecord(value) &&
  typeof value.id === 'number' &&
  typeof value.iso3 === 'string' &&
  typeof value.name === 'string' &&
  typeof value.capital === 'boolean' &&
  typeof value.lat === 'number' &&
  typeof value.lng === 'number';

const isStation = (value: unknown): value is ClimateStation =>
  isStationSummary(value) &&
  isRecord(value) &&
  typeof value.elevation === 'number' &&
  typeof value.periodStart === 'number' &&
  typeof value.periodEnd === 'number' &&
  isMonthly(value.temperature) &&
  isMonthly(value.precipitation);

const isStat = (value: unknown): boolean =>
  value === null || (isRecord(value) && typeof value.value === 'number' && typeof value.year === 'number');

export const getClimateStations = async (signal?: AbortSignal): Promise<ClimateStationSummary[]> => {
  const data = await requestJson('/climate', { signal });
  if (!Array.isArray(data) || !data.every(isStationSummary)) {
    throw new TypeError('API returned invalid climate stations');
  }
  return data;
};

export const getClimateStation = async (id: number, signal?: AbortSignal): Promise<ClimateStation> => {
  const data = await requestJson(`/climate/${id}`, { signal });
  if (!isStation(data)) {
    throw new TypeError('API returned an invalid climate station');
  }
  return data;
};

export const getCountryData = async (iso3: string, signal?: AbortSignal): Promise<CountryData> => {
  const data = await requestJson(`/countries/${encodeURIComponent(iso3)}`, { signal });
  if (
    !isRecord(data) ||
    typeof data.iso3 !== 'string' ||
    !isRecord(data.stats) ||
    !Object.values(data.stats).every(isStat) ||
    !Array.isArray(data.stations) ||
    !data.stations.every(isStation)
  ) {
    throw new TypeError('API returned invalid country data');
  }
  return data as unknown as CountryData;
};

export const getIndicatorValues = async (indicator: CountryIndicator, signal?: AbortSignal): Promise<IndicatorValue[]> => {
  const data = await requestJson(`/stats?indicator=${indicator}`, { signal });
  if (
    !Array.isArray(data) ||
    !data.every((row) => isRecord(row) && typeof row.iso3 === 'string' && isStat(row))
  ) {
    throw new TypeError('API returned invalid indicator values');
  }
  return data as IndicatorValue[];
};
