# Map component library

A React component library featuring reusable UI components and an interactive Europe map.
Components that display copy accept it through props, so consuming applications control
the wording and can localize it.

## Install

The library expects React 19 and MapLibre GL:

```sh
npm install map-component react react-dom maplibre-gl
```

## Use

Import the components you need and include the library stylesheet once in your app:

```tsx
import europeGeoJson from './europe.geo.json';
import type { FeatureCollection } from 'geojson';
import { EuropeMap, type EuropeMapProps } from 'map-component';
import 'map-component/style.css';

const mapProps: EuropeMapProps = {
  display: { country: true, city: true },
  geojson: europeGeoJson as FeatureCollection,
  style: { width: '100%', height: '500px' },
  onClick: ({ country, city }) => console.log({ country, city }),
};

export function MapView() {
  return <EuropeMap {...mapProps} />;
}
```

Available exports: `Card`, `CardsModal`, `ClimateChart`, `EuropeMap`, `FloatingPanel`, `GameButton`, `InfoPanel`, `MapLegend`,
`GameplayInstructions`, `Leaderboards`, `LoadingSpinner`, `Modal`, `Overlay`,
`PlayerScore`, `QuestionPanel`, and `ResultSummary`.

Use `FloatingPanel` to position content over a relative container. It handles
responsive placement while the child keeps its own visual styles:

```tsx
import { FloatingPanel } from 'map-component';

<FloatingPanel position="top-right">
  <div>Custom overlay content</div>
</FloatingPanel>
```

Positions are `top-left`, `top-right`, `bottom-center`, and `bottom-right`. Use
`mobilePosition` to change position on small screens and `size="wide"` for wider
content.

`PlayerScore` and `Leaderboards` position themselves and should not be wrapped in an
additional `FloatingPanel`.

Text displayed by `GameplayInstructions`, `QuestionPanel`, and `ResultSummary` is
provided by the consuming application. Supply `GameplayInstructions` with its heading,
description, and `steps`; pass question and button labels to `QuestionPanel`; and pass
a `ResultSummaryContent` object plus `pointsPerCorrectAnswer` to `ResultSummary`.
Display content such as labels, question prompts, and player names accepts
`React.ReactNode`, so it can include formatted elements as well as plain text.
`GameButton` accepts optional label content. Set `hover` to reveal its label on hover
or keyboard focus; without `hover`, the label remains visible.
`CardsModal` can show an icon-only back button with a `backButton` object containing an
`onClick` callback and accessible `label`.

`Leaderboards` accepts its copy as a `content` prop, keeping text configurable by the
app using the component:

```tsx
import {
  Leaderboards,
  type LeaderboardContent,
  type LeaderboardEntry,
  type LeaderboardTab,
} from 'map-component';

const entries: LeaderboardEntry[] = [];
const tabs: LeaderboardTab[] = [
  { id: 'classroom', label: 'Classroom' },
  { id: 'school', label: 'School' },
];
const content: LeaderboardContent = {
  eyebrow: 'THE CLASSROOM CHALLENGE',
  title: 'Top explorers',
  subtitle: 'Every quiz gets you closer to the top.',
  periodLabel: 'WEEKLY',
  scoreNote: 'Earn points by exploring the map',
  tabsLabel: 'Leaderboard categories',
  youLabel: 'YOU',
  pointsLabel: 'pts',
  emptyState: 'No scores yet. Be the first to play!',
  currentPlayerSummary: (rank) => <>You are currently #{rank}.</>,
};

<Leaderboards
  entries={entries}
  currentPlayerName="Explorer"
  content={content}
  tabs={tabs}
  activeTabId="classroom"
  onTabChange={handleTabChange}
/>;
```

Tabs are optional and generic: the consuming application supplies their IDs and
labels, tracks the active tab, and loads the matching entries. `isLoading` and
`loadingLabel` can be used while those entries are being fetched.

`ClimateChart` draws 12 monthly precipitation bars and a temperature line. The left
axis is in °C and the right in mm; both share gridlines and precipitation starts on the
0 °C line. Month labels and legend text come from `content`, and `annualSummary` is
optional:

```tsx
import { ClimateChart, type ClimateChartContent } from 'map-component';

const content: ClimateChartContent = {
  months: ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'avg', 'sep', 'okt', 'nov', 'dec'],
  temperature: 'Temperatura',
  precipitation: 'Padavine',
  annualSummary: (meanTemperature, totalPrecipitation) => <>{meanTemperature} · {totalPrecipitation} letno</>,
};

<ClimateChart
  title="Ljubljana"
  temperature={[0.4, 2.9, 5.9, 10.2, 14.2, 20.1, 21.6, 21.2, 16.3, 11.5, 5.9, 1.5]}
  precipitation={[85.7, 85.2, 83, 83.8, 140.3, 82.5, 97.5, 88.5, 149, 114.3, 137.2, 98.9]}
  content={content}
/>;
```

The chart fills its container's width. Override `--climate-temperature` and
`--climate-precipitation` on its class to change colors.

`InfoPanel` shows details about a place: a `title`, optional `eyebrow` and `flag`, a
grid of `facts` (`label`, `value` and an optional `note`), and any `children` below
them, such as a `ClimateChart`. Pass `options` with `activeOptionId` and
`onOptionChange` to let the user switch between items; the switcher appears only with
two or more options. `isLoading` shows a spinner and `message` shows a note such as an
error. The panel scrolls when taller than `--info-panel-max-height`.

`WorldMap` accepts `points`, a GeoJSON collection of points drawn as clickable dots.
Clicking a dot passes its `id` property to `onClick` as `pointId`. For a thematic
(choropleth) map, pass `countryColors`, an object mapping each feature's `country`
name to a color; countries without a color are gray. Omit it to restore the default
colors.

`MapLegend` lets the user pick what the map shows from `options` and explains the
colors with `items` (`color` and `label`) and an optional source `note`.

The stylesheet includes the component styles and design-token CSS variables. MapLibre's
CSS is included in that stylesheet.

## Develop

```sh
npm install
npm run demo
npm run build
npm run typecheck
npm run lint
```

`npm run demo` starts the component gallery. It demonstrates every exported
component, including interactive examples for the map, dialogs, question flow,
and results. `npm run build` generates an ESM bundle and TypeScript declarations
in `dist/`.
