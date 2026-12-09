import type { ReactNode } from 'react';
import styles from './MapLegend.module.css';

export type MapLegendItem = {
  color: string;
  label: ReactNode;
};

export type MapLegendOption = {
  id: string;
  label: ReactNode;
};

export type MapLegendProps = {
  title: ReactNode;
  options: MapLegendOption[];
  activeOptionId: string;
  onOptionChange: (id: string) => void;
  items?: MapLegendItem[];
  note?: ReactNode;
  className?: string;
};

const MapLegend = ({ title, options, activeOptionId, onOptionChange, items = [], note, className }: MapLegendProps) => (
  <section className={[styles.legend, className].filter(Boolean).join(' ')}>
    <fieldset className={styles.options}>
      <legend className={styles.title}>{title}</legend>
      {options.map((option) => (
        <label key={option.id} className={styles.option}>
          <input
            type="radio"
            name="map-legend-option"
            value={option.id}
            checked={option.id === activeOptionId}
            onChange={() => onOptionChange(option.id)}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </fieldset>

    {items.length > 0 && (
      <ul className={styles.items}>
        {items.map((item, index) => (
          <li key={index} className={styles.item}>
            <span className={styles.swatch} style={{ background: item.color }} />
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    )}

    {note && <p className={styles.note}>{note}</p>}
  </section>
);

export default MapLegend;
