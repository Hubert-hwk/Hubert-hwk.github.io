import { useEffect, useMemo, useState } from 'react';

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

interface CityPreset {
  city: string;
  province: string;
  lon: number;
  lat: number;
}

const CITY_PRESETS: CityPreset[] = [
  // 直辖市 & 港澳台
  { city: '北京', province: '北京市', lon: 116.40, lat: 39.90 },
  { city: '上海', province: '上海市', lon: 121.47, lat: 31.23 },
  { city: '天津', province: '天津市', lon: 117.20, lat: 39.08 },
  { city: '重庆', province: '重庆市', lon: 106.55, lat: 29.56 },
  { city: '香港', province: '香港特别行政区', lon: 114.17, lat: 22.32 },
  { city: '澳门', province: '澳门特别行政区', lon: 113.54, lat: 22.20 },
  { city: '台北', province: '台湾省', lon: 121.56, lat: 25.03 },
  // 省会 & 热门城市（WGS84）
  { city: '合肥', province: '安徽省', lon: 117.28, lat: 31.86 },
  { city: '黄山', province: '安徽省', lon: 118.34, lat: 29.71 },
  { city: '芜湖', province: '安徽省', lon: 118.43, lat: 31.35 },
  { city: '南京', province: '江苏省', lon: 118.79, lat: 32.06 },
  { city: '苏州', province: '江苏省', lon: 120.62, lat: 31.30 },
  { city: '无锡', province: '江苏省', lon: 120.31, lat: 31.49 },
  { city: '扬州', province: '江苏省', lon: 119.41, lat: 32.39 },
  { city: '杭州', province: '浙江省', lon: 120.15, lat: 30.28 },
  { city: '宁波', province: '浙江省', lon: 121.55, lat: 29.87 },
  { city: '温州', province: '浙江省', lon: 120.70, lat: 27.99 },
  { city: '舟山', province: '浙江省', lon: 122.21, lat: 29.99 },
  { city: '嘉兴', province: '浙江省', lon: 120.76, lat: 30.75 },
  { city: '绍兴', province: '浙江省', lon: 120.58, lat: 30.03 },
  { city: '西安', province: '陕西省', lon: 108.94, lat: 34.26 },
  { city: '成都', province: '四川省', lon: 104.06, lat: 30.67 },
  { city: '乐山', province: '四川省', lon: 103.77, lat: 29.55 },
  { city: '九寨沟', province: '四川省', lon: 104.24, lat: 33.26 },
  { city: '甘孜', province: '四川省', lon: 101.96, lat: 30.05 },
  { city: '武汉', province: '湖北省', lon: 114.31, lat: 30.59 },
  { city: '长沙', province: '湖南省', lon: 112.94, lat: 28.23 },
  { city: '张家界', province: '湖南省', lon: 110.48, lat: 29.12 },
  { city: '广州', province: '广东省', lon: 113.26, lat: 23.13 },
  { city: '深圳', province: '广东省', lon: 114.06, lat: 22.54 },
  { city: '珠海', province: '广东省', lon: 113.58, lat: 22.27 },
  { city: '汕头', province: '广东省', lon: 116.68, lat: 23.35 },
  { city: '潮州', province: '广东省', lon: 116.62, lat: 23.66 },
  { city: '福州', province: '福建省', lon: 119.30, lat: 26.08 },
  { city: '厦门', province: '福建省', lon: 118.09, lat: 24.48 },
  { city: '泉州', province: '福建省', lon: 118.68, lat: 24.87 },
  { city: '海口', province: '海南省', lon: 110.20, lat: 20.04 },
  { city: '三亚', province: '海南省', lon: 109.51, lat: 18.25 },
  { city: '南昌', province: '江西省', lon: 115.86, lat: 28.68 },
  { city: '景德镇', province: '江西省', lon: 117.18, lat: 29.27 },
  { city: '济南', province: '山东省', lon: 117.12, lat: 36.65 },
  { city: '青岛', province: '山东省', lon: 120.38, lat: 36.07 },
  { city: '烟台', province: '山东省', lon: 121.45, lat: 37.46 },
  { city: '威海', province: '山东省', lon: 122.12, lat: 37.51 },
  { city: '郑州', province: '河南省', lon: 113.63, lat: 34.75 },
  { city: '洛阳', province: '河南省', lon: 112.45, lat: 34.62 },
  { city: '石家庄', province: '河北省', lon: 114.51, lat: 38.04 },
  { city: '秦皇岛', province: '河北省', lon: 119.60, lat: 39.94 },
  { city: '太原', province: '山西省', lon: 112.55, lat: 37.87 },
  { city: '大同', province: '山西省', lon: 113.30, lat: 40.08 },
  { city: '沈阳', province: '辽宁省', lon: 123.43, lat: 41.80 },
  { city: '大连', province: '辽宁省', lon: 121.61, lat: 38.91 },
  { city: '长春', province: '吉林省', lon: 125.32, lat: 43.82 },
  { city: '哈尔滨', province: '黑龙江省', lon: 126.53, lat: 45.80 },
  { city: '呼和浩特', province: '内蒙古自治区', lon: 111.75, lat: 40.84 },
  { city: '南宁', province: '广西壮族自治区', lon: 108.37, lat: 22.82 },
  { city: '桂林', province: '广西壮族自治区', lon: 110.29, lat: 25.27 },
  { city: '北海', province: '广西壮族自治区', lon: 109.12, lat: 21.48 },
  { city: '贵阳', province: '贵州省', lon: 106.63, lat: 26.65 },
  { city: '昆明', province: '云南省', lon: 102.83, lat: 24.88 },
  { city: '大理', province: '云南省', lon: 100.27, lat: 25.61 },
  { city: '丽江', province: '云南省', lon: 100.23, lat: 26.86 },
  { city: '拉萨', province: '西藏自治区', lon: 91.17, lat: 29.65 },
  { city: '兰州', province: '甘肃省', lon: 103.83, lat: 36.06 },
  { city: '敦煌', province: '甘肃省', lon: 94.66, lat: 40.14 },
  { city: '西宁', province: '青海省', lon: 101.78, lat: 36.62 },
  { city: '银川', province: '宁夏回族自治区', lon: 106.23, lat: 38.49 },
  { city: '乌鲁木齐', province: '新疆维吾尔自治区', lon: 87.62, lat: 43.83 },
  { city: '喀什', province: '新疆维吾尔自治区', lon: 75.99, lat: 39.47 },
];

