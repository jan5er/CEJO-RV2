import React, { useEffect, useRef, useImperativeHandle } from 'react';
import {
  Map as MapGL,
  NavigationControl,
  Marker,
  Popup,
  LngLatBounds,
  type Point,
  type FilterSpecification,
  type LayerSpecification,
  type LngLat,
  type ExpressionSpecification,
  GeoJSONSource,
} from 'maplibre-gl';
import styles from './WorldMap.module.css';
import 'maplibre-gl/dist/maplibre-gl.css';
import type {
  Feature,
  FeatureCollection,
  GeoJsonProperties,
  Geometry,
  LineString,
  Point as GeoJsonPoint,
  Position,
} from 'geojson';

const INITIAL_VIEW = {
  center: [4, 52.5] as [number, number],
  zoom: 3.6,
};
const NOTHING_FILTER: FilterSpecification = ['==', ['get', 'country'], ''];

const COUNTRY_FILL_COLOR: ExpressionSpecification = [
  'match',
  ['get', 'country'],

  ['Albania', 'Cyprus No Mans Area', 'Czechia', 'Finland', 'Iceland', 'Italy', 'Lithuania', 'Netherlands', 'Republic of Serbia', 'Ukraine'],
  '#4bd472',

  ['Estonia', 'France', 'Greece', 'Hungary', 'Kosovo', 'Malta', 'Norway', 'Poland', 'Portugal', 'Vatican'],
  '#da0468',

  ['Austria', 'Belgium', 'Cyprus', 'Denmark', 'Montenegro', 'Romania', 'Russia', 'Spain', 'Sweden', 'United Kingdom'],
  '#d22a04',

  ['Croatia', 'Latvia', 'Luxembourg', 'Moldova', 'Monaco', 'North Macedonia', 'Northern Cyprus', 'San Marino', 'Switzerland', 'Turkey'],
  '#3807dc',

  ['Andorra', 'Belarus', 'Bosnia and Herzegovina', 'Bulgaria', 'Germany', 'Ireland', 'Liechtenstein', 'Slovakia', 'Slovenia'],
  '#d89206',

  ['Australia', 'Fiji', 'Kiribati', 'Marshall Islands', 'Micronesia'],
  '#4bd472',

  ['Nauru', 'New Zealand', 'Palau', 'Papua New Guinea', 'Samoa'],
  '#da0468',

  ['Solomon Islands', 'Tonga', 'Tuvalu', 'Vanuatu'],
  '#d22a04',

  ['American Samoa', 'Cook Islands', 'Guam'],
  '#3807dc',

  ['French Polynesia', 'New Caledonia', 'Niue', 'Tokelau', 'Wallis and Futuna'],
  '#d89206',

  ['Antigua and Barbuda', 'Bahamas', 'Barbados', 'Belize', 'Dominica'],
  '#4bd472',

  ['Dominican Republic', 'Grenada', 'Guatemala', 'Haiti', 'Honduras'],
  '#da0468',

  ['Jamaica', 'Canada', 'Costa Rica', 'Cuba', 'Mexico'],
  '#d22a04',

  ['Nicaragua', 'Panama', 'El Salvador', 'Saint Kitts and Nevis'],
  '#3807dc',

  ['Saint Lucia', 'Saint Vincent and the Grenadines', 'Trinidad and Tobago', 'United States'],
  '#d89206',

  [
    'Afghanistan', 'Armenia', 'Azerbaijan', 'Bahrain',
    'Bangladesh', 'Bhutan', 'Brunei', 'Cambodia',
    'China'
  ],
  '#4bd472',

  [
    'Georgia', 'India', 'Indonesia', 'Iran', 'Iraq',
    'Israel', 'Japan', 'Jordan', 'Kazakhstan', 'Kuwait'
  ],
  '#da0468',

  [
    'Kyrgyzstan', 'Laos', 'Lebanon', 'Malaysia', 'Maldives',
    'Mongolia', 'Myanmar', 'Nepal', 'North Korea', 'Oman'
  ],
  '#d22a04',

  [
    'Pakistan', 'Palestine', 'Philippines', 'Qatar',
    'Saudi Arabia', 'Singapore', 'South Korea', 'Sri Lanka', 'Syria'
  ],
  '#3807dc',

  [
    'Tajikistan', 'Thailand', 'Timor-Leste',
    'Turkmenistan', 'United Arab Emirates', 'Uzbekistan',
    'Vietnam', 'Yemen'
  ],
  '#d89206',

  ['Argentina', 'Bolivia', 'Brazil'],
  '#4bd472',

  ['Chile', 'Ecuador', 'Guyana'],
  '#da0468',

  ['Colombia', 'Paraguay'],
  '#d22a04',

  ['Peru', 'Suriname'],
  '#3807dc',

  ['Uruguay', 'Venezuela'],
  '#d89206',

  [
    'Algeria', 'Angola', 'Benin', 'Botswana',
    'Burkina Faso', 'Burundi', 'Cameroon',
    'Cape Verde', 'Central African Republic',
    'Chad', 'Comoros',
  ],
  '#4bd472',

  [
    'Democratic Republic of the Congo', 'Djibouti',
    'Egypt', 'Equatorial Guinea', 'Eritrea',
    'Eswatini', 'Ethiopia', 'Gabon', 'Gambia',
    'Ghana', 'Guinea',
  ],
  '#da0468',

  [
    'Guinea-Bissau', 'Ivory Coast', 'Kenya',
    'Lesotho', 'Liberia', 'Libya', 'Madagascar',
    'Malawi', 'Mali', 'Mauritania', 'Mauritius',
  ],
  '#d22a04',

  [
    'Morocco', 'Mozambique', 'Namibia', 'Niger',
    'Nigeria', 'Republic of the Congo', 'Rwanda',
    'São Tomé and Príncipe', 'Senegal', 'Seychelles',
    'Sierra Leone',
  ],
  '#3807dc',

  [
    'Somalia', 'South Africa', 'South Sudan', 'Sudan',
    'Tanzania', 'Togo', 'Uganda', 'Tunisia',
    'Zambia', 'Zimbabwe',
  ],
  '#d89206',

  '#daa208',
];
const COUNTRY_OUTLINE_COLOR = '#f5f5f5';

