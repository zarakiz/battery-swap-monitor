/* 換電觀測站 — 前端 (Gogoro + Ionex 合併視圖) */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmtN = n => Number(n || 0).toLocaleString('en-US');
const shortDate = d => { const [, m, day] = d.split('-'); return `${Number(m)}/${Number(day)}`; };

const NETS = [
  { id: 'gogoro', label: 'Gogoro' },
  { id: 'ionex', label: 'Ionex' },
];

/* 縣市:由北到南固定順序 */
const CITY_ORDER = ['基隆市','台北市','新北市','桃園市','新竹市','新竹縣','苗栗縣','台中市','彰化縣','南投縣','雲林縣','嘉義市','嘉義縣','台南市','高雄市','屏東縣','宜蘭縣','花蓮縣','台東縣','澎湖縣','金門縣','連江縣'];
const cityRank = c => { const i = CITY_ORDER.indexOf(c); return i < 0 ? 999 : i; };
const cmpCity = (a, b) => (cityRank(a) - cityRank(b)) || (a < b ? -1 : a > b ? 1 : 0);
/* 區:逐字筆畫數排序 (字源:Unicode Unihan kRSUnicode, 依台灣教育部標準字體校正) */
const STROKES = {"七":2,"三":3,"上":3,"下":3,"中":4,"丹":4,"九":2,"二":2,"五":4,"井":4,"仁":4,"仙":5,"份":6,"伸":7,"佳":8,"來":8,"保":9,"信":9,"元":4,"光":6,"內":4,"八":2,"公":4,"六":4,"冬":5,"前":9,"功":5,"勢":13,"化":4,"北":5,"區":11,"卑":8,"卓":8,"南":9,"原":10,"口":3,"古":5,"台":5,"吉":6,"同":6,"名":6,"后":6,"和":8,"員":10,"善":12,"嘉":14,"四":5,"國":11,"圍":12,"園":13,"土":3,"地":6,"坑":7,"坪":8,"城":9,"埔":10,"埕":10,"埤":11,"基":11,"堵":11,"塘":13,"壁":16,"壇":16,"壢":19,"士":3,"壯":7,"壽":14,"外":5,"大":3,"太":4,"如":6,"姓":8,"子":3,"學":16,"安":6,"官":8,"定":8,"宜":8,"富":12,"寧":14,"寮":15,"寶":20,"將":11,"小":3,"尖":6,"尾":7,"屋":9,"屏":9,"屯":4,"山":3,"岡":8,"峰":10,"島":10,"峽":10,"崁":10,"崎":11,"崙":11,"嶼":17,"巒":22,"州":6,"巢":11,"左":5,"市":5,"布":5,"平":5,"庄":6,"店":8,"庫":10,"康":11,"廟":15,"彌":17,"彰":14,"後":9,"復":12,"德":15,"心":4,"忠":8,"恆":9,"愛":13,"成":6,"投":7,"文":4,"斗":4,"新":13,"旗":14,"日":4,"星":9,"春":9,"暖":13,"朴":6,"杉":7,"村":7,"東":8,"松":8,"板":8,"枋":8,"林":8,"柳":9,"栗":10,"桃":10,"桐":10,"梅":11,"梓":11,"梧":11,"棲":12,"楊":13,"楠":13,"樂":15,"樹":16,"橋":16,"橫":16,"歌":14,"止":4,"正":5,"武":8,"歸":18,"民":5,"水":4,"永":5,"汐":6,"江":6,"池":6,"沙":7,"河":8,"治":8,"泰":10,"洛":9,"津":9,"洲":9,"淡":11,"深":11,"清":11,"港":12,"湖":12,"源":13,"溪":13,"滿":14,"潭":15,"潮":15,"澎":15,"澳":16,"濃":16,"濱":17,"灣":25,"烈":10,"烏":10,"燕":16,"營":17,"獅":13,"玉":5,"球":11,"琉":10,"瑞":13,"田":5,"甲":5,"番":12,"白":5,"石":5,"碇":13,"礁":17,"社":7,"神":9,"福":13,"秀":7,"穗":17,"竹":6,"竿":9,"結":11,"綠":13,"線":14,"縣":16,"羅":19,"美":9,"義":3,"肚":7,"股":8,"背":9,"腳":13,"臺":14,"興":15,"芎":6,"芝":7,"芬":7,"花":7,"芳":7,"苑":8,"苓":8,"苗":8,"茄":8,"草":9,"莊":10,"莿":11,"華":11,"萣":11,"萬":13,"蓮":14,"蘆":19,"蘇":19,"蘭":20,"虎":8,"螺":17,"袋":10,"裡":12,"褒":14,"西":6,"觀":25,"谷":7,"豆":7,"豐":18,"貢":10,"路":13,"車":7,"軍":9,"通":10,"造":10,"連":10,"達":12,"邊":18,"鄉":12,"里":7,"重":9,"野":11,"金":8,"銅":13,"鎮":17,"鑼":26,"長":8,"門":8,"間":12,"關":19,"阿":7,"陀":7,"隆":11,"雄":12,"雅":12,"集":12,"雙":18,"雲":12,"霄":15,"霧":19,"靖":13,"音":9,"頂":11,"頭":16,"館":16,"香":9,"馬":10,"高":10,"魚":11,"鳥":11,"鳳":14,"鶯":21,"鹽":24,"鹿":11,"麟":23,"麥":11,"麻":11,"鼓":13,"龍":16,"龜":16};
const strokeKey = s => [...s].map(c => STROKES[c] ?? 99);
const cmpStroke = (a, b) => {
  const ka = strokeKey(a), kb = strokeKey(b);
  for (let i = 0; i < Math.max(ka.length, kb.length); i++) {
    const d = (ka[i] ?? 99) - (kb[i] ?? 99);
    if (d) return d;
  }
  return a < b ? -1 : a > b ? 1 : 0;
};

