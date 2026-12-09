import type { ComponentProps, ReactNode } from 'react';
import styles from './ClimateChart.module.css';

export type ClimateChartContent = {
  months: readonly string[];
  temperature: ReactNode;
  precipitation: ReactNode;
  annualSummary?: (meanTemperature: string, totalPrecipitation: string) => ReactNode;
};

type FigureProps = Omit<ComponentProps<'figure'>, 'children' | 'title' | 'content'>;

export type ClimateChartProps = FigureProps & {
  temperature: readonly number[];
  precipitation: readonly number[];
  content: ClimateChartContent;
  title?: ReactNode;
};

const WIDTH = 360;
const HEIGHT = 230;
const PLOT = { left: 34, right: WIDTH - 40, top: 18, bottom: HEIGHT - 24 };
const BAND = (PLOT.right - PLOT.left) / 12;

const temperatureFormat = new Intl.NumberFormat('sl-SI', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const precipitationFormat = new Intl.NumberFormat('sl-SI', { maximumFractionDigits: 0 });

const niceCeil = (value: number) => {
  const power = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => n >= value) ?? 10 * power;
};

// Both axes share gridlines and precipitation 0 sits on the 0 °C line, as on a classic climate chart.
// The precipitation step is at least twice the temperature step (10 °C = 20 mm) and grows to fit wet months.
const scales = (temperature: readonly number[], precipitation: readonly number[]) => {
  const minTemperature = Math.min(0, ...temperature);
  const maxTemperature = Math.max(0, ...temperature);
  const step = maxTemperature - minTemperature <= 40 ? 5 : 10;
  const low = Math.floor(minTemperature / step) * step;
  const high = Math.max(step, Math.ceil(maxTemperature / step) * step);
  const precipitationStep = niceCeil(Math.max(2 * step, Math.max(...precipitation) / (high / step)));

  const temperatureY = (value: number) =>
    PLOT.top + ((high - value) / (high - low)) * (PLOT.bottom - PLOT.top);
  const precipitationY = (value: number) => temperatureY((value / precipitationStep) * step);

  const ticks: number[] = [];
  for (let value = low; value <= high; value += step) {
    ticks.push(value);
  }

  return { step, precipitationStep, ticks, temperatureY, precipitationY };
};

const ClimateChart = ({ temperature, precipitation, content, title, className, ...rest }: ClimateChartProps) => {
  if (temperature.length !== 12 || precipitation.length !== 12 || content.months.length !== 12) {
    throw new Error('ClimateChart needs 12 monthly values and 12 month labels');
  }

  const { step, precipitationStep, ticks, temperatureY, precipitationY } = scales(temperature, precipitation);
  const bandCenter = (month: number) => PLOT.left + (month + 0.5) * BAND;
  const meanTemperature = temperature.reduce((sum, value) => sum + value, 0) / 12;
  const totalPrecipitation = precipitation.reduce((sum, value) => sum + value, 0);

  return (
    <figure {...rest} className={[styles.chart, className].filter(Boolean).join(' ')}>
      {(title || content.annualSummary) && (
        <figcaption className={styles.caption}>
          {title && <span className={styles.title}>{title}</span>}
          {content.annualSummary && (
            <span className={styles.summary}>
              {content.annualSummary(
                `${temperatureFormat.format(meanTemperature)} °C`,
                `${precipitationFormat.format(totalPrecipitation)} mm`,
              )}
            </span>
          )}
        </figcaption>
      )}

      <svg className={styles.svg} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
        <text className={styles.unit} x={PLOT.left - 6} y={PLOT.top - 8} textAnchor="end">
          °C
        </text>
        <text className={styles.unit} x={PLOT.right + 6} y={PLOT.top - 8}>
          mm
        </text>

        {ticks.map((value) => (
          <g key={value}>
            <line
              className={value === 0 ? styles.zeroLine : styles.gridLine}
              x1={PLOT.left}
              x2={PLOT.right}
              y1={temperatureY(value)}
              y2={temperatureY(value)}
            />
            <text className={styles.temperatureTick} x={PLOT.left - 6} y={temperatureY(value)} textAnchor="end">
              {value}
            </text>
            {value >= 0 && (
              <text className={styles.precipitationTick} x={PLOT.right + 6} y={temperatureY(value)}>
                {(value / step) * precipitationStep}
              </text>
            )}
          </g>
        ))}

        {precipitation.map((value, month) => (
          <rect
            key={month}
            className={styles.bar}
            x={PLOT.left + (month + 0.2) * BAND}
            y={precipitationY(value)}
            width={BAND * 0.6}
            height={precipitationY(0) - precipitationY(value)}
          />
        ))}

        <polyline
          className={styles.line}
          points={temperature.map((value, month) => `${bandCenter(month)},${temperatureY(value)}`).join(' ')}
        />
        {temperature.map((value, month) => (
          <circle key={month} className={styles.point} cx={bandCenter(month)} cy={temperatureY(value)} r={2.6} />
        ))}

        {content.months.map((label, month) => (
          <text key={month} className={styles.month} x={bandCenter(month)} y={HEIGHT - 8} textAnchor="middle">
            {label}
          </text>
        ))}

        {content.months.map((label, month) => (
          <rect
            key={month}
            className={styles.hoverBand}
            x={PLOT.left + month * BAND}
            y={PLOT.top}
            width={BAND}
            height={PLOT.bottom - PLOT.top}
          >
            <title>{`${label}: ${temperatureFormat.format(temperature[month])} °C, ${precipitationFormat.format(precipitation[month])} mm`}</title>
          </rect>
        ))}
      </svg>

      <div className={styles.legend} aria-hidden="true">
        <span className={styles.legendItem}>
          <span className={styles.legendBar} />
          {content.precipitation} (mm)
        </span>
        <span className={styles.legendItem}>
          <span className={styles.legendLine} />
          {content.temperature} (°C)
        </span>
      </div>

      <table className={styles.visuallyHidden}>
        <thead>
          <tr>
            <td />
            <th scope="col">{content.temperature} (°C)</th>
            <th scope="col">{content.precipitation} (mm)</th>
          </tr>
        </thead>
        <tbody>
          {content.months.map((label, month) => (
            <tr key={month}>
              <th scope="row">{label}</th>
              <td>{temperatureFormat.format(temperature[month])}</td>
              <td>{precipitationFormat.format(precipitation[month])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
};

export default ClimateChart;