const COUNTRY_COLORS: Record<string, string> = {
  //Europe
  Albania: '#4bd472',
  'Cyprus No Mans Area': '#4bd472',
  Czechia: '#4bd472',
  Finland: '#4bd472',
  Iceland: '#4bd472',
  Italy: '#4bd472',
  Lithuania: '#4bd472',
  Netherlands: '#4bd472',
  'Republic of Serbia': '#4bd472',
  Ukraine: '#4bd472',

  Estonia: '#da0468',
  France: '#da0468',
  Greece: '#da0468',
  Hungary: '#da0468',
  Kosovo: '#da0468',
  Malta: '#da0468',
  Norway: '#da0468',
  Poland: '#da0468',
  Portugal: '#da0468',
  Vatican: '#da0468',

  Austria: '#d22a04',
  Belgium: '#d22a04',
  Cyprus: '#d22a04',
  Denmark: '#d22a04',
  Montenegro: '#d22a04',
  Romania: '#d22a04',
  Russia: '#d22a04',
  Spain: '#d22a04',
  Sweden: '#d22a04',
  'United Kingdom': '#d22a04',

  Croatia: '#3807dc',
  Latvia: '#3807dc',
  Luxembourg: '#3807dc',
  Moldova: '#3807dc',
  Monaco: '#3807dc',
  'North Macedonia': '#3807dc',
  'Northern Cyprus': '#3807dc',
  'San Marino': '#3807dc',
  Switzerland: '#3807dc',
  Turkey: '#3807dc',

  Andorra: '#d89206',
  Belarus: '#d89206',
  'Bosnia and Herzegovina': '#d89206',
  Bulgaria: '#d89206',
  Germany: '#d89206',
  Ireland: '#d89206',
  Liechtenstein: '#d89206',
  Slovakia: '#d89206',
  Slovenia: '#d89206',

  //Oceania
  Australia: '#4bd472',
  Fiji: '#4bd472',
  Kiribati: '#4bd472',
  'Marshall Islands': '#4bd472',
  Micronesia: '#4bd472',

  Nauru: '#da0468',
  'New Zealand': '#da0468',
  Palau: '#da0468',
  'Papua New Guinea': '#da0468',
  Samoa: '#da0468',

  'Solomon Islands': '#d22a04',
  Tonga: '#d22a04',
  Tuvalu: '#d22a04',
  Vanuatu: '#d22a04',

  'American Samoa': '#3807dc',
  'Cook Islands': '#3807dc',
  Guam: '#3807dc',

  'French Polynesia': '#d89206',
  'New Caledonia': '#d89206',
  Niue: '#d89206',
  Tokelau: '#d89206',
  'Wallis and Futuna': '#d89206',

  // North America
  'Antigua and Barbuda': '#4bd472',
  Bahamas: '#4bd472',
  Barbados: '#4bd472',
  Belize: '#4bd472',
  Dominica: '#4bd472',

  'Dominican Republic': '#da0468',
  Grenada: '#da0468',
  Guatemala: '#da0468',
  Haiti: '#da0468',
  Honduras: '#da0468',

  Jamaica: '#d22a04',
  Canada: '#d22a04',
  'Costa Rica': '#d22a04',
  Cuba: '#d22a04',
  Mexico: '#d22a04',

  Nicaragua: '#3807dc',
  Panama: '#3807dc',
  'El Salvador': '#3807dc',
  'Saint Kitts and Nevis': '#3807dc',

  'Saint Lucia': '#d89206',
  'Saint Vincent and the Grenadines': '#d89206',
  'Trinidad and Tobago': '#d89206',
  'United States': '#d89206',

  // Asia
  Afghanistan: '#4bd472',
  Armenia: '#4bd472',
  Azerbaijan: '#4bd472',
  Bahrain: '#4bd472',
  Bangladesh: '#4bd472',
  Bhutan: '#4bd472',
  Brunei: '#4bd472',
  Cambodia: '#4bd472',
  China: '#4bd472',

  Georgia: '#da0468',
  India: '#da0468',
  Indonesia: '#da0468',
  Iran: '#da0468',
  Iraq: '#da0468',
  Israel: '#da0468',
  Japan: '#da0468',
  Jordan: '#da0468',
  Kazakhstan: '#da0468',
  Kuwait: '#da0468',

  Kyrgyzstan: '#d22a04',
  Laos: '#d22a04',
  Lebanon: '#d22a04',
  Malaysia: '#d22a04',
  Maldives: '#d22a04',
  Mongolia: '#d22a04',
  Myanmar: '#d22a04',
  Nepal: '#d22a04',
  'North Korea': '#d22a04',
  Oman: '#d22a04',

  Pakistan: '#3807dc',
  Palestine: '#3807dc',
  Philippines: '#3807dc',
  Qatar: '#3807dc',
  'Saudi Arabia': '#3807dc',
  Singapore: '#3807dc',
  'South Korea': '#3807dc',
  'Sri Lanka': '#3807dc',
  Syria: '#3807dc',

  Tajikistan: '#d89206',
  Thailand: '#d89206',
  'Timor-Leste': '#d89206',
  Turkmenistan: '#d89206',
  'United Arab Emirates': '#d89206',
  Uzbekistan: '#d89206',
  Vietnam: '#d89206',
  Yemen: '#d89206',

  // South America
  Argentina: '#4bd472',
  Bolivia: '#4bd472',
  Brazil: '#4bd472',

  Chile: '#da0468',
  Ecuador: '#da0468',
  Guyana: '#da0468',

  Colombia: '#d22a04',
  Paraguay: '#d22a04',

  Peru: '#3807dc',
  Suriname: '#3807dc',

  Uruguay: '#d89206',
  Venezuela: '#d89206',

  // Africa
  Algeria: '#4bd472',
  Angola: '#4bd472',
  Benin: '#4bd472',
  Botswana: '#4bd472',
  'Burkina Faso': '#4bd472',
  Burundi: '#4bd472',
  Cameroon: '#4bd472',
  'Cape Verde': '#4bd472',
  'Central African Republic': '#4bd472',
  Chad: '#4bd472',
  Comoros: '#4bd472',

  'Democratic Republic of the Congo': '#da0468',
  Djibouti: '#da0468',
  Egypt: '#da0468',
  'Equatorial Guinea': '#da0468',
  Eritrea: '#da0468',
  Eswatini: '#da0468',
  Ethiopia: '#da0468',
  Gabon: '#da0468',
  Gambia: '#da0468',
  Ghana: '#da0468',
  Guinea: '#da0468',

  'Guinea-Bissau': '#d22a04',
  'Ivory Coast': '#d22a04',
  Kenya: '#d22a04',
  Lesotho: '#d22a04',
  Liberia: '#d22a04',
  Libya: '#d22a04',
  Madagascar: '#d22a04',
  Malawi: '#d22a04',
  Mali: '#d22a04',
  Mauritania: '#d22a04',
  Mauritius: '#d22a04',

  Morocco: '#3807dc',
  Mozambique: '#3807dc',
  Namibia: '#3807dc',
  Niger: '#3807dc',
  Nigeria: '#3807dc',
  'Republic of the Congo': '#3807dc',
  Rwanda: '#3807dc',
  'São Tomé and Príncipe': '#3807dc',
  Senegal: '#3807dc',
  Seychelles: '#3807dc',
  'Sierra Leone': '#3807dc',

  Somalia: '#d89206',
  'South Africa': '#d89206',
  'South Sudan': '#d89206',
  Sudan: '#d89206',
  Tanzania: '#d89206',
  Togo: '#d89206',
  Tunisia: '#d89206',
  Uganda: '#d89206',
  Zambia: '#d89206',
  Zimbabwe: '#d89206',

};

