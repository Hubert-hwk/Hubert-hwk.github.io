import { useEffect, useMemo, useRef, useState } from 'react';

interface Trip {
  id: string;
  year: string;
  order: number;
  city: string;
  date: string;
  tag: string;
  lon: number;
  lat: number;
  distanceKm: number;
  note: string;
}

interface FootprintsData {
  years: string[];
  defaultYear: string;
  trips: Trip[];
}

const CHINA_MAINLAND_GEO: [number, number][] = [
  [73.6, 39.5], [75.0, 41.0], [79.8, 42.2], [82.0, 45.2], [85.6, 47.2],
  [87.8, 49.0], [91.0, 47.8], [96.4, 42.8], [105.0, 41.8], [111.8, 43.8],
  [116.2, 45.2], [119.5, 49.5], [122.4, 53.3], [126.8, 51.6], [130.5, 48.0],
  [134.8, 48.3], [133.2, 44.8], [130.6, 42.6], [128.0, 41.4], [124.4, 40.0],
  [122.0, 39.0], [121.0, 40.5], [119.5, 39.8], [117.7, 38.9], [119.2, 37.3],
  [122.4, 37.4], [120.4, 35.8], [119.5, 34.4], [121.8, 31.8], [121.5, 29.8],
  [120.6, 27.6], [119.6, 25.8], [117.4, 23.6], [114.2, 22.3], [110.4, 20.3],
  [108.0, 21.5], [105.4, 22.8], [102.2, 22.4], [99.6, 21.6], [97.8, 24.4],
  [98.6, 28.2], [94.8, 28.6], [89.0, 27.8], [84.0, 28.6], [79.5, 31.4],
  [77.8, 35.2], [74.8, 37.0],
];
const HAINAN_GEO: [number, number][] = [
  [108.7, 19.3], [110.3, 20.1], [111.0, 19.6], [110.2, 18.6], [109.2, 18.2], [108.6, 18.8],
];
const TAIWAN_GEO: [number, number][] = [
  [121.5, 25.3], [122.0, 24.9], [121.6, 23.5], [120.9, 22.0], [120.3, 22.8], [120.2, 24.0], [121.0, 25.0],
];

const MAP_W = 960;
const MAP_H = 540;
const LON_MIN = 72;
const LON_MAX = 136;
const LAT_MIN = 17;
const LAT_MAX = 54.5;

