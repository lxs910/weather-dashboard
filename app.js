// Live Weather Dashboard — finished for Build with Codex
// Data: Open-Meteo Forecast API + Geocoding API (free, no API key)
// Forecast: https://api.open-meteo.com/v1/forecast
// Geocoding: https://geocoding-api.open-meteo.com/v1/search
// Verified live 2026-12-09: current / hourly / daily fields below all return data.

const citySelect = document.getElementById('citySelect');
const refreshBtn = document.getElementById('refreshBtn');
const updatedAt = document.getElementById('updatedAt');
const statusEl = document.getElementById('status');
const cityTitle = document.getElementById('cityTitle');
const chart = document.getElementById('chart');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const searchResults = document.getElementById('searchResults');
const searchStatus = document.getElementById('searchStatus');
const themeToggle = document.getElementById('themeToggle');
const forecastList = document.getElementById('forecastList');

// --- State (last city is remembered on this device) ---
let currentCity = { name: '上海', lat: 31.23, lon: 121.47 };
try {
  const saved = JSON.parse(localStorage.getItem('weather-dashboard-city') || 'null');
  if (saved && saved.name && Number.isFinite(saved.lat) && Number.isFinite(saved.lon)) {
    currentCity = saved;
  }
} catch (e) { /* corrupted saved city: fall back to Shanghai */ }
let lastChart = null; // { times, values } for redrawing on resize / theme change

// --- Dark mode (persisted) ---
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  themeToggle.textContent = theme === 'dark' ? '浅色模式' : '深色模式';
  try { localStorage.setItem('weather-dashboard-theme', theme); } catch (e) { /* private mode */ }
  if (lastChart) drawChart(lastChart.times, lastChart.values);
}
try {
  const savedTheme = localStorage.getItem('weather-dashboard-theme');
  applyTheme(savedTheme === 'dark' ? 'dark' : 'light');
} catch (e) { applyTheme('light'); }
themeToggle.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  applyTheme(next);
});

// --- WMO weather codes -> Chinese labels ---
function weatherCodeLabel(code) {
  const map = {
    0: '晴', 1: '多云', 2: '多云', 3: '阴',
    45: '雾', 48: '雾凇',
    51: '毛毛雨', 53: '毛毛雨', 55: '毛毛雨',
    56: '冻毛毛雨', 57: '冻毛毛雨',
    61: '小雨', 63: '中雨', 65: '大雨',
    66: '冻雨', 67: '冻雨',
    71: '小雪', 73: '中雪', 75: '大雪', 77: '雪粒',
    80: '阵雨', 81: '阵雨', 82: '暴雨',
    85: '阵雪', 86: '阵雪',
    95: '雷阵雨', 96: '雷阵雨伴冰雹', 99: '雷阵雨伴冰雹',
  };
  return map[code] || '未知天气';
}

function weekdayLabel(dateStr, index) {
  if (index === 0) return '今天';
  if (index === 1) return '明天';
  const d = new Date(dateStr + 'T12:00:00');
  return ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()];
}

// --- Load weather ---
async function loadWeather() {
  const { name, lat, lon } = currentCity;
  cityTitle.textContent = name;
  statusEl.textContent = `正在加载 ${name} 的天气…`;
  try {
    const url = 'https://api.open-meteo.com/v1/forecast'
      + `?latitude=${lat}&longitude=${lon}`
      + '&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code'
      + '&hourly=temperature_2m'
      + '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code'
      + '&timezone=auto&forecast_days=7';
    const res = await fetch(url);
    if (!res.ok) throw new Error('API 请求失败: ' + res.status);
    const data = await res.json();
    render(data, name);
  } catch (err) {
    console.error(err);
    statusEl.textContent = '加载失败，请检查网络后点刷新重试。';
    forecastList.innerHTML = '<p class="muted">预报加载失败，请检查网络后点刷新重试。</p>';
  }
}