const getCountryColor = (country: unknown) =>
  typeof country === 'string' ? COUNTRY_COLORS[country] ?? '#daa208' : '#daa208';

const ANSWER_LINE_SOURCE = 'answer-connector-source';
const ANSWER_LINE_LAYER = 'answer-connector-layer';
const MISSING_COUNTRY_COLOR = '#d9d9d9';
const POINTS_SOURCE = 'points';
const POINTS_LAYER = 'points-layer';
const NO_POINTS: FeatureCollection<GeoJsonPoint> = { type: 'FeatureCollection', features: [] };

export interface WorldMapRefHandle {
  remove: (r: Marker | Popup) => void;
  addMarker: (lngLat: LngLat) => Marker | null;
  addPopup: (lngLat: LngLat, content: string) => Popup | null;
  clear: () => void;
  highlightCountries: (countries: string[] | null) => void;
  showAnswerLocation: (lngLat: LngLat) => void;
  addDottedLine: (start: LngLat, end: LngLat) => void;

  addAnswerMarker: (lngLat: LngLat) => Marker | null;
  addAnswerPopup: (
    lngLat: LngLat,
    locationName: string,
    fact: string,
    distance: string,
    distanceTier: 'good' | 'medium' | 'far',
  ) => Popup | null;
}

export type WorldMapClickEvent = {
  country?: string;
  city?: string;
  // Lastnost id kliknjene točke iz points
  pointId?: string | number;
  point: Point;
  lngLat: LngLat;
};

