import { getCopy } from '../i18n';
import type { Locale } from '../lib/types';

export interface HeaderProps {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  hasEndpoint: boolean;
  onGoHome: () => void;
  isHome: boolean;
}

export function Header({
  locale,
  onLocaleChange,
  hasEndpoint,
  onGoHome,
  isHome,
}: HeaderProps) {
  const copy = getCopy(locale);

  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="header-brand-group">
          <button
            type="button"
            className="brand-button"
            onClick={onGoHome}
            aria-label={isHome ? 'SnapTBM' : `SnapTBM — ${copy.backToHome}`}
          >
            <svg
              className="brand-mark"
              viewBox="0 0 28 28"
              width="24"
              height="24"
              aria-hidden="true"
            >
              <rect width="28" height="28" rx="2" fill="#222C32" />
              <ellipse
                cx="14"
                cy="14.5"
                rx="9.5"
                ry="8.5"
                transform="rotate(-8 14 14.5)"
                fill="none"
                stroke="#D93A12"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <ellipse
                cx="14.5"
                cy="13.8"
                rx="9.8"
                ry="8"
                transform="rotate(6 14.5 13.8)"
                fill="none"
                stroke="#D93A12"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeOpacity="0.88"
              />
              <path
                d="M12.2 10.7 L14.8 9 L16.2 9 L16.2 19 L14 19 L14 11.4 L12.2 12.5 Z"
                fill="#FFFFFF"
              />
            </svg>
            <span className="brand-wordmark">SnapTBM</span>
          </button>
          <span className="header-divider" aria-hidden="true" />
          <span className="header-tagline">{copy.brandTagline}</span>
        </div>

        <div className="header-controls">
          <div
            className="locale-toggle"
            role="group"
            aria-label={copy.localeToggleGroup}
          >
            <button
              type="button"
              className={`locale-btn${locale === 'ko' ? ' is-active' : ''}`}
              aria-pressed={locale === 'ko'}
              onClick={() => onLocaleChange('ko')}
            >
              {copy.localeLabelKo}
            </button>
            <button
              type="button"
              className={`locale-btn${locale === 'en' ? ' is-active' : ''}`}
              aria-pressed={locale === 'en'}
              onClick={() => onLocaleChange('en')}
            >
              {copy.localeLabelEn}
            </button>
          </div>

          <span
            className={`engine-badge${hasEndpoint ? ' is-bedrock' : ' is-demo'}`}
            title={hasEndpoint ? copy.footerBedrock : copy.footerDemo}
          >
            <span className="engine-dot" aria-hidden="true" />
            <span className="engine-text">
              {hasEndpoint ? copy.engineBedrock : copy.engineDemo}
            </span>
          </span>
        </div>
      </div>
    </header>
  );
}
