import type { ReactNode } from 'react';
import LoadingSpinner from './LoadingSpinner';
import styles from './InfoPanel.module.css';

export type InfoPanelFact = {
  label: ReactNode;
  value: ReactNode;
  note?: ReactNode;
};

export type InfoPanelOption = {
  id: string;
  label: ReactNode;
};

export type InfoPanelProps = {
  title: ReactNode;
  eyebrow?: ReactNode;
  flag?: ReactNode;
  facts?: InfoPanelFact[];
  options?: InfoPanelOption[];
  activeOptionId?: string;
  optionsLabel?: string;
  onOptionChange?: (id: string) => void;
  isLoading?: boolean;
  loadingLabel?: string;
  message?: ReactNode;
  closeLabel: string;
  onClose: () => void;
  children?: ReactNode;
};

const InfoPanel = ({
  title,
  eyebrow,
  flag,
  facts = [],
  options = [],
  activeOptionId,
  optionsLabel,
  onOptionChange,
  isLoading = false,
  loadingLabel,
  message,
  closeLabel,
  onClose,
  children,
}: InfoPanelProps) => (
  <section className={styles.panel} aria-busy={isLoading}>
    <header className={styles.header}>
      {flag && <span className={styles.flag}>{flag}</span>}
      <div className={styles.heading}>
        {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
        <h2 className={styles.title}>{title}</h2>
      </div>
      <button className={styles.close} type="button" aria-label={closeLabel} title={closeLabel} onClick={onClose}>
        <span aria-hidden="true">×</span>
      </button>
    </header>

    {isLoading ? (
      <LoadingSpinner className={styles.spinner} role="status" aria-label={loadingLabel} />
    ) : (
      <>
        {message && <p className={styles.message}>{message}</p>}

        {facts.length > 0 && (
          <dl className={styles.facts}>
            {facts.map((fact, index) => (
              <div className={styles.fact} key={index}>
                <dt>{fact.label}</dt>
                <dd>
                  {fact.value}
                  {fact.note && <span className={styles.note}>{fact.note}</span>}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {options.length > 1 && (
          <div className={styles.options} role="group" aria-label={optionsLabel}>
            {options.map((option) => (
              <button
                key={option.id}
                className={styles.option}
                type="button"
                aria-pressed={option.id === activeOptionId}
                onClick={() => onOptionChange?.(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}

        {children}
      </>
    )}
  </section>
);

export default InfoPanel;