export type WorldMapDisplay = {
  country?: boolean;
  city?: boolean;
  // Zoom in kompas; se prikaže ali skrije tudi ob spremembi med delovanjem
  navigation?: boolean;
  // Imena držav, mest in morij za prosto raziskovanje; kvizi jih skrijejo, ker bi izdala odgovore
  labels?: boolean;
};

type MapProps = {
  display?: WorldMapDisplay;
  geojson: FeatureCollection<Geometry, GeoJsonProperties>;
  points?: FeatureCollection<GeoJsonPoint, GeoJsonProperties>;
  // Barve po imenu države za tematsko karto; države brez barve so sive
  countryColors?: Record<string, string> | null;

  onLoaded?: () => void;
  onClick?: (data: WorldMapClickEvent) => void;
};

export type WorldMapProps = MapProps &
  Omit<React.ComponentProps<'div'>, keyof MapProps | 'ref'> & {
    ref?: React.Ref<WorldMapRefHandle>;
  };

const updateSymbolVisibility = (map: MapGL, layer: LayerSpecification) => {
  const id = layer.id;

  const shouldHide =
    layer.type === 'symbol' ||
    /^(road|tunnel|bridge|building|aeroway)/.test(id) ||
    /park|protected|national/i.test(id) ||
    id === 'boundary_3' ||
    [
      'landcover_grass',
      'landcover_ice',
      'landcover_wetland',
      'landcover_sand',
      'landuse_pitch',
      'landuse_track',
      'landuse_cemetery',
      'landuse_hospital',
      'landuse_school',
    ].includes(id);

  if (shouldHide) {
    map.setLayoutProperty(id, 'visibility', 'none');
  }
};

// Plasti s pomembnimi imeni na zemljevidu (države, mesta, morja); cest, točk zanimanja in vasi ne prikazujemo
const LABEL_LAYERS = [
  'label_country_1',
  'label_country_2',
  'label_country_3',
  'label_state',
  'label_city',
  'label_city_capital',
  'label_town',
  'water_name_point_label',
  'water_name_line_label',
];
// Pisave iz sloga zemljevida; prvotna koda za mesta in države je nastavila pisavo, ki je strežnik nima (404)
const LABEL_FONTS: Record<string, string[]> = {
  label_country_1: ['Noto Sans Bold'],
  label_country_2: ['Noto Sans Bold'],
  label_country_3: ['Noto Sans Bold'],
  label_state: ['Noto Sans Italic'],
  label_city: ['Noto Sans Regular'],
  label_city_capital: ['Noto Sans Bold'],
  label_town: ['Noto Sans Regular'],
  water_name_point_label: ['Noto Sans Italic'],
  water_name_line_label: ['Noto Sans Italic'],
};
// Slovenska imena, kjer obstajajo, sicer latinica ali domače ime
const LABEL_TEXT: ExpressionSpecification = [
  'coalesce',
  ['get', 'name:sl'],
  ['get', 'name:latin'],
  ['get', 'name'],
];

