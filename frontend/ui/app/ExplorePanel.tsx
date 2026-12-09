import { useEffect, useState } from 'react';
import { ClimateChart, InfoPanel, type InfoPanelFact } from '@meridiani/components';
import { ApiError } from '@/api/api';
import { getClimateStation, getCountryData } from '@/api/apiExploreService';
import type { ClimateStation, CountryData, CountryIndicator } from '@/api/types';
import { gameText } from './gameText';
import styles from './ExplorePanel.module.css';

export type ExploreCountry = { iso3: string; iso2: string; name: string };

export type ExploreSelection = { kind: 'country'; iso3: string } | { kind: 'city'; stationId: number };

type ExplorePanelProps = {
  selection: ExploreSelection;
  findCountry: (iso3: string) => ExploreCountry | undefined;
  onSelect: (selection: ExploreSelection) => void;
  onClose: () => void;
};

type Loaded =
  | { kind: 'country'; data: CountryData | null }
  | { kind: 'city'; station: ClimateStation };

const text = gameText.explore;
const INDICATORS: CountryIndicator[] = ['population', 'area', 'gdp_per_capita', 'population_density'];

const regionNames = new Intl.DisplayNames('sl', { type: 'region' });
const integer = new Intl.NumberFormat('sl-SI', { maximumFractionDigits: 0 });
const oneDecimal = new Intl.NumberFormat('sl-SI', { maximumFractionDigits: 1 });
const twoDecimals = new Intl.NumberFormat('sl-SI', { maximumFractionDigits: 2 });

const formatIndicator = (indicator: CountryIndicator, value: number) => {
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

const formatLatLng = (lat: number, lng: number) =>
  `${twoDecimals.format(Math.abs(lat))}° ${lat >= 0 ? 'S' : 'J'}, ${twoDecimals.format(Math.abs(lng))}° ${lng >= 0 ? 'V' : 'Z'}`;

const countryName = (country: ExploreCountry | undefined, iso3: string) => {
  if (!country) return iso3;
  try {
    return regionNames.of(country.iso2) ?? country.name;
  } catch {
    return country.name;
  }
};

const Flag = ({ country }: { country?: ExploreCountry }) =>
  country ? (
    <img
      className={styles.flag}
      src={`https://flagcdn.com/h40/${country.iso2.toLowerCase()}.png`}
      srcSet={`https://flagcdn.com/h80/${country.iso2.toLowerCase()}.png 2x`}
      alt=""
    />
  ) : null;

const ClimateSection = ({ station }: { station: ClimateStation }) => (
  <>
    <ClimateChart
      title={text.climateTitle(station.name)}
      temperature={station.temperature}
      precipitation={station.precipitation}
      content={text.climate}
    />
    <p className={styles.source}>{text.climateSource(station.periodStart, station.periodEnd)}</p>
  </>
);

const ExplorePanel = ({ selection, findCountry, onSelect, onClose }: ExplorePanelProps) => {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stationId, setStationId] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const load = async (): Promise<Loaded> => {
      if (selection.kind === 'city') {
        return { kind: 'city', station: await getClimateStation(selection.stationId, controller.signal) };
      }
      try {
        return { kind: 'country', data: await getCountryData(selection.iso3, controller.signal) };
      } catch (loadError) {
        if (loadError instanceof ApiError && loadError.status === 404) {
          return { kind: 'country', data: null };
        }
        throw loadError;
      }
    };

    void load()
      .then(setLoaded)
      .catch((loadError: unknown) => {
        if (!controller.signal.aborted) {
          setError(gameText.errors.loadPlace(loadError instanceof Error ? loadError.message : String(loadError)));
        }
      });

    return () => controller.abort();
  }, [selection]);

  const closeLabel = text.closeLabel;
  const loadingLabel = text.loadingState;

  if (selection.kind === 'city') {
    const station = loaded?.kind === 'city' ? loaded.station : null;
    const country = station ? findCountry(station.iso3) : undefined;
    const facts: InfoPanelFact[] = station
      ? [
          { label: text.elevationLabel, value: `${integer.format(station.elevation)} m` },
          { label: text.coordinatesLabel, value: formatLatLng(station.lat, station.lng) },
        ]
      : [];

    return (
      <InfoPanel
        title={station?.name ?? '…'}
        eyebrow={station ? text.cityEyebrow(countryName(country, station.iso3), station.capital) : undefined}
        flag={<Flag country={country} />}
        facts={facts}
        isLoading={!station && !error}
        loadingLabel={loadingLabel}
        message={error}
        closeLabel={closeLabel}
        onClose={onClose}
      >
        {station && (
          <>
            <ClimateSection station={station} />
            <button
              className={styles.link}
              type="button"
              onClick={() => onSelect({ kind: 'country', iso3: station.iso3 })}
            >
              {text.showCountry} <span aria-hidden="true">→</span>
            </button>
          </>
        )}
      </InfoPanel>
    );
  }

  const country = findCountry(selection.iso3);
  const data = loaded?.kind === 'country' ? loaded.data : undefined;
  const stations = data?.stations ?? [];
  const station = stations.find((candidate) => candidate.id === stationId) ?? stations[0];
  const facts: InfoPanelFact[] = INDICATORS.flatMap((indicator) => {
    const stat = data?.stats[indicator];
    return stat
      ? [{ label: text.indicators[indicator], value: formatIndicator(indicator, stat.value), note: text.yearNote(stat.year) }]
      : [];
  });

  return (
    <InfoPanel
      title={countryName(country, selection.iso3)}
      eyebrow={text.countryEyebrow}
      flag={<Flag country={country} />}
      facts={facts}
      options={stations.map((candidate) => ({ id: String(candidate.id), label: candidate.name }))}
      activeOptionId={station ? String(station.id) : undefined}
      optionsLabel={text.stationsLabel}
      onOptionChange={(id) => setStationId(Number(id))}
      isLoading={data === undefined && !error}
      loadingLabel={loadingLabel}
      message={error ?? (data === null ? text.noData : undefined)}
      closeLabel={closeLabel}
      onClose={onClose}
    >
      {facts.length > 0 && <p className={styles.source}>{text.countrySource}</p>}
      {station && <ClimateSection station={station} />}
    </InfoPanel>
  );
};

export default ExplorePanel;