function render(data, cityName) {
  const c = data.current;
  document.getElementById('temp').textContent = c.temperature_2m + '°C';
  document.getElementById('condition').textContent = weatherCodeLabel(c.weather_code);
  document.getElementById('feels').textContent = c.apparent_temperature + '°C';
  document.getElementById('humidity').textContent = c.relative_humidity_2m + '%';
  document.getElementById('wind').textContent = c.wind_speed_10m + ' km/h';
  updatedAt.textContent = `更新于 ${String(c.time).replace('T', ' ')} · ${cityName}`;
  statusEl.textContent = `${cityName} · 每 10 分钟自动刷新一次`;

  // 24h chart: start at the hour containing the current time.
  const times = data.hourly.time;
  const values = data.hourly.temperature_2m;
  let start = times.findIndex((t) => t >= String(c.time).slice(0, 13));
  if (start < 0) start = 0;
  lastChart = { times: times.slice(start, start + 24), values: values.slice(start, start + 24) };
  drawChart(lastChart.times, lastChart.values);
  renderForecast(data.daily);
}

function renderForecast(daily) {
  forecastList.innerHTML = '';
  daily.time.forEach((dateStr, i) => {
    const row = document.createElement('div');
    row.className = 'forecast-row';
    const prob = daily.precipitation_probability_max[i];
    row.innerHTML =
      '<span class="forecast-day"></span>' +
      '<span class="forecast-date"></span>' +
      '<span class="forecast-cond"></span>' +
      '<span class="forecast-temp"></span>' +
      '<span class="forecast-rain"></span>';
    row.querySelector('.forecast-day').textContent = weekdayLabel(dateStr, i);
    row.querySelector('.forecast-date').textContent = dateStr.slice(5).replace('-', '/');
    row.querySelector('.forecast-cond').textContent = weatherCodeLabel(daily.weather_code[i]);
    row.querySelector('.forecast-temp').textContent =
      `${daily.temperature_2m_min[i]}° / ${daily.temperature_2m_max[i]}°C`;
    row.querySelector('.forecast-rain').textContent =
      prob === null || prob === undefined ? '降水 --' : `降水 ${prob}%`;
    forecastList.appendChild(row);
  });
}

// --- Chart: responsive canvas, labelled min/max and hour ticks ---
function drawChart(times, values) {
  if (!times || !values || values.length === 0) return;
  const dpr = window.devicePixelRatio || 1;
  const cssW = chart.clientWidth || 800;
  const cssH = 220;
  chart.width = Math.round(cssW * dpr);
  chart.height = Math.round(cssH * dpr);
  chart.style.height = cssH + 'px';
  const ctx = chart.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const W = cssW, H = cssH;
  ctx.clearRect(0, 0, W, H);
  const min = Math.min(...values), max = Math.max(...values);
  document.getElementById('chartMin').textContent = `最低 ${min}°C`;
  document.getElementById('chartMax').textContent = `最高 ${max}°C`;

  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  const axis = dark ? '#4b5563' : '#d1d5db';
  const text = dark ? '#9ca3af' : '#6b7280';
  const line = '#2563eb';
  const padL = 44, padR = 14, padT = 16, padB = 26;
  const x = (i) => padL + (i / (values.length - 1)) * (W - padL - padR);
  const y = (v) => H - padB - ((v - min) / (max - min || 1)) * (H - padT - padB);

  // gridlines + y labels
  ctx.strokeStyle = axis; ctx.fillStyle = text; ctx.font = '12px sans-serif'; ctx.lineWidth = 1;
  [min, (min + max) / 2, max].forEach((v) => {
    ctx.beginPath(); ctx.moveTo(padL, y(v)); ctx.lineTo(W - padR, y(v)); ctx.stroke();
    ctx.fillText(Math.round(v) + '°', 6, y(v) + 4);
  });
  // line + dots
  ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.beginPath();
  values.forEach((v, i) => { i === 0 ? ctx.moveTo(x(i), y(v)) : ctx.lineTo(x(i), y(v)); });
  ctx.stroke();
  ctx.fillStyle = line;
  values.forEach((v, i) => { ctx.beginPath(); ctx.arc(x(i), y(v), 3, 0, Math.PI * 2); ctx.fill(); });
  // x labels every 6 hours (e.g. 16:00, 22:00, 04:00)
  ctx.fillStyle = text; ctx.textAlign = 'center';
  times.forEach((t, i) => {
    if (i % 6 === 0) ctx.fillText(String(t).slice(11, 16), x(i), H - 8);
  });
  ctx.textAlign = 'left';
}