const applyLabels = (map: MapGL, show: boolean) => {
  for (const id of LABEL_LAYERS) {
    if (!map.getLayer(id)) continue;
    map.setLayoutProperty(id, 'visibility', show ? 'visible' : 'none');
    if (show) {
      map.setLayoutProperty(id, 'text-field', LABEL_TEXT);
      map.setLayoutProperty(id, 'text-font', LABEL_FONTS[id]);
      // Barvni sloj držav je dodan nad slogom, zato bi pokril imena; premik na vrh jih pokaže
      map.moveLayer(id);
    }
  }
};

const ringArea = (ring: Position[]) =>
  Math.abs(
    ring.reduce((sum, [lng, lat], index) => {
      const [nextLng, nextLat] = ring[(index + 1) % ring.length];
      return sum + lng * nextLat - nextLng * lat;
    }, 0),
  ) / 2;

// Samo največji del države, da čezmorska ozemlja (npr. Francije) ne odmaknejo pogleda iz Evrope
const countryBounds = (feature: Feature<Geometry, GeoJsonProperties>): LngLatBounds | null => {
  const { geometry } = feature;
  if (geometry.type !== 'Polygon' && geometry.type !== 'MultiPolygon') {
    return null;
  }

  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  const mainland = polygons.reduce((largest, polygon) =>
    ringArea(polygon[0]) > ringArea(largest[0]) ? polygon : largest,
  );

  const bounds = new LngLatBounds();
  for (const [lng, lat] of mainland[0]) {
    bounds.extend([lng, lat]);
  }

  return bounds;
};

const pointInRing = (point: LngLat, ring: Position[]) => {
  let inside = false;

  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];

    if (
      (yi > point.lat) !== (yj > point.lat) &&
      point.lng < ((xj - xi) * (point.lat - yi)) / (yj - yi) + xi
    ) {
      inside = !inside;
    }
  }

  return inside;
};

const containsPoint = (
  feature: Feature<Geometry, GeoJsonProperties>,
  point: LngLat,
) => {
  const geometry = feature.geometry;

  if (geometry.type === 'Polygon') {
    return (
      pointInRing(point, geometry.coordinates[0]) &&
      !geometry.coordinates.slice(1).some((ring) => pointInRing(point, ring))
    );
  }

  if (geometry.type === 'MultiPolygon') {
    return geometry.coordinates.some(
      (polygon) =>
        pointInRing(point, polygon[0]) &&
        !polygon.slice(1).some((ring) => pointInRing(point, ring)),
    );
  }

  return false;
};

const applyCountryFill = (map: MapGL, countryColors: Record<string, string> | null | undefined) => {
  const [first, ...rest] = Object.entries(countryColors ?? {});
  const fill: ExpressionSpecification | string = !countryColors
    ? COUNTRY_FILL_COLOR
    : first
      ? ['match', ['get', 'country'], first[0], first[1], ...rest.flat(), MISSING_COUNTRY_COLOR]
      : MISSING_COUNTRY_COLOR;
  map.setPaintProperty('data-layer', 'fill-color', fill);
  map.setPaintProperty('data-layer', 'fill-opacity', countryColors ? 0.85 : 0.38);
};