const S = {
  range: 30, start: null, end: null,
  city: '', district: '',
  manifest: null, cities: {},
  T: {},                 // net -> trends.json
  dates: [],             // 聯集日期(排序)
  dailyCache: {},        // net -> {date: daily}
  charts: {},
};
const FIELD_ZH = { rid: '站點編號', name: '站名', address: '地址', city: '縣市', district: '區', zip: '郵遞區號', lat: '緯度', lng: '經度', state: '營運狀態', state_raw: '原始狀態碼', reason: '暫停原因碼', maint_start: '暫停開始', maint_end: '暫停結束', h24: '24小時營業', hours: '營業時間', istatus: '內部狀態' };
const REASON_ZH = { 2: '設備保養' };
// Iconoir 圖標 (inline SVG，取代 emoji；stroke 用 currentColor 跟著文字顏色)
const IC = {
  tools: '<svg width="15" height="15" viewBox="0 0 24 24" stroke-width="1.5" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10.0503 10.6066L2.97923 17.6777C2.19818 18.4587 2.19818 19.7251 2.97923 20.5061V20.5061C3.76027 21.2872 5.0266 21.2872 5.80765 20.5061L12.8787 13.4351" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/><path d="M17.1927 13.7994L21.071 17.6777C21.8521 18.4587 21.8521 19.7251 21.071 20.5061V20.5061C20.29 21.2872 19.0236 21.2872 18.2426 20.5061L12.0341 14.2977" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.73267 5.90381L4.61135 6.61092L2.49003 3.07539L3.90424 1.66117L7.43978 3.78249L6.73267 5.90381ZM6.73267 5.90381L9.5629 8.73404" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.0503 10.6066C9.2065 8.45359 9.37147 5.62861 11.111 3.8891C12.8505 2.14958 16.0607 1.76778 17.8285 2.82844L14.7878 5.86911L14.5052 8.98015L17.6162 8.69754L20.6569 5.65686C21.7176 7.42463 21.3358 10.6349 19.5963 12.3744C17.8567 14.1139 15.0318 14.2789 12.8788 13.435" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  checkCircle: '<svg width="15" height="15" stroke-width="1.5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7 12.5L10 15.5L17 8.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  pause: '<svg width="15" height="15" stroke-width="1.5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 18.4V5.6C6 5.26863 6.26863 5 6.6 5H9.4C9.73137 5 10 5.26863 10 5.6V18.4C10 18.7314 9.73137 19 9.4 19H6.6C6.26863 19 6 18.7314 6 18.4Z" stroke="currentColor" stroke-width="1.5"/><path d="M14 18.4V5.6C14 5.26863 14.2686 5 14.6 5H17.4C17.7314 5 18 5.26863 18 5.6V18.4C18 18.7314 17.7314 19 17.4 19H14.6C14.2686 19 14 18.7314 14 18.4Z" stroke="currentColor" stroke-width="1.5"/></svg>',
};
const fmtTWT = iso => {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    const p = n => String(n).padStart(2, '0');
    const tz = 'Asia/Taipei';
    const M = Number(new Intl.DateTimeFormat('en', { timeZone: tz, month: 'numeric' }).format(d));
    const D = Number(new Intl.DateTimeFormat('en', { timeZone: tz, day: 'numeric' }).format(d));
    const h = new Intl.DateTimeFormat('en', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
    return `${M}/${D} ${h}`;
  } catch (e) { return String(iso); }
};
const fmtVal = (f, v) => {
  if (v === null || v === undefined) return '—';
  if (f === 'state') return v === 1 ? '營運中' : '非營運中';
  if (f === 'h24') return v ? '是' : '否';
  if (f === 'maint_start' || f === 'maint_end') return fmtTWT(v);
  if (f === 'reason') return REASON_ZH[v] ? `${REASON_ZH[v]} (${v})` : `暫停服務 (${v})`;
  if (f === 'istatus') return { AUTO: '正常營運', MAINTENANCE: '設備保養', BUILDING: '建置中' }[v] || String(v);
  return String(v);
};
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cssVar = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const netColor = id => cssVar(id === 'gogoro' ? '--gogoro' : '--ionex');
const isLight = () => document.documentElement.dataset.theme === 'light';

function initTheme() {
  let t = 'dark';
  try { if (localStorage.getItem('sw-theme') === 'light') t = 'light'; } catch (e) {}
  document.documentElement.dataset.theme = t;
}

/* ---------- 資料 ---------- */
/* 先抓 manifest 就能畫每日卡片：日期、縣市都在 manifest 裡，不必等 trends。
   trends 只給統計與趨勢圖用，改並行抓、背景等，首屏不用排隊等它。 */
async function loadManifest() {
  // manifest 是整頁的起點，失敗就重試一次（部署偶發空檔案時還有機會）
  try {
    S.manifest = await (await fetch('data/manifest.json')).json();
  } catch (e) {
    S.manifest = await (await fetch('data/manifest.json')).json();
  }
  $('#updatedAt').textContent = S.manifest.updated || '—';
  const dateSet = new Set();
  for (const n of NETS) {
    S.dailyCache[n.id] = {};
    // manifest 各網絡的 days 日期與 trends.json 的 dates 完全一致
    ((S.manifest.networks[n.id] || {}).days || []).forEach(d => dateSet.add(d.date));
    const c = (S.manifest.networks[n.id] || {}).cities || {};
    for (const [city, dists] of Object.entries(c)) {
      S.cities[city] = [...new Set([...(S.cities[city] || []), ...dists])].sort(cmpStroke);
    }
  }
  S.dates = [...dateSet].sort();
  // 縣市下拉
  ddCity.setOptions([{ value: '', label: '全台灣' },
    ...Object.keys(S.cities).sort(cmpCity).map(c => ({ value: c, label: c }))]);
  ddDist.setOptions([{ value: '', label: '全部區' }]);
  ddDist.disable();
  const a = $('#dStart'), b = $('#dEnd');
  a.min = S.dates[0]; a.max = S.dates[S.dates.length - 1];
  b.min = S.dates[0]; b.max = S.dates[S.dates.length - 1];
  a.value = S.dates[0]; b.value = S.dates[S.dates.length - 1];
}

/* 兩家 trends 並行抓（之前是一個等一個）；失敗時拋錯，由呼叫端決定只少統計與圖表 */
async function loadTrends() {
  const ts = await Promise.all(
    NETS.map(n => fetch(`data/${n.id}/trends.json`).then(r => r.json())));
  NETS.forEach((n, i) => { S.T[n.id] = ts[i]; });
  S.trendsOk = true;
}