function project(lon: number, lat: number): [number, number] {
  const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * (MAP_W - 80) + 40;
  const y = ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * (MAP_H - 64) + 32;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

function geoToPath(coords: [number, number][]): string {
  return (
    coords
      .map(([lon, lat], i) => {
        const [x, y] = project(lon, lat);
        return `${i === 0 ? 'M' : 'L'}${x},${y}`;
      })
      .join(' ') + ' Z'
  );
}

function arcPath(p1: [number, number], p2: [number, number]): string {
  const mx = (p1[0] + p2[0]) / 2;
  const my = (p1[1] + p2[1]) / 2;
  const dx = p2[0] - p1[0];
  const dy = p2[1] - p1[1];
  const dist = Math.hypot(dx, dy);
  const lift = Math.min(82, Math.max(22, dist * 0.24));
  const cx = mx - (dy / (dist || 1)) * (lift * 0.25);
  const cy = my - lift;
  return `M${p1[0]},${p1[1]} Q${cx.toFixed(1)},${cy.toFixed(1)} ${p2[0]},${p2[1]}`;
}

const LABEL_OFFSETS: Record<string, { dx: number; dy: number }> = {
  北京: { dx: -112, dy: -26 },
  上海: { dx: 18, dy: 6 },
  苏州: { dx: -102, dy: 14 },
  杭州: { dx: 18, dy: 24 },
  南京: { dx: 18, dy: -24 },
  合肥: { dx: -106, dy: -8 },
  西安: { dx: -108, dy: -10 },
  成都: { dx: -106, dy: 8 },
};

export default function FootprintMap() {
  const [data, setData] = useState<FootprintsData | null>(null);
  const [currentYear, setCurrentYear] = useState('2026');
  const [selectedId, setSelectedId] = useState('all');
  const [replayKey, setReplayKey] = useState(0);
  const drawRefs = useRef<(SVGPathElement | null)[]>([]);

  useEffect(() => {
    fetch('/data/footprints.json', { cache: 'no-cache' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: FootprintsData | null) => {
        if (!json) return;
        setData(json);
        setCurrentYear(json.defaultYear || '2026');
      })
      .catch(() => {});
  }, []);

  const trips = useMemo(() => {
    if (!data) return [];
    if (currentYear === '全部') {
      return [...data.trips].sort((a, b) => a.date.localeCompare(b.date));
    }
    return data.trips.filter((t) => t.year === currentYear).sort((a, b) => a.order - b.order);
  }, [data, currentYear]);

  const totalKm = useMemo(
    () => trips.reduce((acc, t) => acc + (Number(t.distanceKm) || 0), 0),
    [trips],
  );

  useEffect(() => {
    if (!replayKey) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timers: number[] = [];
    drawRefs.current.forEach((p, idx) => {
      if (!p) return;
      const len = p.getTotalLength();
      p.style.transition = 'none';
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
      p.getBoundingClientRect();
      timers.push(
        window.setTimeout(() => {
          p.style.transition = 'stroke-dashoffset 680ms cubic-bezier(0.22, 1, 0.36, 1)';
          p.style.strokeDashoffset = '0';
        }, idx * 380 + 40),
      );
    });
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [replayKey, currentYear]);

  const activeTrip = selectedId === 'all' ? null : trips.find((t) => t.id === selectedId) ?? null;
  const points = useMemo(() => trips.map((t) => project(t.lon, t.lat)), [trips]);

  return (
    <div className="footprint-stage" id="footprint-stage">
      <div className="footprint-toolbar">
        <div className="year-segment" role="group" aria-label="按年份筛选行程">
          {(data?.years ?? ['2026', '2025', '全部']).map((y) => (
            <button
              key={y}
              type="button"
              aria-pressed={y === currentYear}
              onClick={() => {
                setCurrentYear(y);
                setSelectedId('all');
                setReplayKey((k) => k + 1);
              }}
            >
              {y}
            </button>
          ))}
        </div>
        <div className="footprint-actions">
          <span className="tabular">
            {data ? `${trips.length} 座城市 · ${totalKm.toLocaleString('zh-CN')} km` : '加载中…'}
          </span>
          <button
            className="replay-btn"
            type="button"
            onClick={() => {
              setSelectedId('all');
              setReplayKey((k) => k + 1);
            }}
          >
            <i className="ri-play-mini-fill" aria-hidden="true" />
            <span>回放路线</span>
          </button>
        </div>
      </div>

      <div className="footprint-canvas-wrap">
        <svg className="footprint-svg" viewBox={`0 0 ${MAP_W} ${MAP_H}`} role="img" aria-label="城市足迹动态地图">
          <defs>
            <filter id="city-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <g aria-hidden="true">
            {[80, 90, 100, 110, 120, 130].map((lon) => {
              const [x] = project(lon, 30);
              return <line key={`lon-${lon}`} className="map-grid-line" x1={x} y1={16} x2={x} y2={MAP_H - 16} />;
            })}
            {[20, 30, 40, 50].map((lat) => {
              const [, y] = project(105, lat);
              return <line key={`lat-${lat}`} className="map-grid-line" x1={24} y1={y} x2={MAP_W - 24} y2={y} />;
            })}
          </g>

          <g aria-hidden="true">
            <path className="map-land" d={geoToPath(CHINA_MAINLAND_GEO)} />
            <path className="map-land" d={geoToPath(HAINAN_GEO)} />
            <path className="map-land" d={geoToPath(TAIWAN_GEO)} />
          </g>

          <g>
            {points.slice(0, -1).map((pt, i) => {
              const d = arcPath(pt, points[i + 1]);
              const highlighted =
                selectedId === 'all' || trips[i].id === selectedId || trips[i + 1].id === selectedId;
              return (
                <g key={`route-${trips[i].id}-${trips[i + 1].id}`}>
                  <path className="map-route-base" d={d} opacity={highlighted ? 1 : 0.2} />
                  {replayKey > 0 ? (
                    <path
                      ref={(el) => {
                        drawRefs.current[i] = el;
                      }}
                      className="map-route-draw"
                      d={d}
                    />
                  ) : (
                    highlighted && <path className="map-route-flow" d={d} />
                  )}
                </g>
              );
            })}
          </g>

          <g>
            {trips.map((trip, idx) => {
              const [x, y] = points[idx];
              const isActive = selectedId === trip.id;
              const isDimmed = selectedId !== 'all' && !isActive;
              const offset = LABEL_OFFSETS[trip.city] ?? { dx: 18, dy: -12 };
              const metaText = trip.distanceKm > 0 ? `${trip.distanceKm} km` : trip.date;
              const boxW = Math.max(88, trip.city.length * 14 + metaText.length * 7 + 22);
              const lx = Math.max(12, Math.min(MAP_W - boxW - 12, x + offset.dx));
              const ly = Math.max(16, Math.min(MAP_H - 34, y + offset.dy));
              const toggle = () => setSelectedId((cur) => (cur === trip.id ? 'all' : trip.id));

              return (
                <g
                  key={trip.id}
                  className={`city-node${isActive ? ' is-active' : ''}${isDimmed ? ' is-dimmed' : ''}`}
                  tabIndex={0}
                  role="button"
                  aria-label={`${idx + 1}. ${trip.city} ${trip.date}`}
                  onClick={toggle}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggle();
                    }
                  }}
                >
                  <circle className="city-node__halo" cx={x} cy={y} r={isActive ? 20 : 15} filter="url(#city-glow)" />
                  <circle className="city-node__dot" cx={x} cy={y} r={isActive ? 11.5 : 10} />
                  <text className="city-node__num" x={x} y={y}>
                    {idx + 1}
                  </text>
                  <rect className="city-node__label-bg" x={lx} y={ly} width={boxW} height={24} rx={12} />
                  <text className="city-node__label-city" x={lx + 10} y={ly + 16}>
                    {trip.city}
                  </text>
                  <text
                    className="city-node__label-meta"
                    x={lx + 10 + trip.city.length * 13 + 6}
                    y={ly + 15.5}
                  >
                    {metaText}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        <div className="footprint-card" aria-live="polite">
          <div className="footprint-card__head">
            <span className="footprint-card__city">
              {activeTrip
                ? `${activeTrip.city} · ${activeTrip.tag}`
                : currentYear === '全部'
                  ? `累计 ${trips.length} 座城市`
                  : `${currentYear} 年 · ${trips.length} 站足迹`}
            </span>
            <span className="footprint-card__date">
              {activeTrip
                ? activeTrip.distanceKm > 0
                  ? `${activeTrip.date} · +${activeTrip.distanceKm} km`
                  : activeTrip.date
                : totalKm > 0
                  ? `约 ${totalKm.toLocaleString('zh-CN')} km`
                  : ''}
            </span>
          </div>
          <p className="footprint-card__note">
            {activeTrip
              ? activeTrip.note
              : '点击地图节点或下方城市按钮查看每一站小记，也可以点击右上角回放这一年的路线。'}
          </p>
        </div>
      </div>

      <div className="footprint-bar" role="group" aria-label="城市列表">
        <button type="button" aria-pressed={selectedId === 'all'} onClick={() => setSelectedId('all')}>
          全部 ({trips.length})
        </button>
        {trips.map((trip, idx) => (
          <button
            key={trip.id}
            type="button"
            aria-pressed={selectedId === trip.id}
            onClick={() => setSelectedId((cur) => (cur === trip.id ? 'all' : trip.id))}
          >
            <span className="footprint-bar__idx">{idx + 1}</span>
            {trip.city}
            {trip.distanceKm > 0 ? ` ${trip.distanceKm}km` : ''}
          </button>
        ))}
      </div>
    </div>
  );
}