const createMap = (
  container: HTMLDivElement,
  { display, geojson, points, countryColors }: MapProps,
): MapGL => {
  const map = new MapGL({
    container,
    style: 'https://tiles.openfreemap.org/styles/liberty',
    center: INITIAL_VIEW.center,
    zoom: INITIAL_VIEW.zoom,
    minZoom: 3,
    maxZoom: 10,
    dragPan: true,
    scrollZoom: true,
    boxZoom: false,
    doubleClickZoom: false,
    keyboard: false,
    touchZoomRotate: false,
    dragRotate: false,
  });

  map.once('style.load', () => {
    map.setProjection({ type: 'globe' });
  });

  map.once('load', () => {
    map.getStyle().layers.forEach((layer) => {
      if (layer.type === 'symbol') {
        const isCityLayer = layer.id.includes('city');
        const isCountryLayer = layer.id.includes('country');

        if (isCityLayer || isCountryLayer) {
          map.setLayoutProperty(layer.id, 'text-font', ['Open Sans Regular', 'Arial Unicode MS Regular']);
        }
      }

      updateSymbolVisibility(map, layer);
    });
    applyLabels(map, Boolean(display?.labels));

    if (map.getLayer('water')) {
      map.setPaintProperty('water', 'fill-color', '#b9ddf0bf');
    }

    map.addSource('data', {
      type: 'geojson',
      data: geojson,
    });

    map.addLayer({
      id: 'data-layer',
      type: 'fill',
      source: 'data',
      paint: {
        'fill-color': COUNTRY_FILL_COLOR,
        'fill-opacity': 0.38,
      },
    }, 'water');

    map.addLayer({
      id: 'country-outlines',
      type: 'line',
      source: 'data',
      paint: {
        'line-color': COUNTRY_OUTLINE_COLOR,
        'line-width': 1.7,
        'line-opacity': 0.85,
      },
    });

    map.addLayer({
      id: 'highlight-fill',
      type: 'fill',
      source: 'data',
      filter: NOTHING_FILTER,
      paint: {
        'fill-color': COUNTRY_FILL_COLOR,
        'fill-opacity': 0.73,
      },
    });

    map.addLayer({
      id: 'highlight-line',
      type: 'line',
      source: 'data',
      filter: NOTHING_FILTER,
      paint: {
        'line-color': COUNTRY_OUTLINE_COLOR,
        'line-width': 3.7,
        'line-opacity': 0.95,
      },
    });

    applyCountryFill(map, countryColors);

    map.addSource(POINTS_SOURCE, { type: 'geojson', data: points ?? NO_POINTS });
    map.addLayer({
      id: POINTS_LAYER,
      type: 'circle',
      source: POINTS_SOURCE,
      paint: {
        'circle-radius': 5,
        'circle-color': '#28334f',
        'circle-stroke-color': '#fff',
        'circle-stroke-width': 1.5,
      },
    });
    map.on('mouseenter', POINTS_LAYER, () => {
      map.getCanvas().style.cursor = 'pointer';
    });
    map.on('mouseleave', POINTS_LAYER, () => {
      map.getCanvas().style.cursor = '';
    });
  });

  return map;
};

const centerToContinent = (geojson:  FeatureCollection<Geometry, GeoJsonProperties>, mapInstance: MapGL) => {
  let center: [number, number] = [0, 0];
      geojson.features.find((feature) => {
        switch (feature.properties?.country) {
          // Asia
          case 'China':
            center = [81, 32];
            return true;

          // Europe
          case 'Germany':
            center = [10, 51];
            return true;

          // Africa
          case 'Nigeria':
            center = [8, 9];
            return true;

          // North America
          case 'Canada':
            center = [-98, 39];
            return true;

          // South America
          case 'Brazil':
            center = [-55, -10];
            return true;

          // Oceania
          case 'Australia':
            center = [135, -25];
            return true;

          default:
            return false;
        }
      });

      mapInstance.easeTo({
        center: center,
        zoom: INITIAL_VIEW.zoom,
        duration: 650,
      });
}