function currentDates() {
  if (S.range === 'custom' && S.start && S.end) return S.dates.filter(d => d >= S.start && d <= S.end);
  return S.dates.slice(-S.range);
}

/* 取某網絡在行政區篩選下的數列(與 S.dates 對齊,缺日為 null) */
function aligned(net, key) {
  const t = S.T[net];
  let se;
  if (S.city && S.district) se = t.districts[`${S.city}|${S.district}`];
  else if (S.city) se = t.cities[S.city];
  else se = t;
  const m = {};
  (se ? t.dates : []).forEach((d, i) => { m[d] = i; });
  if (!se) return S.dates.map(() => null);
  return S.dates.map(d => (m[d] != null && se[key][m[d]] != null ? se[key][m[d]] : null));
}

async function getDaily(net, date) {
  const cache = S.dailyCache[net];
  if (!(date in cache)) {
    // 日期來自 manifest（與 trends 的 dates 一致），不必等 trends 到齊；
    // 個別網絡缺該日 daily 時 fetch 會 404，r.ok 判斷後記 null，不報錯。
    if (S.dates.includes(date)) {
      // 個別 daily 抓失敗（404、空檔案、解析錯誤）只少那一天，不能拖垮整頁
      try {
        const r = await fetch(`data/${net}/daily/${date}.json`);
        cache[date] = r.ok ? await r.json() : null;
      } catch (e) { cache[date] = null; }
    } else {
      cache[date] = null;
    }
  }
  return cache[date];
}

const inRegion = s =>
  (!S.city || s.city === S.city) && (!S.district || s.district === S.district);

