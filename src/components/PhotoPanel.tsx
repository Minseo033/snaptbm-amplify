import { getCopy } from '../i18n';
import type { Hazard, Locale, Report } from '../lib/types';

export interface PhotoPanelProps {
  report: Report;
  locale: Locale;
  selectedHazardId: string | null;
  hoveredHazardId: string | null;
  onSelectHazard: (hazardId: string) => void;
  onHoverHazard: (hazardId: string | null) => void;
}

interface MarkedHazard {
  hazard: Hazard;
  number: number;
  x: number;
  y: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function PhotoPanel({
  report,
  locale,
  selectedHazardId,
  hoveredHazardId,
  onSelectHazard,
  onHoverHazard,
}: PhotoPanelProps) {
  if (!report.image) return null;

  const copy = getCopy(locale);
  const marked: MarkedHazard[] = [];
  report.hazards.forEach((hazard, index) => {
    if (hazard.marker) {
      marked.push({
        hazard,
        number: index + 1,
        x: hazard.marker.x,
        y: hazard.marker.y,
      });
    }
  });

  const altText = report.photoAlt
    ? report.photoAlt[locale]
    : report.imageKind === 'upload'
      ? copy.photoUploadedAlt
      : report.title[locale];

  return (
    <figure className="photo-panel">
      <div className="photo-stage">
        <img src={report.image} alt={altText} className="photo-img" />

        {marked.length > 0 && (
          <>
            <svg
              className="photo-overlay-svg"
              viewBox="0 0 1000 750"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {marked.map(({ hazard, number, x, y }, idx) => {
                const cx = x * 1000;
                const cy = y * 750;
                const isSelected = selectedHazardId === hazard.id;
                const isHovered = hoveredHazardId === hazard.id;
                const isEmphasized = isSelected || isHovered;
                const rotA = -8 + (idx % 3) * 5;
                const rotB = 6 - (idx % 2) * 4;

                const tagSize = 30;
                const tagX = clamp(cx + 34, 12, 1000 - tagSize - 12);
                const tagY = clamp(cy - 48, 12, 750 - tagSize - 12);
                const tagCenterX = tagX + tagSize / 2;
                const tagCenterY = tagY + tagSize / 2;

                return (
                  <g
                    key={hazard.id}
                    className={`grease-marker${isSelected ? ' is-selected' : ''}${
                      isHovered ? ' is-hovered' : ''
                    }`}
                  >
                    {/* Dark contrast underlay for readability on bricks/sunlit concrete */}
                    <ellipse
                      cx={cx}
                      cy={cy}
                      rx={54}
                      ry={44}
                      transform={`rotate(${rotA} ${cx} ${cy})`}
                      fill="none"
                      stroke="#161C20"
                      strokeWidth={isEmphasized ? 13 : 10.5}
                      strokeOpacity="0.42"
                      strokeLinecap="round"
                    />
                    {/* Hand-drawn grease-pencil outer stroke */}
                    <ellipse
                      cx={cx}
                      cy={cy}
                      rx={54}
                      ry={44}
                      transform={`rotate(${rotA} ${cx} ${cy})`}
                      fill="none"
                      stroke="#D93A12"
                      strokeWidth={isEmphasized ? 9 : 7}
                      strokeOpacity={isEmphasized ? 1 : 0.92}
                      strokeLinecap="round"
                    />
                    {/* Slightly offset second pass for grease-pencil double ring */}
                    <ellipse
                      cx={cx + 4}
                      cy={cy - 3}
                      rx={57}
                      ry={41}
                      transform={`rotate(${rotB} ${cx + 4} ${cy - 3})`}
                      fill="none"
                      stroke="#D93A12"
                      strokeWidth={isEmphasized ? 6.5 : 4.5}
                      strokeOpacity={isEmphasized ? 0.96 : 0.8}
                      strokeLinecap="round"
                    />
                    {/* Square number tag at ring top-right */}
                    <g
                      transform={
                        isEmphasized
                          ? `translate(${tagCenterX} ${tagCenterY}) scale(1.12) translate(${-tagCenterX} ${-tagCenterY})`
                          : undefined
                      }
                    >
                      <rect
                        x={tagX}
                        y={tagY}
                        width={tagSize}
                        height={tagSize}
                        rx="2"
                        fill="#D93A12"
                        stroke={isSelected ? '#FFFFFF' : '#161C20'}
                        strokeWidth={isSelected ? 2.5 : 1.5}
                      />
                      <text
                        x={tagCenterX}
                        y={tagCenterY + 1}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#FFFFFF"
                        fontSize="18"
                        fontWeight="600"
                        fontFamily="'IBM Plex Mono', ui-monospace, monospace"
                      >
                        {number}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>

            <div className="photo-hit-layer">
              {marked.map(({ hazard, number, x, y }) => {
                const isSelected = selectedHazardId === hazard.id;
                return (
                  <button
                    key={hazard.id}
                    type="button"
                    className={`photo-marker-btn${isSelected ? ' is-selected' : ''}`}
                    style={{
                      left: `${x * 100}%`,
                      top: `${y * 100}%`,
                    }}
                    aria-label={copy.hazardMarkerAria(number, hazard.title[locale])}
                    aria-pressed={isSelected}
                    onClick={() => onSelectHazard(hazard.id)}
                    onMouseEnter={() => onHoverHazard(hazard.id)}
                    onMouseLeave={() => onHoverHazard(null)}
                    onFocus={() => onHoverHazard(hazard.id)}
                    onBlur={() => onHoverHazard(null)}
                  />
                );
              })}
            </div>
          </>
        )}
      </div>

      <figcaption className="photo-caption">
        {marked.length > 0
          ? copy.photoMarkupHint(marked.length)
          : copy.photoNoMarkupCaption}
      </figcaption>
    </figure>
  );
}
