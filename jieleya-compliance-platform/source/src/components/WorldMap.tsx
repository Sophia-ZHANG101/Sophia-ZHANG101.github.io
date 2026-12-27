import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import world from 'world-atlas/countries-110m.json';
import { MARKET_INFO } from '../data/markets';
import { PRODUCT_LINES, statusForMarket } from '../data/monitor';
import type { ProductLine, ProductLineStatus } from '../types';

const topo = world as unknown as { objects: { countries: unknown } };
const countries = feature(topo as never, topo.objects.countries as never) as unknown as {
  type: 'FeatureCollection';
  features: Array<{ id?: string; properties: { name?: string } }>;
};
const projection = geoNaturalEarth1().fitExtent(
  [
    [20, 18],
    [700, 350],
  ],
  { type: 'Sphere' },
);
const path = geoPath(projection as never);

const EU_NAMES = new Set([
  'France', 'Germany', 'Italy', 'Spain', 'Portugal', 'Netherlands', 'Belgium', 'Luxembourg', 'Austria', 'Ireland',
  'Denmark', 'Sweden', 'Finland', 'Estonia', 'Latvia', 'Lithuania', 'Poland', 'Czechia', 'Slovakia', 'Hungary',
  'Romania', 'Bulgaria', 'Croatia', 'Slovenia', 'Greece', 'Cyprus', 'Malta',
]);

const NAME_FOR_CODE: Record<string, string> = {
  CN: 'China',
  US: 'United States of America',
  AU: 'Australia',
  MY: 'Malaysia',
  VN: 'Vietnam',
  KZ: 'Kazakhstan',
  GB: 'United Kingdom',
  JP: 'Japan',
  KR: 'South Korea',
  IN: 'India',
  ID: 'Indonesia',
  TH: 'Thailand',
  PH: 'Philippines',
  SG: 'Singapore',
  NZ: 'New Zealand',
  CA: 'Canada',
  MX: 'Mexico',
  BR: 'Brazil',
  AR: 'Argentina',
  CL: 'Chile',
  CO: 'Colombia',
  PE: 'Peru',
  ZA: 'South Africa',
  EG: 'Egypt',
  NG: 'Nigeria',
  KE: 'Kenya',
  MA: 'Morocco',
  SA: 'Saudi Arabia',
  AE: 'United Arab Emirates',
  TR: 'Turkey',
  IR: 'Iran',
  PK: 'Pakistan',
  BD: 'Bangladesh',
};

const TONE_BY_STATUS: Record<ProductLineStatus, string> = {
  compliant: '#2c8a73',
  pending: '#d29b38',
  restricted: '#c55b4d',
  banned: '#9e3d32',
  insufficient: '#a3a79f',
};

function marketAggregate(markets: string[], lines: ProductLine[]): ProductLineStatus {
  const statuses = lines.map((line) => statusForMarket(line, markets[0] ?? ''));
  if (statuses.every((s) => s === 'compliant')) return 'compliant';
  if (statuses.some((s) => s === 'restricted')) return 'restricted';
  if (statuses.some((s) => s === 'banned')) return 'banned';
  if (statuses.some((s) => s === 'pending')) return 'pending';
  return 'insufficient';
}

export function WorldMap({
  focusMarkets,
  onSelectMarket,
  searchQuery = '',
}: {
  focusMarkets: string[];
  onSelectMarket?: (code: string) => void;
  searchQuery?: string;
}) {
  const focusNames = new Set<string>();
  focusMarkets.forEach((code) => {
    if (code === 'EU') EU_NAMES.forEach((name) => focusNames.add(name));
    else if (NAME_FOR_CODE[code]) focusNames.add(NAME_FOR_CODE[code]);
  });
  const filter = searchQuery.trim().toLowerCase();
  const markers = Object.values(MARKET_INFO).filter((market) => market.coords);
  const visibleMarkers = filter
    ? markers.filter((market) => market.name.toLowerCase().includes(filter) || market.code.toLowerCase().includes(filter))
    : markers;

  return (
    <div className="world-map-wrap">
      <svg viewBox="0 0 720 370" className="world-map" role="img" aria-label="全球重点市场地图">
        <path d={path({ type: 'Sphere' } as never) ?? ''} className="world-map-ocean" />
        {countries.features.map((country, index) => {
          const name = country.properties?.name ?? '';
          if (name === 'Antarctica') return null;
          const isFocus = focusNames.has(name);
          return (
            <path
              key={`${country.id ?? name}-${index}`}
              d={path(country as never) ?? ''}
              className={isFocus ? 'world-map-country is-focus' : 'world-map-country'}
            />
          );
        })}
        {visibleMarkers.map((market) => {
          const point = projection(market.coords ?? [0, 0]);
          if (!point) return null;
          const focus = focusMarkets.includes(market.code);
          const statuses = PRODUCT_LINES.map((line) => statusForMarket(line, market.code));
          const aggregate = statuses.every((s) => s === 'compliant')
            ? 'compliant'
            : statuses.some((s) => s === 'restricted')
              ? 'restricted'
              : statuses.some((s) => s === 'banned')
                ? 'banned'
                : statuses.some((s) => s === 'pending')
                  ? 'pending'
                  : 'insufficient';
          const color = focus ? TONE_BY_STATUS[aggregate] : '#a4a79f';
          return (
            <g
              key={market.code}
              className={focus ? 'world-marker is-focus' : 'world-marker'}
              transform={`translate(${point[0].toFixed(1)} ${point[1].toFixed(1)})`}
              role="button"
              tabIndex={0}
              aria-label={`${market.name}${focus ? ' · 重点市场' : ''}`}
              onClick={() => onSelectMarket?.(market.code)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') onSelectMarket?.(market.code);
              }}
            >
              {focus && <circle r="13" fill={color} opacity="0.11" />}
              <circle r={focus ? 5.4 : 2.1} fill={focus ? color : '#b4b7ae'} stroke="#fbfbf7" strokeWidth={focus ? 1.7 : 0.8} />
              {focus && (
                <text x="8" y="-5" className="world-marker-label">
                  {market.code === 'EU' ? 'EU' : market.name}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <div className="world-map-legend">
        <span><i style={{ background: '#d29b38' }} />待补齐</span>
        <span><i style={{ background: '#c55b4d' }} />受限</span>
        <span><i style={{ background: '#a3a79f' }} />资料不足</span>
        <span className="world-map-legend-note">颜色为重点市场状态，圆点大小仅用于标示重点市场。</span>
      </div>
    </div>
  );
}