const PROVINCE_NAMES = [
  '北京市', '天津市', '河北省', '山西省', '内蒙古自治区', '辽宁省', '吉林省', '黑龙江省',
  '上海市', '江苏省', '浙江省', '安徽省', '福建省', '江西省', '山东省', '河南省',
  '湖北省', '湖南省', '广东省', '广西壮族自治区', '海南省', '重庆市', '四川省', '贵州省',
  '云南省', '西藏自治区', '陕西省', '甘肃省', '青海省', '宁夏回族自治区', '新疆维吾尔自治区',
  '台湾省', '香港特别行政区', '澳门特别行政区',
];

function haversineKm(lon1: number, lat1: number, lon2: number, lat2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function makeSlugId(city: string, year: string, order: number): string {
  const clean = city.replace(/[^\w\u4e00-\u9fa5]/g, '').slice(0, 8) || 'stop';
  return `${clean}-${year}-${String(order).padStart(2, '0')}`;
}

export default function FootprintEditor() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [defaultYear, setDefaultYear] = useState('2026');
  const [filterYear, setFilterYear] = useState('2026');
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form fields
  const [searchQuery, setSearchQuery] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('');
  const [year, setYear] = useState('2026');
  const [date, setDate] = useState('2026.12');
  const [tag, setTag] = useState('');
  const [mode, setMode] = useState<TravelMode>('train');
  const [lon, setLon] = useState('');
  const [lat, setLat] = useState('');
  const [distanceKm, setDistanceKm] = useState('0');
  const [note, setNote] = useState('');

  // Status feedback
  const [osmLoading, setOsmLoading] = useState(false);
  const [osmResults, setOsmResults] = useState<CityPreset[]>([]);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2800);
  };

  useEffect(() => {
    fetch('/data/footprints.json', { cache: 'no-cache' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: FootprintsData | null) => {
        if (json?.trips) {
          setTrips(json.trips);
          setDefaultYear(json.defaultYear || '2026');
          setFilterYear(json.defaultYear || '2026');
          setYear(json.defaultYear || '2026');
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const years = useMemo(() => {
    const set = new Set<string>(['2026', '2025']);
    trips.forEach((t) => set.add(t.year));
    if (year.trim()) set.add(year.trim());
    return [...set].sort((a, b) => b.localeCompare(a));
  }, [trips, year]);

  const filteredTrips = useMemo(() => {
    if (filterYear === '全部') {
      return [...trips].sort((a, b) => a.date.localeCompare(b.date));
    }
    return trips.filter((t) => t.year === filterYear).sort((a, b) => a.order - b.order);
  }, [trips, filterYear]);

  const localMatches = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return CITY_PRESETS.slice(0, 12);
    return CITY_PRESETS.filter(
      (p) => p.city.includes(q) || p.province.includes(q),
    ).slice(0, 12);
  }, [searchQuery]);

  const autoCalcDistance = (nextLon: number, nextLat: number, targetYear: string) => {
    const sameYear = trips
      .filter((t) => t.year === targetYear && t.id !== editingId)
      .sort((a, b) => a.order - b.order);
    const prev = sameYear[sameYear.length - 1];
    if (!prev) {
      setDistanceKm('0');
      return;
    }
    const km = haversineKm(prev.lon, prev.lat, nextLon, nextLat);
    setDistanceKm(String(km));
    setMode(km >= 850 ? 'flight' : 'train');
  };

  const applyPreset = (p: CityPreset) => {
    setCity(p.city);
    setProvince(p.province);
    setLon(p.lon.toFixed(2));
    setLat(p.lat.toFixed(2));
    setSearchQuery(p.city);
    setOsmResults([]);
    autoCalcDistance(p.lon, p.lat, year.trim() || defaultYear);
    showToast(`已填入 ${p.city}（WGS84 ${p.lon.toFixed(2)}, ${p.lat.toFixed(2)}）`);
  };

  const handleOsmSearch = async () => {
    const q = (searchQuery || city).trim();
    if (!q) return showToast('先输入城市名再在线搜索');
    setOsmLoading(true);
    setOsmResults([]);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&accept-language=zh-CN&addressdetails=1&limit=5&q=${encodeURIComponent(q)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('network');
      const items = (await res.json()) as Array<{
        name?: string;
        display_name?: string;
        lon: string;
        lat: string;
        address?: { state?: string; province?: string; city?: string };
      }>;
      const parsed: CityPreset[] = items.map((it) => {
        const rawProv = it.address?.state || it.address?.province || '';
        const matched = PROVINCE_NAMES.find((pn) => rawProv && (pn.includes(rawProv) || rawProv.includes(pn.replace(/[省市]|特别行政区|壮族自治区|回族自治区|维吾尔自治区|自治区/g, ''))));
        return {
          city: (it.name || it.address?.city || q).replace(/市$/, ''),
          province: matched || rawProv || '',
          lon: Number(it.lon),
          lat: Number(it.lat),
        };
      });
      setOsmResults(parsed);
      if (!parsed.length) showToast('未查到匹配结果，可尝试加省份前缀');
    } catch {
      showToast('在线查询暂时不可用（可手动填写经纬度）');
    } finally {
      setOsmLoading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setSearchQuery('');
    setCity('');
    setProvince('');
    setTag('');
    setLon('');
    setLat('');
    setDistanceKm('0');
    setNote('');
    setOsmResults([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numLon = Number(lon);
    const numLat = Number(lat);
    if (!city.trim() || Number.isNaN(numLon) || Number.isNaN(numLat)) {
      return showToast('请先选择城市或填写有效的经纬度');
    }
    const targetYear = year.trim() || defaultYear;
    const numDist = Math.max(0, Math.round(Number(distanceKm) || 0));

    if (editingId) {
      setTrips((prev) =>
        prev.map((t) =>
          t.id === editingId
            ? {
                ...t,
                year: targetYear,
                city: city.trim(),
                province: province.trim() || undefined,
                date: date.trim() || `${targetYear}.01`,
                tag: tag.trim() || '旅途记录',
                mode: numDist > 0 ? mode : undefined,
                lon: Number(numLon.toFixed(2)),
                lat: Number(numLat.toFixed(2)),
                distanceKm: numDist,
                note: note.trim(),
              }
            : t,
        ),
      );
      showToast(`已更新「${city.trim()}」`);
      resetForm();
      return;
    }

    const sameYearCount = trips.filter((t) => t.year === targetYear).length;
    const nextOrder = sameYearCount + 1;
    const newTrip: Trip = {
      id: makeSlugId(city.trim(), targetYear, nextOrder),
      year: targetYear,
      order: nextOrder,
      city: city.trim(),
      province: province.trim() || undefined,
      date: date.trim() || `${targetYear}.01`,
      tag: tag.trim() || '旅途记录',
      mode: numDist > 0 ? mode : undefined,
      lon: Number(numLon.toFixed(2)),
      lat: Number(numLat.toFixed(2)),
      distanceKm: numDist,
      note: note.trim(),
    };
    setTrips((prev) => [...prev, newTrip]);
    setFilterYear(targetYear);
    showToast(`已添加「${newTrip.city}」到 ${targetYear} 年`);
    resetForm();
  };

  const handleEdit = (t: Trip) => {
    setEditingId(t.id);
    setSearchQuery(t.city);
    setCity(t.city);
    setProvince(t.province || '');
    setYear(t.year);
    setDate(t.date);
    setTag(t.tag);
    setMode(t.mode || (t.distanceKm >= 850 ? 'flight' : 'train'));
    setLon(String(t.lon));
    setLat(String(t.lat));
    setDistanceKm(String(t.distanceKm));
    setNote(t.note);
  };

  const handleDelete = (id: string) => {
    setTrips((prev) => {
      const target = prev.find((t) => t.id === id);
      const rest = prev.filter((t) => t.id !== id);
      if (!target) return rest;
      let order = 1;
      return rest.map((item) => {
        if (item.year !== target.year) return item;
        return { ...item, order: order++ };
      });
    });
    if (editingId === id) resetForm();
    showToast('已删除该站');
  };

  const handleMove = (id: string, delta: -1 | 1) => {
    setTrips((prev) => {
      const target = prev.find((t) => t.id === id);
      if (!target) return prev;
      const sameYear = prev
        .filter((t) => t.year === target.year)
        .sort((a, b) => a.order - b.order);
      const idx = sameYear.findIndex((t) => t.id === id);
      const swapIdx = idx + delta;
      if (swapIdx < 0 || swapIdx >= sameYear.length) return prev;
      [sameYear[idx], sameYear[swapIdx]] = [sameYear[swapIdx], sameYear[idx]];
      const orderMap = new Map<string, number>();
      sameYear.forEach((t, i) => orderMap.set(t.id, i + 1));
      return prev.map((t) => (orderMap.has(t.id) ? { ...t, order: orderMap.get(t.id)! } : t));
    });
  };

  const exportPayload: FootprintsData = useMemo(
    () => ({
      years: [...years, '全部'],
      defaultYear,
      trips: [...trips].sort((a, b) =>
        a.year === b.year ? a.order - b.order : b.year.localeCompare(a.year),
      ),
    }),
    [years, defaultYear, trips],
  );

  const exportJson = useMemo(() => JSON.stringify(exportPayload, null, 2), [exportPayload]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(exportJson);
      showToast('已复制完整 JSON，粘贴覆盖 public/data/footprints.json 即可');
    } catch {
      showToast('复制失败，请点击「下载 JSON」');
    }
  };

  const handleDownload = () => {
    const blob = new Blob([exportJson + '\n'], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'footprints.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('已下载 footprints.json，覆盖到 public/data/ 后 git push 上线');
  };

  return (
    <div className="fpe-wrap">
      {toast && (
        <div className="fpe-toast" role="status">
          {toast}
        </div>
      )}

      <div className="fpe-grid">
        <form className="fpe-panel" onSubmit={handleSubmit}>
          <h2>{editingId ? '编辑行程站点' : '添加新行程'}</h2>

          <label className="fpe-field">
            <span>检索城市（内置 68+ 常用城市 WGS84，免 Key）</span>
            <div className="fpe-search-row">
              <input
                type="text"
                placeholder="输入如：厦门、青岛、大理、拉萨…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button
                type="button"
                className="fpe-btn"
                disabled={osmLoading}
                onClick={handleOsmSearch}
              >
                {osmLoading ? '查询中…' : 'OSM 在线搜'}
              </button>
            </div>
          </label>

          <div className="fpe-chips" aria-label="匹配城市">
            {(osmResults.length ? osmResults : localMatches).map((p) => (
              <button
                key={`${p.city}-${p.lon}-${p.lat}`}
                type="button"
                className="fpe-chip"
                onClick={() => applyPreset(p)}
              >
                {p.city}
                {p.province ? ` · ${p.province.replace(/[省市]|特别行政区|壮族自治区|回族自治区|维吾尔自治区|自治区/g, '')}` : ''}
              </button>
            ))}
          </div>

          <div className="fpe-row">
            <label className="fpe-field">
              <span>城市名 *</span>
              <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="如：厦门" required />
            </label>
            <label className="fpe-field">
              <span>所属省份（用于点亮地图）</span>
              <input
                list="fpe-province-list"
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                placeholder="如：福建省"
              />
              <datalist id="fpe-province-list">
                {PROVINCE_NAMES.map((pn) => (
                  <option key={pn} value={pn} />
                ))}
              </datalist>
            </label>
          </div>

          <div className="fpe-row">
            <label className="fpe-field">
              <span>年份</span>
              <input value={year} onChange={(e) => setYear(e.target.value)} placeholder="2026" />
            </label>
            <label className="fpe-field">
              <span>日期</span>
              <input value={date} onChange={(e) => setDate(e.target.value)} placeholder="2026.12" />
            </label>
            <label className="fpe-field">
              <span>标签</span>
              <input value={tag} onChange={(e) => setTag(e.target.value)} placeholder="看海 / 出差" />
            </label>
          </div>

          <div className="fpe-row">
            <label className="fpe-field">
              <span>经度 lon (WGS84)</span>
              <input value={lon} onChange={(e) => setLon(e.target.value)} placeholder="118.09" required />
            </label>
            <label className="fpe-field">
              <span>纬度 lat (WGS84)</span>
              <input value={lat} onChange={(e) => setLat(e.target.value)} placeholder="24.48" required />
            </label>
            <label className="fpe-field">
              <span>距上一站 (km)</span>
              <input value={distanceKm} onChange={(e) => setDistanceKm(e.target.value)} placeholder="自动计算" />
            </label>
          </div>

          <div className="fpe-field">
            <span>出行方式（起点可忽略）</span>
            <div className="fpe-modes" role="group" aria-label="选择出行方式">
              {(
                [
                  { id: 'flight', label: '飞机', icon: 'ri-plane-fill' },
                  { id: 'train', label: '高铁', icon: 'ri-train-fill' },
                  { id: 'ship', label: '轮船', icon: 'ri-ship-fill' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={mode === m.id}
                  className={`fpe-mode-btn fpe-mode-btn--${m.id}`}
                  onClick={() => setMode(m.id)}
                >
                  <i className={m.icon} aria-hidden="true" />
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          <label className="fpe-field">
            <span>一句话小记</span>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="记录这一站最有画面感的瞬间…"
            />
          </label>

          <div className="fpe-actions">
            <button type="submit" className="fpe-btn fpe-btn--primary">
              {editingId ? '保存修改' : '添加到列表'}
            </button>
            {editingId && (
              <button type="button" className="fpe-btn" onClick={resetForm}>
                取消编辑
              </button>
            )}
          </div>
        </form>

        <section className="fpe-panel">
          <div className="fpe-list-head">
            <h2>当前行程（{filteredTrips.length} 站）</h2>
            <div className="fpe-years">
              {[...years, '全部'].map((y) => (
                <button
                  key={y}
                  type="button"
                  aria-pressed={filterYear === y}
                  onClick={() => setFilterYear(y)}
                >
                  {y}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <p className="fpe-muted">正在读取 /data/footprints.json…</p>
          ) : (
            <ul className="fpe-list">
              {filteredTrips.map((t, idx) => (
                <li key={t.id} className="fpe-item">
                  <div className="fpe-item__main">
                    <span className="fpe-item__order">{idx + 1}</span>
                    <div>
                      <div className="fpe-item__title">
                        <strong>{t.city}</strong>
                        <span className="fpe-muted">{t.province || ''}</span>
                        <span className="fpe-badge">{t.date}</span>
                        {t.distanceKm > 0 && (
                          <span className={`fpe-badge fpe-badge--${t.mode || 'train'}`}>
                            {t.mode === 'flight' ? '飞机' : t.mode === 'ship' ? '轮船' : '高铁'} {t.distanceKm}km
                          </span>
                        )}
                      </div>
                      {t.note && <p className="fpe-item__note">{t.note}</p>}
                    </div>
                  </div>
                  <div className="fpe-item__ops">
                    {filterYear !== '全部' && (
                      <>
                        <button type="button" title="上移" onClick={() => handleMove(t.id, -1)}>↑</button>
                        <button type="button" title="下移" onClick={() => handleMove(t.id, 1)}>↓</button>
                      </>
                    )}
                    <button type="button" title="编辑" onClick={() => handleEdit(t)}>改</button>
                    <button type="button" title="删除" className="is-danger" onClick={() => handleDelete(t.id)}>删</button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="fpe-export">
            <div className="fpe-export__bar">
              <button type="button" className="fpe-btn fpe-btn--primary" onClick={handleDownload}>
                下载 footprints.json
              </button>
              <button type="button" className="fpe-btn" onClick={handleCopy}>
                一键复制 JSON
              </button>
            </div>
            <p className="fpe-muted">
              覆盖保存到仓库的 <code>public/data/footprints.json</code> 后 <code>git push</code>，GitHub Actions 会自动重新构建上线（新省份会自动点亮，不用再改代码）。
            </p>
            <details className="fpe-preview">
              <summary>展开查看生成的 JSON 预览</summary>
              <pre>{exportJson}</pre>
            </details>
          </div>
        </section>
      </div>
    </div>
  );
}