const WorldMap = ({ ref, ...props }: WorldMapProps) => {
  const { display, geojson, points, countryColors, onClick, onLoaded, ...rest } = props;

  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<MapGL>(null);
  const markers = useRef<Marker[]>([]);
  const popups = useRef<Popup[]>([]);
  const handlersRef = useRef({ onClick, onLoaded });
  const geojsonRef = useRef(geojson);
  const countryColorsRef = useRef(countryColors);
  const answerColorRef = useRef('#daa208');
  const navigationControl = useRef<NavigationControl | null>(null);

  const getAnswerColor = (lngLat: LngLat) => {
    const feature = geojsonRef.current.features.find((feature) =>
      containsPoint(feature, lngLat),
    );
    const color = getCountryColor(feature?.properties?.country);
    answerColorRef.current = color;
    return color;
  };

  useEffect(() => {
    handlersRef.current.onClick = onClick;
    handlersRef.current.onLoaded = onLoaded;
    geojsonRef.current = geojson;
  }, [onClick, onLoaded, geojson]);

  useEffect(() => {
    if (mapContainer.current && !mapInstance.current) {
      const instance = createMap(mapContainer.current, { display, geojson, points, countryColors });

      instance.on('idle', () => handlersRef.current.onLoaded?.());
      instance.on('click', (event) => {
        const features = instance.queryRenderedFeatures(event.point);
        const clickedPoint = features.find((feature) => feature.layer.id === POINTS_LAYER);
        const relevantFeatures = features.filter((feature) => feature.layer.id === 'data-layer');
        const clickedFeature =
          relevantFeatures.find((feature) => 'city' in feature.properties && 'country' in feature.properties) ??
          relevantFeatures.find((feature) => 'city' in feature.properties || 'country' in feature.properties);

        handlersRef.current.onClick?.({
          lngLat: event.lngLat,
          point: event.point,
          city: clickedFeature?.properties.city,
          pointId: clickedPoint?.properties.id,
          country: clickedFeature?.properties.country,
        });
      });

      mapInstance.current = instance;
    }

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
        navigationControl.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (mapInstance.current && mapInstance.current!.isStyleLoaded()) {
      //Update date on the map
      const source = mapInstance.current.getSource('data') as GeoJSONSource | undefined;
      if (source) {
        source.setData(geojson);
      } else {
        mapInstance.current.addSource('data', { type: 'geojson', data: geojson });
      }

      geojsonRef.current = geojson;

      // Update paint properties
      applyCountryFill(mapInstance.current, countryColorsRef.current);
      mapInstance.current.setPaintProperty('country-outlines', 'line-color', COUNTRY_OUTLINE_COLOR);
      mapInstance.current.setPaintProperty('highlight-fill', 'fill-color', COUNTRY_FILL_COLOR);
      mapInstance.current.setPaintProperty('highlight-line', 'line-color', COUNTRY_OUTLINE_COLOR);

      centerToContinent(geojson, mapInstance.current);
    }
  }, [geojson]);

  useEffect(() => {
    countryColorsRef.current = countryColors;
    const map = mapInstance.current;
    if (!map) return;
    const apply = () => applyCountryFill(map, countryColorsRef.current);
    if (map.getLayer('data-layer')) apply();
    else map.once('load', apply);
  }, [countryColors]);

  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;
    const apply = () => (map.getSource(POINTS_SOURCE) as GeoJSONSource | undefined)?.setData(points ?? NO_POINTS);
    if (map.getSource(POINTS_SOURCE)) apply();
    else map.once('load', apply);
  }, [points]);

  // Prikaz se lahko spremeni med delovanjem (npr. ob izbiri načina igre), zato ga uveljavljamo v efektih
  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;
    const apply = () => {
      if (display?.navigation && !navigationControl.current) {
        navigationControl.current = new NavigationControl();
        map.addControl(navigationControl.current, 'top-right');
      } else if (!display?.navigation && navigationControl.current) {
        map.removeControl(navigationControl.current);
        navigationControl.current = null;
      }
    };
    apply();
  }, [display?.navigation]);

  const showLabels = Boolean(display?.labels);
  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;
    const apply = () => applyLabels(map, showLabels);
    // Plasti obstajajo šele po nalaganju sloga in barvnega sloja držav; do takrat počakamo na 'load'
    if (map.getLayer('data-layer')) apply();
    else map.once('load', apply);
  }, [showLabels]);

  useImperativeHandle(
    ref,
    () => ({
      remove: (element) => {
        if (element instanceof Marker) {
          markers.current = markers.current.filter((marker) => marker !== element);
        } else if (element instanceof Popup) {
          popups.current = popups.current.filter((popup) => popup !== element);
        }
        element.remove();
      },
      clear: () => {
        markers.current.forEach((marker) => marker.remove());
        popups.current.forEach((popup) => popup.remove());
        markers.current = [];
        popups.current = [];

        const map = mapInstance.current;

        if (map?.getLayer(ANSWER_LINE_LAYER)) {
          map.removeLayer(ANSWER_LINE_LAYER);
        }
        if (map?.getSource(ANSWER_LINE_SOURCE)) {
          map.removeSource(ANSWER_LINE_SOURCE);
        }

        if (map?.getLayer('highlight-fill')) {
          map.setFilter('highlight-fill', NOTHING_FILTER);
          map.setFilter('highlight-line', NOTHING_FILTER);
        }

        centerToContinent(geojsonRef.current, map!);        
      },
      showAnswerLocation: (lngLat: LngLat) => {
        const map = mapInstance.current;
        if (!map?.getLayer('highlight-fill')) return;

        const feature = geojsonRef.current.features.find((feature) =>
          containsPoint(feature, lngLat),
        );

        const country = feature?.properties?.country;
        getAnswerColor(lngLat);

        const filter: FilterSpecification =
          typeof country === 'string'
            ? ['==', ['get', 'country'], country]
            : NOTHING_FILTER;

        map.setFilter('highlight-fill', filter);
        map.setFilter('highlight-line', filter);

        centerToContinent(geojsonRef.current, map!);
      },
      addDottedLine: (start, end) => {
        const map = mapInstance.current;
        if (!map) return;
        const answerColor = getAnswerColor(end);

        if (map.getLayer(ANSWER_LINE_LAYER)) {
          map.removeLayer(ANSWER_LINE_LAYER);
        }
        if (map.getSource(ANSWER_LINE_SOURCE)) {
          map.removeSource(ANSWER_LINE_SOURCE);
        }

        const route: Feature<LineString, GeoJsonProperties> = {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: [
              [start.lng, start.lat],
              [end.lng, end.lat],
            ],
          },
        };

        map.addSource(ANSWER_LINE_SOURCE, {
          type: 'geojson',
          data: route,
        });

        map.addLayer({
          id: ANSWER_LINE_LAYER,
          type: 'line',
          source: ANSWER_LINE_SOURCE,
          layout: {
            'line-cap': 'round',
            'line-join': 'round',
          },
          paint: {
            'line-color': answerColor,
            'line-width': 2.5,
            'line-opacity': 0.95,
            'line-dasharray': [0.1, 1.5],
          },
        });
      },
      addAnswerMarker: (lngLat) => {
        const map = mapInstance.current;
        if (!map) return null;
        const answerColor = getAnswerColor(lngLat);

        const marker = new Marker({ color: answerColor })
          .setLngLat(lngLat)
          .addTo(map);

        markers.current.push(marker);
        return marker;
      },
      addAnswerPopup: (lngLat, locationName, fact, distance, distanceTier) => {
        const map = mapInstance.current;
        if (!map) return null;
        const answerColor = getAnswerColor(lngLat);

        const card = document.createElement('div');
        card.className = styles.answerPopup;

        const header = document.createElement('div');
        header.className = styles.answerPopupHeader;

        const titleGroup = document.createElement('div');
        titleGroup.className = styles.answerPopupTitleGroup;

        const dot = document.createElement('span');
        dot.className = styles.answerPopupDot;
        dot.style.backgroundColor = answerColor;

        const title = document.createElement('strong');
        title.className = styles.answerPopupTitle;
        title.textContent = locationName;

        titleGroup.append(dot, title);

        const distanceLabel = document.createElement('span');
        distanceLabel.className = `${styles.answerPopupDistance} ${styles[`answerPopupDistance_${distanceTier}`]}`;
        distanceLabel.textContent = distance;

        header.append(titleGroup, distanceLabel);

        const eyebrow = document.createElement('div');
        eyebrow.className = styles.answerPopupEyebrow;
        eyebrow.style.color = answerColor;
        eyebrow.textContent = 'ALI VEŠ?';

        const factText = document.createElement('p');
        factText.className = styles.answerPopupFact;
        factText.textContent = fact;

        card.append(header, eyebrow, factText);

        const popup = new Popup({
          closeButton: false,
          closeOnClick: false,
          closeOnMove: false,
          anchor: 'left',
          offset: [14, 0],
          maxWidth: '340px',
          className: styles.answerPopupRoot,
        })
          .setLngLat(lngLat)
          .setDOMContent(card)
          .addTo(map);

        popups.current.push(popup);
        return popup;
      },
      highlightCountries: (countries) => {
        const map = mapInstance.current;
        if (!map?.getLayer('highlight-fill')) return;

        const filter: FilterSpecification = countries
          ? ['in', ['get', 'country'], ['literal', countries]]
          : NOTHING_FILTER;

        map.setFilter('highlight-fill', filter);
        map.setFilter('highlight-line', filter);

        if (!countries) {
          return;
        }

        const bounds = new LngLatBounds();

        for (const feature of geojsonRef.current.features) {
          if (countries.includes(feature.properties?.country)) {
            const featureBounds = countryBounds(feature);
            if (featureBounds) bounds.extend(featureBounds);
          }
        }

        if (!bounds.isEmpty()) {
          map.easeTo({
            center: bounds.getCenter(),
            zoom: Math.min(map.getZoom() + 0.65, 6),
            duration: 600,
          });
        }
      },
      addPopup: (lngLat, content) => {
        if (!mapInstance.current) {
          return null;
        }

        const popup = new Popup({ closeButton: false, closeOnClick: false, closeOnMove: false })
          .setLngLat(lngLat)
          .setText(content)
          .addTo(mapInstance.current);

        const popupElement = popup.getElement();
        popupElement.addEventListener('mouseenter', () => {
          popupElement.style.zIndex = '10';
        });
        popupElement.addEventListener('mouseleave', () => {
          popupElement.style.zIndex = '';
        });

        popups.current.push(popup);
        return popup;
      },
      addMarker: (lngLat) => {
        if (!mapInstance.current) {
          return null;
        }

        const marker = new Marker().setLngLat(lngLat).addTo(mapInstance.current);
        markers.current.push(marker);
        return marker;
      },
    }),
    [],
  );

  return <div {...rest} ref={mapContainer} />;
};

export default WorldMap;
