import { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import { useLang } from '@/lib/i18n';

type TravelMode = 'flight' | 'train' | 'ship';

interface Trip {
  id: string;
  year: string;
  order: number;
  city: string;
  province?: string;
  date: string;
  tag: string;
  mode?: TravelMode;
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

const CITY_TO_PROVINCE: Record<string, string> = {
  合肥: '安徽省',
  苏州: '江苏省',
  南京: '江苏省',
  北京: '北京市',
  西安: '陕西省',
  成都: '四川省',
  上海: '上海市',
  杭州: '浙江省',
};

const MODE_META: Record<
  TravelMode,
  {
    label: string;
    iconClass: string;
    darkColor: string;
    lightColor: string;
    svg: string;
  }
> = {
  flight: {
    label: '飞机',
    iconClass: 'ri-plane-fill',
    darkColor: '#e3c267',
    lightColor: '#9b6a00',
    svg: '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5A1.5 1.5 0 0 0 11.5 2 1.5 1.5 0 0 0 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5Z"/></svg>',
  },
  train: {
    label: '高铁',
    iconClass: 'ri-train-fill',
    darkColor: '#7eb7a3',
    lightColor: '#2d7a64',
    svg: '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M12 2c-4 0-8 .5-8 4v9.5C4 17.43 5.57 19 7.5 19L6 20.5v.5h2l2-2h4l2 2h2v-.5L16.5 19c1.93 0 3.5-1.57 3.5-3.5V6c0-3.5-4-4-8-4ZM7.5 17a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm3.5-6H6V7h5v4Zm2 0V7h5v4h-5Zm3.5 6a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z"/></svg>',
  },
  ship: {
    label: '轮船',
    iconClass: 'ri-ship-fill',
    darkColor: '#6fa8d6',
    lightColor: '#2c6b9e',
    svg: '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M20 21c-1.39 0-2.78-.47-4-1.32-2.44 1.71-5.56 1.71-8 0C6.78 20.53 5.39 21 4 21H2v2h2c1.38 0 2.74-.35 4-.99 2.52 1.29 5.48 1.29 8 0 1.26.65 2.62.99 4 .99h2v-2h-2ZM3.95 19H4c1.6 0 3.02-.88 4-2 .98 1.12 2.4 2 4 2s3.02-.88 4-2c.98 1.12 2.4 2 4 2h.05l1.89-6.68c.08-.26.06-.54-.06-.78s-.34-.42-.6-.5L20 10.62V6a2 2 0 0 0-2-2h-3V1H9v3H6a2 2 0 0 0-2 2v4.62l-1.29.42c-.26.08-.48.26-.6.5s-.15.52-.06.78L3.95 19ZM6 6h12v3.97L12 8 6 9.97V6Z"/></svg>',
  },
};

function resolveMode(trip: Trip): TravelMode {
  if (trip.mode === 'flight' || trip.mode === 'train' || trip.mode === 'ship') {
    return trip.mode;
  }
  return trip.distanceKm >= 850 ? 'flight' : 'train';
}

function getEffectiveDark(): boolean {
  if (typeof window === 'undefined') return true;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const content = meta?.content || 'light dark';
  if (content === 'dark') return true;
  if (content === 'light') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/**
 * Compute a smooth curve in Web Mercator-friendly lon/lat space.
 * The endpoints are strictly locked to `from` and `to`.
 * Bearing is clockwise from North (0 = North, 90 = East, 180 = South, -90 = West).
 */
function createCurvedLine(
  from: [number, number],
  to: [number, number],
  mode: TravelMode,
  steps = 56,
): { coords: [number, number][]; mid: [number, number]; angleDeg: number } {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const dist = Math.hypot(dx, dy) || 1;
  const bend =
    mode === 'flight'
      ? Math.min(4.8, dist * 0.28)
      : mode === 'ship'
        ? Math.min(2.4, dist * 0.14)
        : Math.min(0.85, dist * 0.06);
  const mx = (from[0] + to[0]) / 2 - (dy / dist) * bend * 0.22;
  const my = (from[1] + to[1]) / 2 + Math.abs(bend) * 0.65;

  const coords: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    if (i === 0) {
      coords.push([from[0], from[1]]);
      continue;
    }
    if (i === steps) {
      coords.push([to[0], to[1]]);
      continue;
    }
    let x = (1 - t) * (1 - t) * from[0] + 2 * (1 - t) * t * mx + t * t * to[0];
    let y = (1 - t) * (1 - t) * from[1] + 2 * (1 - t) * t * my + t * t * to[1];
    if (mode === 'ship') {
      const wave = Math.sin(t * Math.PI * 4) * 0.2;
      x += (-dy / dist) * wave;
      y += (dx / dist) * wave;
    }
    coords.push([x, y]);
  }

  const midIdx = Math.floor(coords.length / 2);
  const pPrev = coords[Math.max(0, midIdx - 1)];
  const pNext = coords[Math.min(coords.length - 1, midIdx + 1)];
  // Account for latitude scaling of Mercator longitude so visual angle matches the line
  const cosLat = Math.cos(((pPrev[1] + pNext[1]) / 2) * (Math.PI / 180));
  const vx = (pNext[0] - pPrev[0]) * cosLat;
  const vy = pNext[1] - pPrev[1];
  const angleDeg = (Math.atan2(vx, vy) * 180) / Math.PI;
  return { coords, mid: coords[midIdx], angleDeg };
}

const DEFAULT_VIEW = {
  center: [108.5, 34.5] as [number, number],
  zoom: 3.35,
  pitch3d: 32,
  bearing3d: -4,
};

export default function FootprintMap() {
  const lang = useLang();
  const [data, setData] = useState<FootprintsData | null>(null);
  const [currentYear, setCurrentYear] = useState('2026');
  const [selectedId, setSelectedId] = useState('all');
  const [replayTrigger, setReplayTrigger] = useState(0);
  const [dark, setDark] = useState(true);
  const [pitch3d, setPitch3d] = useState(true);
  const [tilesOn, setTilesOn] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const cityLabelMarkersRef = useRef<maplibregl.Marker[]>([]);
  const modeMarkersRef = useRef<maplibregl.Marker[]>([]);
  const pulseRafRef = useRef<number | null>(null);

  useEffect(() => {
    setDark(getEffectiveDark());
    const syncTheme = () => setDark(getEffectiveDark());
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    window.addEventListener('hwk:theme-change', syncTheme);
    mql.addEventListener('change', syncTheme);
    return () => {
      window.removeEventListener('hwk:theme-change', syncTheme);
      mql.removeEventListener('change', syncTheme);
    };
  }, []);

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

  const visitedProvinces = useMemo(
    () =>
      Array.from(
        new Set(
          trips
            .map((t) => t.province || CITY_TO_PROVINCE[t.city])
            .filter((p): p is string => Boolean(p)),
        ),
      ),
    [trips],
  );

  const totalKm = useMemo(
    () => trips.reduce((acc, t) => acc + (Number(t.distanceKm) || 0), 0),
    [trips],
  );

  const activeTrip = selectedId === 'all' ? null : trips.find((t) => t.id === selectedId) ?? null;

  const palette = useMemo(
    () => ({
      bg: dark ? '#161618' : '#f4efe3',
      land: dark ? '#242428' : '#e9e1d0',
      visited: dark ? '#6e562b' : '#dfc690',
      line: dark ? '#3a3a40' : '#cfc4ae',
      accent: dark ? '#e3c267' : '#9b6a00',
    }),
    [dark],
  );

  const modeColors = useMemo(
    () => ({
      flight: dark ? MODE_META.flight.darkColor : MODE_META.flight.lightColor,
      train: dark ? MODE_META.train.darkColor : MODE_META.train.lightColor,
      ship: dark ? MODE_META.ship.darkColor : MODE_META.ship.lightColor,
    }),
    [dark],
  );

  // Initialize MapLibre GL once with WebGL layers for BOTH routes and city dots
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    if (typeof (maplibregl as unknown as { setWorkerUrl?: (u: string) => void }).setWorkerUrl === 'function') {
      (maplibregl as unknown as { setWorkerUrl: (u: string) => void }).setWorkerUrl(
        '/vendor/maplibre-gl-worker.mjs',
      );
    }

    const initialDark = getEffectiveDark();
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {},
        layers: [
          {
            id: 'background',
            type: 'background',
            paint: { 'background-color': initialDark ? '#161618' : '#f4efe3' },
          },
        ],
      },
      center: DEFAULT_VIEW.center,
      zoom: DEFAULT_VIEW.zoom,
      pitch: DEFAULT_VIEW.pitch3d,
      bearing: DEFAULT_VIEW.bearing3d,
      attributionControl: false,
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'top-right');

    map.on('load', async () => {
      try {
        const res = await fetch('/data/china-provinces.json');
        const geojson = await res.json();
        map.addSource('china', { type: 'geojson', data: geojson });
        map.addLayer({
          id: 'china-fill',
          type: 'fill',
          source: 'china',
          paint: {
            'fill-color': initialDark ? '#242428' : '#e9e1d0',
            'fill-opacity': 0.96,
          },
        });
        map.addLayer({
          id: 'china-border',
          type: 'line',
          source: 'china',
          paint: {
            'line-color': initialDark ? '#3a3a40' : '#cfc4ae',
            'line-width': 0.9,
          },
        });

        // Routes (WebGL locked to exact [lon, lat] endpoints)
        map.addSource('routes', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });
        map.addLayer({
          id: 'routes-glow',
          type: 'line',
          source: 'routes',
          paint: {
            'line-color': [
              'match',
              ['get', 'mode'],
              'train',
              initialDark ? MODE_META.train.darkColor : MODE_META.train.lightColor,
              'ship',
              initialDark ? MODE_META.ship.darkColor : MODE_META.ship.lightColor,
              initialDark ? MODE_META.flight.darkColor : MODE_META.flight.lightColor,
            ],
            'line-width': 6,
            'line-opacity': 0.22,
            'line-blur': 3,
          },
        });
        map.addLayer({
          id: 'routes-flight',
          type: 'line',
          source: 'routes',
          filter: ['==', ['get', 'mode'], 'flight'],
          paint: {
            'line-color': initialDark ? MODE_META.flight.darkColor : MODE_META.flight.lightColor,
            'line-width': 2.3,
            'line-dasharray': [2.2, 1.8],
          },
        });
        map.addLayer({
          id: 'routes-train',
          type: 'line',
          source: 'routes',
          filter: ['==', ['get', 'mode'], 'train'],
          paint: {
            'line-color': initialDark ? MODE_META.train.darkColor : MODE_META.train.lightColor,
            'line-width': 2.6,
          },
        });
        map.addLayer({
          id: 'routes-ship',
          type: 'line',
          source: 'routes',
          filter: ['==', ['get', 'mode'], 'ship'],
          paint: {
            'line-color': initialDark ? MODE_META.ship.darkColor : MODE_META.ship.lightColor,
            'line-width': 2.3,
            'line-dasharray': [1, 1.4],
          },
        });

        // City points (WebGL — share the EXACT same [lon, lat] as route endpoints)
        map.addSource('cities', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        });
        map.addLayer({
          id: 'cities-pulse',
          type: 'circle',
          source: 'cities',
          paint: {
            'circle-radius': ['case', ['boolean', ['get', 'active'], false], 18, 11],
            'circle-color': initialDark ? '#e3c267' : '#9b6a00',
            'circle-opacity': ['case', ['boolean', ['get', 'active'], false], 0.34, 0.18],
            'circle-pitch-alignment': 'map',
          },
        });
        map.addLayer({
          id: 'cities-halo',
          type: 'circle',
          source: 'cities',
          paint: {
            'circle-radius': ['case', ['boolean', ['get', 'active'], false], 10, 7.5],
            'circle-color': initialDark ? '#e3c267' : '#9b6a00',
            'circle-opacity': ['case', ['boolean', ['get', 'dimmed'], false], 0.14, 0.32],
            'circle-blur': 0.5,
            'circle-pitch-alignment': 'map',
          },
        });
        map.addLayer({
          id: 'cities-core',
          type: 'circle',
          source: 'cities',
          paint: {
            'circle-radius': ['case', ['boolean', ['get', 'active'], false], 6.5, 5],
            'circle-color': initialDark ? '#e3c267' : '#9b6a00',
            'circle-opacity': ['case', ['boolean', ['get', 'dimmed'], false], 0.45, 1],
            'circle-stroke-width': 2,
            'circle-stroke-color': initialDark ? '#161618' : '#fbf8f1',
            'circle-pitch-alignment': 'map',
          },
        });

        // Clicking a WebGL city circle selects/toggles that city
        map.on('click', 'cities-core', (e) => {
          const id = e.features?.[0]?.properties?.id as string | undefined;
          if (id) setSelectedId((cur) => (cur === id ? 'all' : id));
        });
        map.on('mouseenter', 'cities-core', () => {
          map.getCanvas().style.cursor = 'pointer';
        });
        map.on('mouseleave', 'cities-core', () => {
          map.getCanvas().style.cursor = '';
        });

        setMapReady(true);
      } catch {}
    });

    mapRef.current = map;
    return () => {
      if (pulseRafRef.current) cancelAnimationFrame(pulseRafRef.current);
      cityLabelMarkersRef.current.forEach((m) => m.remove());
      cityLabelMarkersRef.current = [];
      modeMarkersRef.current.forEach((m) => m.remove());
      modeMarkersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Gentle breathing animation on the WebGL pulse layer (zero DOM drift)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let start = performance.now();
    const tick = (now: number) => {
      if (!mapRef.current || !map.getLayer('cities-pulse')) return;
      const t = ((now - start) % 2400) / 2400; // 0..1
      const activeR = 11 + t * 18;
      const activeOp = 0.44 * (1 - t);
      const idleR = 8 + t * 9;
      const idleOp = 0.24 * (1 - t);
      map.setPaintProperty('cities-pulse', 'circle-radius', [
        'case',
        ['boolean', ['get', 'active'], false],
        activeR,
        ['boolean', ['get', 'dimmed'], false],
        0,
        idleR,
      ]);
      map.setPaintProperty('cities-pulse', 'circle-opacity', [
        'case',
        ['boolean', ['get', 'active'], false],
        activeOp,
        ['boolean', ['get', 'dimmed'], false],
        0,
        idleOp,
      ]);
      pulseRafRef.current = requestAnimationFrame(tick);
    };
    pulseRafRef.current = requestAnimationFrame(tick);
    return () => {
      if (pulseRafRef.current) cancelAnimationFrame(pulseRafRef.current);
    };
  }, [mapReady]);

  // Theme & visited provinces styling update
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (map.getLayer('background')) {
      map.setPaintProperty('background', 'background-color', palette.bg);
    }
    if (map.getLayer('china-fill')) {
      const activeProv = activeTrip
        ? activeTrip.province || CITY_TO_PROVINCE[activeTrip.city]
        : null;
      const expr: unknown[] = ['match', ['get', 'name']];
      visitedProvinces.forEach((prov) => {
        const highlight = activeProv && prov === activeProv ? (dark ? '#8d6c2c' : '#d5b268') : palette.visited;
        expr.push(prov, highlight);
      });
      expr.push(palette.land);
      map.setPaintProperty('china-fill', 'fill-color', expr as maplibregl.ExpressionSpecification);
      map.setPaintProperty('china-fill', 'fill-opacity', tilesOn ? 0.52 : 0.96);
    }
    if (map.getLayer('china-border')) {
      map.setPaintProperty('china-border', 'line-color', palette.line);
    }
    if (map.getLayer('routes-glow')) {
      map.setPaintProperty('routes-glow', 'line-color', [
        'match',
        ['get', 'mode'],
        'train',
        modeColors.train,
        'ship',
        modeColors.ship,
        modeColors.flight,
      ]);
    }
    if (map.getLayer('routes-flight')) map.setPaintProperty('routes-flight', 'line-color', modeColors.flight);
    if (map.getLayer('routes-train')) map.setPaintProperty('routes-train', 'line-color', modeColors.train);
    if (map.getLayer('routes-ship')) map.setPaintProperty('routes-ship', 'line-color', modeColors.ship);
    if (map.getLayer('cities-pulse')) map.setPaintProperty('cities-pulse', 'circle-color', palette.accent);
    if (map.getLayer('cities-halo')) map.setPaintProperty('cities-halo', 'circle-color', palette.accent);
    if (map.getLayer('cities-core')) {
      map.setPaintProperty('cities-core', 'circle-color', palette.accent);
      map.setPaintProperty('cities-core', 'circle-stroke-color', dark ? '#161618' : '#fbf8f1');
    }
  }, [mapReady, visitedProvinces, activeTrip, tilesOn, dark, palette, modeColors]);

  // Optional online raster basemap toggle
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const tileUrl = dark
      ? 'https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png'
      : 'https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png';
    if (map.getLayer('carto-tiles')) map.removeLayer('carto-tiles');
    if (map.getSource('carto-tiles')) map.removeSource('carto-tiles');
    if (tilesOn) {
      map.addSource('carto-tiles', {
        type: 'raster',
        tiles: [tileUrl],
        tileSize: 256,
      });
      map.addLayer(
        {
          id: 'carto-tiles',
          type: 'raster',
          source: 'carto-tiles',
          paint: { 'raster-opacity': 0.85 },
        },
        'china-fill',
      );
    }
  }, [mapReady, tilesOn, dark]);

  // Pitch toggle
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    map.easeTo({
      pitch: pitch3d ? 36 : 0,
      bearing: pitch3d ? DEFAULT_VIEW.bearing3d : 0,
      duration: 550,
    });
  }, [mapReady, pitch3d]);

  // Sync WebGL routes, WebGL cities, anchored mode badges, and anchored city labels
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const routeSrc = map.getSource('routes') as maplibregl.GeoJSONSource | undefined;
    const citySrc = map.getSource('cities') as maplibregl.GeoJSONSource | undefined;

    modeMarkersRef.current.forEach((m) => m.remove());
    modeMarkersRef.current = [];
    cityLabelMarkersRef.current.forEach((m) => m.remove());
    cityLabelMarkersRef.current = [];

    // 1. Update routes GeoJSON & transport mode mid-point badges
    const routeFeatures = trips.slice(0, -1).map((t, i) => {
      const next = trips[i + 1];
      const mode = resolveMode(next);
      const { coords, mid, angleDeg } = createCurvedLine([t.lon, t.lat], [next.lon, next.lat], mode);

      // Wrapper element MUST keep MapLibre's default position: absolute!
      const badgeWrap = document.createElement('div');
      badgeWrap.className = 'ml-marker-anchor';
      const inner = document.createElement('div');
      inner.className = `ml-mode-badge ml-mode-badge--${mode}`;
      inner.title = `${t.city} → ${next.city}（${MODE_META[mode].label} ${next.distanceKm}km）`;
      inner.innerHTML =
        mode === 'flight'
          ? `<span class="ml-mode-badge__icon" style="transform: rotate(${angleDeg.toFixed(1)}deg)">${MODE_META.flight.svg}</span>`
          : `<span class="ml-mode-badge__icon">${MODE_META[mode].svg}</span>`;
      badgeWrap.appendChild(inner);

      const mMarker = new maplibregl.Marker({ element: badgeWrap, anchor: 'center' })
        .setLngLat(mid)
        .addTo(map);
      modeMarkersRef.current.push(mMarker);

      return {
        type: 'Feature' as const,
        properties: { mode },
        geometry: {
          type: 'LineString' as const,
          coordinates: coords,
        },
      };
    });

    if (routeSrc) {
      routeSrc.setData({ type: 'FeatureCollection', features: routeFeatures });
    }

    // 2. Update WebGL city points GeoJSON (exact same [lon, lat] as route endpoints)
    const cityFeatures = trips.map((trip) => ({
      type: 'Feature' as const,
      properties: {
        id: trip.id,
        city: trip.city,
        active: selectedId === trip.id,
        dimmed: selectedId !== 'all' && selectedId !== trip.id,
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [trip.lon, trip.lat],
      },
    }));

    if (citySrc) {
      citySrc.setData({ type: 'FeatureCollection', features: cityFeatures });
    }

    // 3. Anchored city name pills ONLY (WebGL draws the exact dot & pulse ring underneath!)
    cityLabelMarkersRef.current = trips.map((trip, idx) => {
      const isActive = selectedId === trip.id;
      const isDimmed = selectedId !== 'all' && !isActive;

      // Outer element is untouched by CSS `position` so MapLibre keeps `position: absolute`!
      const wrap = document.createElement('div');
      wrap.className = 'ml-marker-anchor';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `ml-city-pill${isActive ? ' is-lit' : ''}${isDimmed ? ' is-dimmed' : ''}`;
      btn.textContent = trip.city;
      btn.title = `${trip.city} (${trip.date})`;
      btn.setAttribute('aria-label', `${idx + 1}. ${trip.city} ${trip.date}`);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        setSelectedId((cur) => (cur === trip.id ? 'all' : trip.id));
      });
      wrap.appendChild(btn);

      // Anchor bottom of label slightly above the WebGL dot via offset [0, -14]
      return new maplibregl.Marker({ element: wrap, anchor: 'bottom', offset: [0, -12] })
        .setLngLat([trip.lon, trip.lat])
        .addTo(map);
    });
  }, [mapReady, trips, selectedId, dark, palette, modeColors]);

  // Camera flyTo on city select
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (selectedId === 'all') {
      map.flyTo({
        center: DEFAULT_VIEW.center,
        zoom: DEFAULT_VIEW.zoom,
        pitch: pitch3d ? DEFAULT_VIEW.pitch3d : 0,
        bearing: pitch3d ? DEFAULT_VIEW.bearing3d : 0,
        duration: 900,
      });
      return;
    }
    const trip = trips.find((t) => t.id === selectedId);
    if (trip) {
      map.flyTo({
        center: [trip.lon, trip.lat],
        zoom: 5.8,
        pitch: pitch3d ? 46 : 0,
        bearing: 6,
        duration: 1100,
      });
    }
  }, [mapReady, selectedId, trips, pitch3d]);

  // Cinematic replay tour
  useEffect(() => {
    if (!replayTrigger || !mapReady || !mapRef.current || !trips.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const map = mapRef.current;
    const timers: number[] = [];
    trips.forEach((trip, idx) => {
      timers.push(
        window.setTimeout(() => {
          setSelectedId(trip.id);
          map.flyTo({
            center: [trip.lon, trip.lat],
            zoom: 5.2,
            pitch: pitch3d ? 44 : 0,
            bearing: idx % 2 === 0 ? -8 : 8,
            duration: 1100,
          });
        }, idx * 1400),
      );
    });
    timers.push(
      window.setTimeout(() => {
        setSelectedId('all');
        map.flyTo({
          center: DEFAULT_VIEW.center,
          zoom: DEFAULT_VIEW.zoom,
          pitch: pitch3d ? DEFAULT_VIEW.pitch3d : 0,
          bearing: pitch3d ? DEFAULT_VIEW.bearing3d : 0,
          duration: 1000,
        });
      }, trips.length * 1400 + 600),
    );
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [replayTrigger, mapReady]);

  const activeMode = activeTrip && activeTrip.distanceKm > 0 ? resolveMode(activeTrip) : null;

  const modeLabel = (m: TravelMode) =>
    lang === 'en' ? (m === 'flight' ? 'Flight' : m === 'ship' ? 'Ship' : 'Train') : MODE_META[m].label;

  return (
    <div className={`footprint-stage${dark ? ' is-dark' : ' is-light'}`} id="footprint-stage">
      <div className="footprint-toolbar">
        <div className="year-segment" role="group" aria-label={lang === 'en' ? 'Filter trips by year' : '按年份筛选行程'}>
          {(data?.years ?? ['2026', '2025', '全部']).map((y) => (
            <button
              key={y}
              type="button"
              aria-pressed={y === currentYear}
              onClick={() => {
                setCurrentYear(y);
                setSelectedId('all');
              }}
            >
              {y === '全部' && lang === 'en' ? 'All' : y}
            </button>
          ))}
        </div>
        <div className="footprint-actions">
          <span className="tabular">
            {data
              ? lang === 'en'
                ? `${trips.length} cities · ${totalKm.toLocaleString('en-US')} km`
                : `${trips.length} 座城市 · ${totalKm.toLocaleString('zh-CN')} km`
              : lang === 'en'
                ? 'Loading…'
                : '加载中…'}
          </span>
          <button
            className="replay-btn"
            type="button"
            onClick={() => {
              setSelectedId('all');
              setReplayTrigger((k) => k + 1);
            }}
          >
            <i className="ri-play-mini-fill" aria-hidden="true" />
            <span>{lang === 'en' ? 'Replay' : '回放路线'}</span>
          </button>
        </div>
      </div>

      <div className="footprint-canvas-wrap">
        <div ref={containerRef} className="footprint-maplibre" role="img" aria-label="城市足迹矢量地图" />

        <div className="footprint-map-controls">
          <button
            type="button"
            className="footprint-chip"
            aria-pressed={pitch3d}
            onClick={() => setPitch3d((v) => !v)}
          >
            {lang === 'en' ? (pitch3d ? '3D Tilt' : '2D Top') : pitch3d ? '3D 倾角开' : '2D 俯视'}
          </button>
          <button
            type="button"
            className="footprint-chip"
            aria-pressed={tilesOn}
            onClick={() => setTilesOn((v) => !v)}
          >
            {lang === 'en' ? (tilesOn ? 'World Tiles On' : 'World Tiles') : tilesOn ? '真实底图开' : '叠加世界瓦片'}
          </button>
        </div>

        <div className="footprint-legend" aria-label={lang === 'en' ? 'Travel mode legend' : '出行方式图例'}>
          {(['flight', 'train', 'ship'] as TravelMode[]).map((mode) => (
            <span key={mode} className={`footprint-legend__item footprint-legend__item--${mode}`}>
              <i className={MODE_META[mode].iconClass} aria-hidden="true" />
              <span>{modeLabel(mode)}</span>
            </span>
          ))}
        </div>

        <div className="footprint-card" aria-live="polite">
          <div className="footprint-card__head">
            <span className="footprint-card__city">
              {activeTrip
                ? `${activeTrip.city} · ${activeTrip.tag}`
                : currentYear === '全部'
                  ? lang === 'en'
                    ? `${trips.length} cities visited`
                    : `累计 ${trips.length} 座城市`
                  : lang === 'en'
                    ? `${currentYear} · ${trips.length} stops`
                    : `${currentYear} 年 · ${trips.length} 站足迹`}
            </span>
            <span className="footprint-card__date">
              {activeTrip
                ? activeTrip.distanceKm > 0 && activeMode
                  ? `${activeTrip.date} · ${modeLabel(activeMode)} ${activeTrip.distanceKm} km`
                  : activeTrip.date
                : totalKm > 0
                  ? lang === 'en'
                    ? `~${totalKm.toLocaleString('en-US')} km`
                    : `约 ${totalKm.toLocaleString('zh-CN')} km`
                  : ''}
            </span>
          </div>
          <p className="footprint-card__note">
            {activeTrip
              ? activeTrip.note
              : lang === 'en'
                ? 'Drag or scroll to explore. Click any city beacon or button below for notes, or press Replay for a camera tour.'
                : '拖动或滚轮缩放探索地图，点击城市灯标或下方按钮查看每一站与出行方式，也可点击右上角回放运镜路线。'}
          </p>
        </div>
      </div>

      <div className="footprint-bar" role="group" aria-label={lang === 'en' ? 'Cities' : '城市列表'}>
        <button type="button" aria-pressed={selectedId === 'all'} onClick={() => setSelectedId('all')}>
          {lang === 'en' ? `All (${trips.length})` : `全部 (${trips.length})`}
        </button>
        {trips.map((trip) => {
          const mode = trip.distanceKm > 0 ? resolveMode(trip) : null;
          return (
            <button
              key={trip.id}
              type="button"
              aria-pressed={selectedId === trip.id}
              onClick={() => setSelectedId((cur) => (cur === trip.id ? 'all' : trip.id))}
            >
              {mode ? (
                <i
                  className={`${MODE_META[mode].iconClass} footprint-bar__mode footprint-bar__mode--${mode}`}
                  aria-hidden="true"
                />
              ) : (
                <span className="footprint-bar__origin" aria-hidden="true" />
              )}
              {trip.city}
              {trip.distanceKm > 0 ? ` ${trip.distanceKm}km` : ''}
            </button>
          );
        })}
      </div>
    </div>
  );
}