/* ---------- 渲染 ---------- */
function countUp(el, to) {
  if (reduceMotion) { el.textContent = fmtN(to); return; }
  const dur = 650, t0 = performance.now();
  const step = t => {
    const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmtN(Math.round(to * e));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function netPeriod(net, dates) {
  const total = aligned(net, 'total'), added = aligned(net, 'added'), removed = aligned(net, 'removed');
  const idx = dates.map(d => S.dates.indexOf(d)).filter(i => i >= 0 && total[i] != null);
  if (!idx.length) return { total: 0, first: 0, added: 0, removed: 0 };
  return {
    total: total[idx[idx.length - 1]],
    first: total[idx[0]],
    added: idx.reduce((a, i) => a + (added[i] || 0), 0),
    removed: idx.reduce((a, i) => a + (removed[i] || 0), 0),
  };
}

function renderStats(dates) {
  const region = S.district ? `${S.city}・${S.district}` : S.city || '全台灣';
  const scope = `${shortDate(dates[0])} – ${shortDate(dates[dates.length - 1])}・${region}`;
  for (const n of NETS) {
    const q = netPeriod(n.id, dates);
    const nv = q.added - q.removed;
    countUp($(`#stTotal-${n.id}`), q.total);
    countUp($(`#stAdded-${n.id}`), q.added);
    countUp($(`#stRemoved-${n.id}`), q.removed);
    const ne = $(`#stNet-${n.id}`);
    ne.textContent = (nv > 0 ? '+' : '') + fmtN(nv);
    ne.className = 'mnum' + (nv > 0 ? ' up' : nv < 0 ? ' down' : '');
  }
  $('#totalSub').textContent = scope;
  $('#addSub').textContent = scope;
  $('#rmSub').textContent = scope;
  $('#feedSub').textContent = scope;
}

function chartDefaults() {
  if (!window.Chart) return;
  const light = isLight();
  Chart.defaults.color = light ? '#5C685B' : '#A3AFA2';
  Chart.defaults.borderColor = light ? 'rgba(28,35,27,.08)' : 'rgba(241,236,223,.07)';
  Chart.defaults.font.family = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
  Chart.defaults.font.size = 12;
}

function renderCharts(dates) {
  if (!window.Chart) return;
  if (!S.trendsOk) return; // trends 未到齊時不畫圖（首屏分段載入期間可能被切換主題觸發）
  Object.values(S.charts).forEach(c => c.destroy());
  S.charts = {};
  const light = isLight();
  const labels = dates.map(shortDate);
  const idx = dates.map(d => S.dates.indexOf(d));
  const gridColor = light ? 'rgba(28,35,27,.07)' : 'rgba(241,236,223,.06)';
  // 注意:Chart.js 會原地修改傳入的 options(寫回解析後的 scales 等),故每張圖
  // 都必須用此函式產生全新的物件,不可共用同一份,否則長條圖第一組柱子會被算到畫面外。
  const baseOpts = () => ({
    responsive: true, maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { labels: { boxWidth: 14, boxHeight: 14, usePointStyle: true, padding: 16 } },
      tooltip: {
        backgroundColor: light ? 'rgba(255,255,255,.97)' : 'rgba(16,22,16,.97)',
        titleColor: light ? '#1C231B' : '#F1ECDF',
        bodyColor: light ? '#1C231B' : '#F1ECDF',
        borderColor: light ? 'rgba(28,35,27,.16)' : 'rgba(205,235,77,.4)',
        borderWidth: 1, padding: 12, cornerRadius: 10, displayColors: true,
        titleFont: { weight: '700', size: 13 }, bodyFont: { size: 13 },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { maxTicksLimit: 8, maxRotation: 0 } },
      y: { grid: { color: gridColor }, ticks: { precision: 0 } },
    },
    animation: reduceMotion ? false : { duration: 700, easing: 'easeOutQuart' },
  });
  const barOpts = () => {
    const o = baseOpts();
    o.scales.y.suggestedMin = 0;
    return o;
  };
  // 趨勢圖專用:y 軸截斷(不從 0 開始)＋雙軸分帶。
  // 雙品牌時 Gogoro 用左軸、線走上半;Ionex 用右軸、線走下半,兩線不重疊。
  // 單品牌時不分帶,線置中(跟每日新增/移除的單柱置中同理)。
  // 做法:先取緊貼資料的範圍,再把另一側撐開一個範圍的空間,線就被擠到要的那半。
  const trendBand = (arr, top) => {
    const v = arr.filter(x => x != null);
    if (!v.length) return null;
    const pad = Math.max(2, Math.round((Math.max(...v) - Math.min(...v)) * 0.6) || 2);
    let lo = Math.min(...v) - pad, hi = Math.max(...v) + pad;
    const r = hi - lo;
    if (top === true) lo -= r; else if (top === false) hi += r;
    return { min: lo, max: hi };
  };
  // 趨勢圖 legend 點擊後重新佈局：
  // 雙線→分帶雙軸；單線→移除另一軸、剩餘線置中(左軸)。
  const relayoutTrend = chart => {
    const ds = chart.data.datasets;
    const vis = ds.filter((d, i) => chart.isDatasetVisible(i));
    if (!vis.length) return;
    const gC = netColor('gogoro'), iC = netColor('ionex');
    const o = chart.options.scales;
    const mkTitle = (t, c) => ({ display: true, text: t, color: c, font: { weight: '700' } });
    if (vis.length === 2) {
      const g = vis.find(d => d._net === 'gogoro'), i = vis.find(d => d._net === 'ionex');
      const gR = trendBand(g.data, true), iR = trendBand(i.data, false);
      Object.assign(o.y, gR, { title: mkTitle('Gogoro 站數', gC), ticks: { precision: 0, color: gC } });
      o.y1 = { ...iR, position: 'right', display: true, title: mkTitle('Ionex 站數', iC),
        grid: { drawOnChartArea: false }, ticks: { precision: 0, color: iC } };
      g.yAxisID = 'y'; i.yAxisID = 'y1';
    } else {
      const d = vis[0], isI = d._net === 'ionex';
      const c = isI ? iC : gC, t = isI ? 'Ionex 站數' : 'Gogoro 站數';
      const r = trendBand(d.data, null);
      Object.assign(o.y, r, { title: mkTitle(t, c), ticks: { precision: 0, color: c } });
      // 注意:Chart.js 的 update() 不會移除已建立的 scale,故用 display:false 隱藏右軸
      if (o.y1) o.y1.display = false;
      d.yAxisID = 'y';
    }
  };
  const trendOpts = (gData, iData) => {
    const o = baseOpts();
    const gC = netColor('gogoro'), iC = netColor('ionex');
    const gHas = gData.some(v => v != null), iHas = iData.some(v => v != null);
    const axTitle = (tx, c) => ({ display: true, text: tx, color: c, font: { weight: '700' } });
    if (gHas && iHas) {
      const gR = trendBand(gData, true);
      o.scales.y = { ...o.scales.y, ...(gR || {}),
        title: axTitle('Gogoro 站數', gC), ticks: { precision: 0, color: gC } };
      const iR = trendBand(iData, false);
      o.scales.y1 = { ...(iR || {}), position: 'right',
        title: axTitle('Ionex 站數', iC),
        grid: { drawOnChartArea: false }, ticks: { precision: 0, color: iC } };
    } else {
      // 單品牌:只用左軸、不分帶,線垂直置中
      const onlyI = iHas;
      const r = trendBand(onlyI ? iData : gData, null);
      const c = onlyI ? iC : gC, t = onlyI ? 'Ionex 站數' : 'Gogoro 站數';
      o.scales.y = { ...o.scales.y, ...(r || {}),
        title: axTitle(t, c), ticks: { precision: 0, color: c } };
    }
    // legend 點擊開關品牌時,同步調整軸(移除隱藏品牌的軸、剩餘線置中)。
    // 注意:用 setDatasetVisibility 只改可見性 flag、不觸發 update,
    // 再加軸調整一起做一次 chart.update(),線條淡出＋軸縮放同步動畫才絲滑。
    // 若用 hide()/show() 會先觸發一次 update,跟後面的 update 打架造成卡頓。
    o.plugins.legend.onClick = (e, item, legend) => {
      const chart = legend.chart, i = item.datasetIndex;
      const vis = chart.isDatasetVisible(i);
      chart.setDatasetVisibility(i, !vis);
      item.hidden = vis;
      relayoutTrend(chart);
      chart.update();
    };
    return o;
  };
  // 趨勢圖 dataset:直線段(tension 0,一天一個點用折線最誠實)、綁定所屬 y 軸;
  // 全空的品牌不畫(避免空軸)。單品牌時綁左軸。
  const trendDS = (net, key, yAxisID) => {
    const ds = lineDS(net, key);
    if (!ds.data.some(v => v != null)) return null;
    ds._net = net;
    ds.yAxisID = yAxisID;
    ds.tension = 0;
    return ds;
  };
  const lineDS = (net, key) => {
    const n = NETS.find(x => x.id === net);
    const data = idx.map(i => aligned(net, key)[i]);
    const npts = data.filter(v => v != null).length;
    return {
      label: n.label,
      data,
      borderColor: netColor(net), backgroundColor: netColor(net),
      tension: .28, borderWidth: 2.2,
      // 單一資料點時顯示圓點,否則線條本身已足夠
      pointRadius: npts < 2 ? 4 : 0, pointHoverRadius: 5,
      spanGaps: true,
    };
  };
  // 兩品牌柱子貼在一起:組寬固定≈40px(2 根 20px),不隨天數撐開;
  // 剩單一品牌時 maxBarThickness 會把柱子限在 20px 置中。
  const barGroupPct = (() => {
    const w = ($('#chAdd')?.clientWidth || 600);
    const catW = w / Math.max(dates.length, 1);
    return Math.min(0.95, 40 / catW);
  })();
  const barDS = (net, key) => {
    const n = NETS.find(x => x.id === net);
    return {
      label: n.label,
      data: idx.map(i => aligned(net, key)[i]),
      backgroundColor: netColor(net) + 'D9',
      hoverBackgroundColor: netColor(net),
      borderRadius: 5, maxBarThickness: 20, borderSkipped: false,
      barPercentage: 1.0, categoryPercentage: barGroupPct,
    };
  };
  // 該區間全為 0/null 的品牌不畫,只剩一組時柱子自動置中對齊日期
  const liveBarDS = (net, key) => {
    const ds = barDS(net, key);
    return ds.data.some(v => v) ? ds : null;
  };
  const gTrend = idx.map(i => aligned('gogoro', 'total')[i]);
  const iTrend = idx.map(i => aligned('ionex', 'total')[i]);
  const gHas = gTrend.some(v => v != null), iHas = iTrend.some(v => v != null);
  const both = gHas && iHas;
  S.charts.total = new Chart($('#chTotal'), {
    type: 'line',
    data: { labels, datasets: [
      gHas ? trendDS('gogoro', 'total', 'y') : null,
      iHas ? trendDS('ionex', 'total', both ? 'y1' : 'y') : null,
    ].filter(Boolean) },
    options: trendOpts(gTrend, iTrend),
  });
  // 長條圖:Y 軸不顯示負值
  S.charts.add = new Chart($('#chAdd'), {
    type: 'bar',
    data: { labels, datasets: [liveBarDS('gogoro', 'added'), liveBarDS('ionex', 'added')].filter(Boolean) },
    options: barOpts(),
  });
  S.charts.rm = new Chart($('#chRm'), {
    type: 'bar',
    data: { labels, datasets: [liveBarDS('gogoro', 'removed'), liveBarDS('ionex', 'removed')].filter(Boolean) },
    options: barOpts(),
  });
}

function stationRow(net, s, badge) {
  const gmap = (s.lat != null && s.lng != null)
    ? `<a class="maplink" target="_blank" rel="noopener" href="https://www.google.com.tw/maps/search/?api=1&query=${s.lat},${s.lng}">地圖</a>` : '';
  const dist = [s.city, s.district].filter(Boolean).join('・');
  const nc = net === 'gogoro' ? 'b-net-g' : 'b-net-i';
  const nl = net === 'gogoro' ? 'Gogoro' : 'Ionex';
  const ft = badge.cls === 'b-add' ? 'a' : 'r';
  return `<div class="station" data-ft="${ft}">
    <span class="badge ${nc}">${nl}</span>
    <span class="badge ${badge.cls}">${badge.tx}</span>
    <div class="grow">
      <div class="nm">${esc(s.name || '(未命名)')}</div>
      ${dist ? `<div class="distline">${esc(dist)}</div>` : ''}
      <div class="ad">${esc(s.address || '')}</div>
      <div class="hrs">
        <svg viewBox="0 0 16 16" class="ic"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 4.5V8l2.5 1.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        ${esc(s.h24 ? '24 小時營業' : (s.hours || '營業時間未定'))}
        ${gmap ? `・${gmap}` : ''}
      </div>
    </div>
  </div>`;
}

function changedRow(net, c) {
  const rows = c.fields.map(f =>
    `<tr><th>${esc(FIELD_ZH[f] || f)}</th><td class="b">${esc(fmtVal(f, c.before[f]))}</td><td class="a">${esc(fmtVal(f, c.after[f]))}</td></tr>`).join('');
  const nc = net === 'gogoro' ? 'b-net-g' : 'b-net-i';
  const nl = net === 'gogoro' ? 'Gogoro' : 'Ionex';
  // 暫停服務詳細公告 (如:設備保養期間)
  let maint = '';
  if (c.maint && (c.maint.reason != null || c.maint.start)) {
    const r = c.maint.reason;
    const rtx = r != null ? (REASON_ZH[r] || '暫停服務') : '暫停服務';
    const period = c.maint.start ? `${fmtTWT(c.maint.start)}${c.maint.end ? ' → ' + fmtTWT(c.maint.end) : ''}` : '';
    // 設備保養用 tools，暫停服務用 pause
    const ic = r === 2 ? IC.tools : IC.pause;
    maint = `<div class="maint-note"><span class="mnt-ic">${ic}</span><span><b>${esc(rtx)}</b>${period ? `：${esc(period)} 暫停服務` : '，暫時不提供交換電池服務'}</span></div>`;
  } else if (c.fields.includes('reason') && c.before.reason === 2 && c.after.reason == null) {
    // 保養完成：暫停原因從設備保養變回空值，位置與風格跟設備保養公告相同
    maint = `<div class="maint-note"><span class="mnt-ic">${IC.checkCircle}</span><span><b>保養完成</b></span></div>`;
  } else if (c.fields.includes('istatus') && c.after.istatus === 'MAINTENANCE') {
    // Ionex 內部狀態進保養（App 內部 API，公開 API 無此欄位）
    maint = `<div class="maint-note"><span class="mnt-ic">${IC.tools}</span><span><b>設備保養</b>，暫時不提供交換電池服務</span></div>`;
  } else if (c.fields.includes('istatus') && c.before.istatus === 'MAINTENANCE' && c.after.istatus === 'AUTO') {
    // Ionex 保養完成：內部狀態從維修中變回正常
    maint = `<div class="maint-note"><span class="mnt-ic">${IC.checkCircle}</span><span><b>保養完成</b></span></div>`;
  }
  return `<div class="station" data-ft="c">
    <span class="badge ${nc}">${nl}</span>
    <span class="badge b-chg">異動</span>
    <div class="grow">
      <div class="nm">${esc(c.name || '(未命名)')}</div>
      ${[c.city, c.district].filter(Boolean).join('・') ? `<div class="distline">${esc([c.city, c.district].filter(Boolean).join('・'))}</div>` : ''}
      ${maint}
      <details class="chg"><summary>變更 ${c.fields.length} 個欄位</summary>
        <table class="chg-table"><tr><th>欄位</th><th>變更前</th><th>變更後</th></tr>${rows}</table>
      </details>
    </div>
  </div>`;
}

/* 展開時才把該天的卡片塞進 DOM（只做一次，用完釋放字串） */
function fillDayBody(div) {
  if (div._feedHtml == null) return;
  div.querySelector('.daybody-pad').innerHTML = div._feedHtml;
  div._feedHtml = null;
}

async function renderFeed(dates) {
  const box = $('#feedList');
  box.innerHTML = '';
  // 並行抓取所有日期×品牌的 daily JSON(每個只有幾 KB),避免一個一個等;
  // 抓完再一次渲染,卡片就不會逐張跳出來。
  const rev = [...dates].reverse();
  const fetched = await Promise.all(
    rev.map(d => Promise.all(NETS.map(n => getDaily(n.id, d))))
  );
  let total = 0;
  const maxW = { a: 1, r: 1, c: 1 };
  rev.forEach((d, di) => {
    let cnt = { a: 0, r: 0, c: 0 };
    // 總順位：Ionex 新增、移除、異動，再 Gogoro 新增、移除、異動（先照品牌分，再照類型分）。
    const html = [...NETS].reverse().map(n => {
      const ni = NETS.indexOf(n);
      const daily = fetched[di][ni];
      if (!daily) return '';
      const added = (daily.added || []).filter(inRegion);
      const removed = (daily.removed || []).filter(inRegion);
      const changed = (daily.changed || []).filter(inRegion);
      cnt.a += added.length; cnt.r += removed.length; cnt.c += changed.length;
      return added.map(s => stationRow(n.id, s, { cls: 'b-add', tx: '新增' })).join('')
        + removed.map(s => stationRow(n.id, s, { cls: 'b-rm', tx: '移除' })).join('')
        + changed.map(c => changedRow(n.id, c)).join('');
    }).join('');
    if (!html) return;
    total += cnt.a + cnt.r + cnt.c;
    maxW.a = Math.max(maxW.a, String(cnt.a).length);
    maxW.r = Math.max(maxW.r, String(cnt.r).length);
    maxW.c = Math.max(maxW.c, String(cnt.c).length);
    const div = document.createElement('div');
    div.className = 'dayblock';
    div.innerHTML = `<button type="button" class="dayhead" aria-expanded="false">`
      + `<svg class="daychev" viewBox="0 0 16 16"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`
      + `<span class="daydate">${esc(d)}</span>`
      + `<span class="dcount">新增 <span class="dcn" data-t="a">${cnt.a}</span>・移除 <span class="dcn" data-t="r">${cnt.r}</span>・異動 <span class="dcn" data-t="c">${cnt.c}</span></span>`
      + `</button><div class="daybody"><div class="daybody-in"><div class="daybody-pad"></div></div></div>`;
    // 延遲渲染：卡片 HTML 先存在 JS 變數裡，展開該天時才塞進 DOM。
    // 之前是 30 天 900 張卡一次全塞（約 1.8 萬個節點），光排版就拖慢整頁，
    // 電腦版視窗大、一次畫的範圍多，卡頓特別明顯。
    div._feedHtml = html;
    const head = div.querySelector('.dayhead');
    head.addEventListener('click', () => {
      fillDayBody(div);
      const open = div.classList.toggle('open');
      head.setAttribute('aria-expanded', String(open));
      applyFeedFilter();
    });
    box.appendChild(div);
  });
  if (!total) box.innerHTML = '<div class="feed-empty">這段期間、這個地區沒有站點異動。</div>';
  // 三欄數字各自以當次顯示的最大位數為寬、右對齊：位數少的行補空白對齊；
  // 哪天某欄破 100，該欄自動撐到 3 位數，其他行跟著對齊。
  box.style.setProperty('--dcn-wa', maxW.a + 'ch');
  box.style.setProperty('--dcn-wr', maxW.r + 'ch');
  box.style.setProperty('--dcn-wc', maxW.c + 'ch');
  applyFeedFilter();
}

/* ---------- 每日異動類型篩選 (新增/移除/異動,可複選) ---------- */
function applyFeedFilter() {
  const on = new Set([...document.querySelectorAll('.feed-filter input:checked')].map(i => i.dataset.ft));
  const blocks = document.querySelectorAll('#feedList .dayblock');
  let anyVisible = false;
  blocks.forEach(b => {
    // 卡片可能還沒塞進 DOM（延遲渲染），改用標頭的 dcount 數字判斷該天是否還有可見類型；
    // dcount 是 renderFeed 用篩選後的筆數算的，跟卡片數一致，結果跟以前掃卡片相同。
    const counts = {};
    b.querySelectorAll('.dcount .dcn').forEach(n => { counts[n.dataset.t] = +n.textContent || 0; });
    const vis = ['a', 'r', 'c'].some(t => on.has(t) && counts[t] > 0);
    b.querySelectorAll('.station').forEach(row => {
      row.style.display = on.has(row.dataset.ft) ? '' : 'none';
    });
    b.style.display = vis ? '' : 'none';
    if (vis) anyVisible = true;
    // 取消勾選的類型：數字保留原數、只加刪除線，不歸零
    b.querySelectorAll('.dcount .dcn').forEach(n => {
      n.classList.toggle('off', !on.has(n.dataset.t));
    });
  });
  const nom = document.getElementById('feedNoMatch');
  if (nom) nom.style.display = (blocks.length > 0 && !anyVisible) ? '' : 'none';
}

/* ---------- 主流程 ---------- */
async function render() {
  const dates = currentDates();
  if (!dates.length) return;
  updateSummary();
  // trends 若尚未到齊（或抓失敗），先只畫每日卡片，統計與圖表等 trends 到再補
  if (S.trendsOk) { renderStats(dates); renderCharts(dates); }
  await renderFeed(dates);
}

function setupStickyFilters() {
  const bar = document.querySelector('.filters');
  const sentinel = document.getElementById('filterSentinel');
  if (!bar || !sentinel) return;
  const setTop = () => {
    const h = document.querySelector('.topbar').offsetHeight;
    document.documentElement.style.setProperty('--sticky-top', (h + 10) + 'px');
  };
  setTop();
  addEventListener('resize', setTop);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setTop);
  const stickyPx = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sticky-top')) || 86;
  new IntersectionObserver(([e]) => {
    const stuck = e.boundingClientRect.top < stickyPx();
    bar.classList.toggle('is-stuck', stuck);
    if (!stuck) bar.classList.remove('expanded');
  }, { threshold: 0 }).observe(sentinel);
  // 手機摘要列:點一下展開/收合
  $('#filterSummary').addEventListener('click', () => {
    bar.classList.toggle('expanded');
  });
}

