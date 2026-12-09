// Live Weather Dashboard — starter code for Build with Codex
// Data: Open-Meteo (free, no API key)
// https://api.open-meteo.com/v1/forecast?latitude=31.23&longitude=121.47&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&hourly=temperature_2m&timezone=Asia%2FShanghai

const citySelect = document.getElementById('citySelect');
const refreshBtn = document.getElementById('refreshBtn');
const updatedAt = document.getElementById('updatedAt');
const statusEl = document.getElementById('status');

async function loadWeather() {
  const [lat, lon] = citySelect.value.split(',');
  const city = citySelect.options[citySelect.selectedIndex].text;
  statusEl.textContent = `正在加载 ${city} 的天气…`;
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&hourly=temperature_2m&timezone=Asia%2FShanghai&forecast_days=2`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('API 请求失败: ' + res.status);
    const data = await res.json();
    render(data, city);
  } catch (err) {
    console.error(err);
    statusEl.textContent = '加载失败，请检查网络后点刷新重试。';
  }
}

function render(data, city) {
  const c = data.current;
  document.getElementById('temp').textContent = c.temperature_2m + '°C';
  document.getElementById('feels').textContent = c.apparent_temperature + '°C';
  document.getElementById('humidity').textContent = c.relative_humidity_2m + '%';
  document.getElementById('wind').textContent = c.wind_speed_10m + ' km/h';
  updatedAt.textContent = `更新于 ${c.time.replace('T', ' ')} · ${city}`;
  statusEl.textContent = `${city} · 天气代码 ${c.weather_code} · 每 10 分钟可刷新一次`;
  drawChart(data.hourly.temperature_2m.slice(0, 24));
}

function drawChart(values) {
  const canvas = document.getElementById('chart');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const min = Math.min(...values), max = Math.max(...values);
  const pad = 30;
  // axes
  ctx.strokeStyle = '#ddd';
  ctx.beginPath(); ctx.moveTo(pad, pad); ctx.lineTo(pad, H - pad); ctx.lineTo(W - pad, H - pad); ctx.stroke();
  // line + dots
  ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2; ctx.beginPath();
  values.forEach((v, i) => {
    const x = pad + (i / (values.length - 1)) * (W - pad * 2);
    const y = H - pad - ((v - min) / (max - min || 1)) * (H - pad * 2);
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.fillStyle = '#2563eb';
  values.forEach((v, i) => {
    const x = pad + (i / (values.length - 1)) * (W - pad * 2);
    const y = H - pad - ((v - min) / (max - min || 1)) * (H - pad * 2);
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
  });
  ctx.fillStyle = '#666'; ctx.font = '12px sans-serif';
  ctx.fillText(max + '°C', 4, pad + 4);
  ctx.fillText(min + '°C', 4, H - pad);
}

citySelect.addEventListener('change', loadWeather);
refreshBtn.addEventListener('click', loadWeather);
loadWeather();
setInterval(loadWeather, 10 * 60 * 1000);