// Redraw on resize so the chart stays crisp on phones/tablets.
let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { if (lastChart) drawChart(lastChart.times, lastChart.values); }, 150);
});

// --- City search (Open-Meteo Geocoding API) ---
async function searchCity() {
  const q = searchInput.value.trim();
  if (!q) { searchStatus.textContent = '请先输入城市名。'; return; }
  searchStatus.textContent = `正在搜索“${q}”…`;
  searchResults.innerHTML = '';
  try {
    const url = 'https://geocoding-api.open-meteo.com/v1/search'
      + `?name=${encodeURIComponent(q)}&count=5&language=zh&format=json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('搜索失败: ' + res.status);
    const data = await res.json();
    const results = data.results || [];
    if (results.length === 0) {
      searchStatus.textContent = `没有找到“${q}”，换个名字试试（支持中文和英文）。`;
      return;
    }
    searchStatus.textContent = `找到 ${results.length} 个结果，点一个切换城市：`;
    results.forEach((r) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'search-result';
      const place = [r.admin1, r.country].filter(Boolean).join(' · ');
      btn.textContent = place ? `${r.name}（${place}）` : r.name;
      btn.addEventListener('click', () => {
        currentCity = { name: r.name, lat: r.latitude, lon: r.longitude };
        try { localStorage.setItem('weather-dashboard-city', JSON.stringify(currentCity)); } catch (e) { /* private mode */ }
        syncSelectToCurrentCity();
        searchResults.innerHTML = '';
        searchStatus.textContent = `已切换到 ${r.name}。`;
        loadWeather();
      });
      li.appendChild(btn);
      searchResults.appendChild(li);
    });
  } catch (err) {
    console.error(err);
    searchStatus.textContent = '搜索失败，请检查网络后重试。';
  }
}

// If the current city is one of the 5 quick-select cities, keep the select in sync;
// otherwise add it as a temporary option so the select never lies about the city.
function syncSelectToCurrentCity() {
  const key = `${currentCity.lat},${currentCity.lon}`;
  let found = false;
  for (const opt of citySelect.options) {
    if (opt.value === key) { citySelect.value = key; found = true; break; }
  }
  if (!found) {
    let opt = citySelect.querySelector('option[data-custom="1"]');
    if (!opt) {
      opt = document.createElement('option');
      opt.setAttribute('data-custom', '1');
      citySelect.appendChild(opt);
    }
    opt.value = key;
    opt.textContent = currentCity.name;
    citySelect.value = key;
  }
}

searchBtn.addEventListener('click', searchCity);
searchInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') searchCity(); });

// --- Quick-select + refresh (kept from the starter) ---
citySelect.addEventListener('change', () => {
  const [lat, lon] = citySelect.value.split(',').map(Number);
  currentCity = { name: citySelect.options[citySelect.selectedIndex].text, lat, lon };
  try { localStorage.setItem('weather-dashboard-city', JSON.stringify(currentCity)); } catch (e) { /* private mode */ }
  loadWeather();
});
refreshBtn.addEventListener('click', loadWeather);

syncSelectToCurrentCity();
loadWeather();
setInterval(loadWeather, 10 * 60 * 1000);