/* ---------- 自定義下拉選單(主題融合,不彈系統選單) ---------- */
function closeAllDropdowns() {
  document.querySelectorAll('.dd.open').forEach(d => {
    d.classList.remove('open');
    d.querySelector('.dd-btn').setAttribute('aria-expanded', 'false');
  });
}
function makeDropdown(rootId, { placeholder, onSelect }) {
  const root = document.getElementById(rootId);
  const btn = root.querySelector('.dd-btn');
  const label = root.querySelector('.dd-label');
  const search = root.querySelector('.dd-search input');
  const list = root.querySelector('.dd-list');
  let options = [];
  let value = '';
  let enabled = true;

  function renderOpts() {
    const f = search.value.trim();
    const shown = options.filter(o => !f || o.label.includes(f));
    list.innerHTML = shown.map(o => `
      <button type="button" class="dd-opt${o.value === value ? ' sel' : ''}" data-v="${esc(o.value)}" role="option" aria-selected="${o.value === value}">
        <span>${esc(o.label)}</span>
        ${o.value === value ? '<svg class="dd-check" viewBox="0 0 16 16"><path d="M3 8.5 6.5 12 13 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}
      </button>`).join('') || '<div class="dd-empty">沒有符合的選項</div>';
  }
  function applyValue(v, fire) {
    value = v;
    const o = options.find(x => x.value === v);
    label.textContent = o ? o.label : placeholder;
    renderOpts();
    if (fire) onSelect(v);
  }
  function open() {
    if (!enabled) return;
    closeAllDropdowns();
    root.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    search.value = '';
    renderOpts();
  }
  function close() {
    root.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
  }
  btn.addEventListener('click', e => {
    e.stopPropagation();
    root.classList.contains('open') ? close() : open();
  });
  list.addEventListener('click', e => {
    const b = e.target.closest('.dd-opt');
    if (!b) return;
    applyValue(b.dataset.v, true);
    close();
    btn.focus();
  });
  search.addEventListener('input', renderOpts);
  search.addEventListener('click', e => e.stopPropagation());
  search.addEventListener('keydown', e => {
    if (e.key === 'Escape') { close(); btn.focus(); }
    e.stopPropagation();
  });
  return {
    setOptions(opts) { options = opts; renderOpts(); },
    setValue(v) { applyValue(v, false); },
    getValue: () => value,
    select: v => applyValue(v, true),
    enable() { enabled = true; root.classList.remove('disabled'); },
    disable() { enabled = false; root.classList.add('disabled'); close(); },
  };
}
document.addEventListener('click', e => {
  if (!e.target.closest('.dd')) closeAllDropdowns();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeAllDropdowns();
});

/* ---------- 桌面端自訂月曆彈窗(手機保持原生日期選擇器) ---------- */
const mqCalDesktop = matchMedia('(min-width:721px)');
let calPop = null, calInput = null, calY = 0, calM = 0;
const CAL_DOW = ['日', '一', '二', '三', '四', '五', '六'];
const p2 = n => String(n).padStart(2, '0');
const dsOf = (y, m, d) => `${y}-${p2(m + 1)}-${p2(d)}`;
const calBounds = () => S.dates.length ? [S.dates[0], S.dates[S.dates.length - 1]] : [null, null];
const calKeyOf = s => { const a = s.split('-').map(Number); return a[0] * 12 + a[1] - 1; };

function applyCalMode() {
  const desktop = mqCalDesktop.matches;
  for (const id of ['dStart', 'dEnd']) {
    const el = document.getElementById(id);
    if (!el) continue;
    if (desktop) { el.type = 'text'; el.readOnly = true; el.inputMode = 'none'; el.autocomplete = 'off'; }
    else { el.type = 'date'; el.readOnly = false; }
  }
  if (!desktop) closeCal();
}

function openCal(input) {
  if (!mqCalDesktop.matches) return;
  closeCal();
  calInput = input;
  const [mn, mx] = calBounds();
  let y, m;
  const v = input.value;
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) { const a = v.split('-').map(Number); y = a[0]; m = a[1] - 1; }
  else { const t = new Date(); y = t.getFullYear(); m = t.getMonth(); }
  const key = y * 12 + m;
  if (mn && key < calKeyOf(mn)) { const a = mn.split('-').map(Number); y = a[0]; m = a[1] - 1; }
  if (mx && key > calKeyOf(mx)) { const a = mx.split('-').map(Number); y = a[0]; m = a[1] - 1; }
  calY = y; calM = m;
  calPop = document.createElement('div');
  calPop.className = 'cal-pop';
  calPop.setAttribute('role', 'dialog');
  calPop.setAttribute('aria-label', '選擇日期');
  calPop.addEventListener('click', e => {
    const nav = e.target.closest('[data-nav]');
    if (nav && !nav.disabled) { shiftCal(Number(nav.dataset.nav)); return; }
    const b = e.target.closest('[data-d]');
    if (!b || b.disabled) return;
    const inp = calInput;
    inp.value = b.dataset.d;
    inp.dispatchEvent(new Event('change', { bubbles: true }));
    closeCal();
    inp.focus();
  });
  document.body.appendChild(calPop);
  renderCal();
  const r = input.getBoundingClientRect();
  const pw = 272, ph = calPop.offsetHeight || 330;
  const left = Math.max(8, Math.min(r.left, window.innerWidth - pw - 8));
  let top = r.bottom + 6;
  if (top + ph > window.innerHeight - 8) top = Math.max(8, r.top - ph - 6);
  calPop.style.left = left + 'px';
  calPop.style.top = top + 'px';
  requestAnimationFrame(() => requestAnimationFrame(() => calPop && calPop.classList.add('open')));
}

function renderCal() {
  if (!calPop) return;
  const [mn, mx] = calBounds();
  const cur = calY * 12 + calM;
  const prevDis = !!(mn && cur <= calKeyOf(mn));
  const nextDis = !!(mx && cur >= calKeyOf(mx));
  const t = new Date();
  const today = dsOf(t.getFullYear(), t.getMonth(), t.getDate());
  const sel = calInput ? calInput.value : '';
  const startDow = new Date(calY, calM, 1).getDay();
  let h = `<div class="cal-head">`
    + `<button type="button" class="cal-nbtn" data-nav="-1" aria-label="上個月"${prevDis ? ' disabled' : ''}>‹</button>`
    + `<div class="cal-title">${calY} 年 ${calM + 1} 月</div>`
    + `<button type="button" class="cal-nbtn" data-nav="1" aria-label="下個月"${nextDis ? ' disabled' : ''}>›</button>`
    + `</div><div class="cal-grid">`
    + CAL_DOW.map(d => `<div class="cal-dow">${d}</div>`).join('');
  for (let i = 0; i < 42; i++) {
    const dt = new Date(calY, calM, 1 - startDow + i);
    const ds = dsOf(dt.getFullYear(), dt.getMonth(), dt.getDate());
    const inM = dt.getMonth() === calM;
    const dis = (mn && ds < mn) || (mx && ds > mx);
    const c = ['cal-day'];
    if (!inM) c.push('dim');
    if (ds === today) c.push('today');
    if (ds === sel) c.push('sel');
    h += `<button type="button" class="${c.join(' ')}" data-d="${ds}"${dis ? ' disabled' : ''}>${dt.getDate()}</button>`;
  }
  calPop.innerHTML = h + '</div>';
}

function shiftCal(d) {
  calM += d;
  if (calM < 0) { calM = 11; calY--; }
  if (calM > 11) { calM = 0; calY++; }
  renderCal();
}

function closeCal() {
  if (calPop) { calPop.remove(); calPop = null; }
  calInput = null;
}

function bindCalInputs() {
  for (const id of ['dStart', 'dEnd']) {
    document.getElementById(id).addEventListener('click', e => {
      if (mqCalDesktop.matches) openCal(e.currentTarget);
    });
  }
  document.addEventListener('click', e => {
    if (!calPop) return;
    if (calPop.contains(e.target)) return;
    if (calInput && e.target === calInput) return;
    closeCal();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCal(); });
  mqCalDesktop.addEventListener('change', applyCalMode);
}

function updateSummary() {
  const r = $('#fsRange'), g = $('#fsRegion');
  if (!r || !g) return;
  const chip = document.querySelector('#rangeChips button.on');
  r.textContent = chip ? chip.textContent.trim() : '';
  let region = S.city || '全台灣';
  if (S.district) region += '・' + S.district;
  else if (S.city) region += '・全部區';
  g.textContent = region;
}

let ddCity = null, ddDist = null;
function bindUI() {
  applyCalMode();
  bindCalInputs();
  $('#themeToggle').addEventListener('click', () => {
    const next = isLight() ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('sw-theme', next); } catch (e) {}
    chartDefaults();
    renderCharts(currentDates());
  });
  $$('#rangeChips button').forEach(b => b.addEventListener('click', async () => {
    $$('#rangeChips button').forEach(x => x.classList.toggle('on', x === b));
    const r = b.dataset.range;
    $('#customRange').hidden = r !== 'custom';
    if (r === 'custom') {
      S.range = 'custom'; S.start = $('#dStart').value; S.end = $('#dEnd').value;
    } else {
      S.range = Number(r);
    }
    await render();
  }));
  const customGo = async () => {
    if (S.range !== 'custom') return;
    let a = $('#dStart').value, c = $('#dEnd').value;
    if (a && c && a > c) [a, c] = [c, a], $('#dStart').value = a, $('#dEnd').value = c;
    S.start = a || S.dates[0]; S.end = c || S.dates[S.dates.length - 1];
    await render();
  };
  $('#dStart').addEventListener('change', customGo);
  $('#dEnd').addEventListener('change', customGo);
  const setAllDays = open => {
    document.querySelectorAll('#feedList .dayblock').forEach(b => {
      if (open) fillDayBody(b);
      b.classList.toggle('open', open);
      b.querySelector('.dayhead').setAttribute('aria-expanded', String(open));
    });
    if (open) applyFeedFilter();
  };
  $('#expandAll').addEventListener('click', () => setAllDays(true));
  $('#collapseAll').addEventListener('click', () => setAllDays(false));
  document.querySelectorAll('.feed-filter input').forEach(i =>
    i.addEventListener('change', applyFeedFilter));
  ddCity = makeDropdown('ddCity', {
    placeholder: '全台灣',
    onSelect: async v => {
      S.city = v; S.district = '';
      if (v && S.cities[v]) {
        ddDist.setOptions([{ value: '', label: '全部區' },
          ...S.cities[v].map(d => ({ value: d, label: d }))]);
        ddDist.enable();
      } else {
        ddDist.setOptions([{ value: '', label: '全部區' }]);
        ddDist.disable();
      }
      ddDist.setValue('');
      await render();
    },
  });
  ddDist = makeDropdown('ddDist', {
    placeholder: '全部區',
    onSelect: async v => { S.district = v; await render(); },
  });
}

/* ---------- 訪客計數 (Cloudflare Worker) ---------- */
const COUNTER_URL = 'https://swap-counter.foodman.workers.dev/hit';
async function loadVisitorCount() {
  try {
    const r = await fetch(COUNTER_URL, { cache: 'no-store' });
    if (!r.ok) return;
    const j = await r.json();
    const t = $('#visitCount'), y = $('#visitCountY');
    if (t && j.today != null) t.textContent = Number(j.today).toLocaleString('en-US');
    if (y && j.yesterday != null) y.textContent = Number(j.yesterday).toLocaleString('en-US');
  } catch (e) { /* 計數器掛掉不影響主站 */ }
}

(async function init() {
  initTheme();
  chartDefaults();
  bindUI();
  loadVisitorCount(); // 不阻塞主流程，失敗靜默
  await loadManifest();
  setupStickyFilters();
  // 首屏分兩段：先用 manifest + daily JSON 畫每日卡片（不等 trends），
  // trends 並行抓、到齊後再補統計數字與趨勢圖。
  const dates = currentDates();
  const trendsP = loadTrends().catch(() => { S.trendsOk = false; });
  // 每日卡片與統計/圖表互不等待：任一邊失敗或卡住都不拖垮另一邊
  const feedP = dates.length
    ? (updateSummary(), renderFeed(dates).catch(() => {}))
    : Promise.resolve();
  await trendsP;
  if (S.trendsOk && dates.length) { renderStats(dates); renderCharts(dates); }
  await feedP;
})();

/* ── 右下角上下指標 ─────────────────────── */
(function setupScrollNav() {
  const nav = document.getElementById('scrollNav');
  if (!nav) return;
  const btnTop = document.getElementById('navTop');
  const btnBottom = document.getElementById('navBottom');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ticking = false;
  function update() {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const y = scrollY;
    nav.classList.toggle('show', y > 240);
    btnTop.classList.toggle('off', y <= 4);
    btnBottom.classList.toggle('off', y >= max - 4);
  }
  addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  addEventListener('resize', update);
  update();
  btnTop.addEventListener('click', () =>
    scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
  btnBottom.addEventListener('click', () =>
    scrollTo({ top: document.documentElement.scrollHeight, behavior: reduceMotion ? 'auto' : 'smooth' }));
})();
