/* ═══════════════════════════════════════════════════════════
   MICRO-CLIMATE NEGOTIATOR — Application Logic & Simulations
══════════════════════════════════════════════════════════════ */

// ── State ────────────────────────────────────────────────
const state = {
  temp: 28.4,
  humidity: 61,
  light: 320,
  comfort: 82,
  energy: 1.42,
  tempHistory: [],
  humHistory: [],
  lightHistory: [],
  comfortHistory: [],
  timeLabels: [],
};

// ── Sparkline data buffers ─────────────────────────────
const SPARK_POINTS = 20;
for (let i = 0; i < SPARK_POINTS; i++) {
  state.tempHistory.push(28.4 + (Math.random() - 0.5) * 2);
  state.humHistory.push(61 + (Math.random() - 0.5) * 6);
  state.lightHistory.push(320 + (Math.random() - 0.5) * 50);
  state.comfortHistory.push(82 + (Math.random() - 0.5) * 4);
}

// ── Generate time labels ───────────────────────────────
function generateTimeLabels(count, rangeType) {
  const labels = [];
  const now = new Date();
  if (rangeType === '24h') {
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(now - i * (24 * 60 * 60 * 1000 / count));
      labels.push(d.getHours() + ':00');
    }
  } else if (rangeType === '7d') {
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(now - i * 24 * 60 * 60 * 1000);
      labels.push(['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()]);
    }
  } else {
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(now - i * 24 * 60 * 60 * 1000);
      labels.push(`${d.getDate()}/${d.getMonth()+1}`);
    }
  }
  return labels;
}

// ── Smooth value nudge ─────────────────────────────────
function nudge(val, base, range) {
  const target = base + (Math.random() - 0.5) * range;
  return +(val * 0.75 + target * 0.25).toFixed(1);
}

// ── Update live metrics ────────────────────────────────
function updateMetrics() {
  state.temp = nudge(state.temp, 28.4, 2);
  state.humidity = nudge(state.humidity, 61, 6);
  state.light = nudge(state.light, 320, 50);
  state.comfort = Math.min(100, Math.max(60, nudge(state.comfort, 82, 4)));
  state.energy = +(state.energy + (Math.random() - 0.3) * 0.01).toFixed(2);

  // Update DOM
  animateValue('temp-value', state.temp.toFixed(1));
  animateValue('hum-value', Math.round(state.humidity));
  animateValue('light-value', Math.round(state.light));
  animateValue('donut-num', Math.round(state.comfort));
  animateValue('gauge-number', Math.round(state.comfort));
  document.getElementById('energy-value').textContent = state.energy + ' kWh';

  // Comfort status
  const cs = Math.round(state.comfort);
  const csLabel = cs >= 85 ? 'Excellent' : cs >= 75 ? 'Optimal' : cs >= 65 ? 'Fair' : 'Low';
  const csColor = cs >= 85 ? '#30D158' : cs >= 75 ? '#30D158' : cs >= 65 ? '#FF9F0A' : '#FF3B30';
  setTextSafe('comfort-status-label', csLabel);
  setTextSafe('gauge-label', csLabel);
  ['comfort-status-label', 'gauge-label'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.color = csColor;
  });

  // Gauge arcs
  updateComfortArc('comfort-arc', state.comfort);
  updateComfortArc('comfort-donut-arc', state.comfort);

  // Push to sparkline history
  state.tempHistory.push(state.temp);
  state.humHistory.push(state.humidity);
  state.lightHistory.push(state.light);
  state.comfortHistory.push(state.comfort);
  if (state.tempHistory.length > SPARK_POINTS) state.tempHistory.shift();
  if (state.humHistory.length > SPARK_POINTS) state.humHistory.shift();
  if (state.lightHistory.length > SPARK_POINTS) state.lightHistory.shift();
  if (state.comfortHistory.length > SPARK_POINTS) state.comfortHistory.shift();

  // Redraw sparklines
  drawSparkline('sparkline-temp', state.tempHistory, '#FF3B30');
  drawSparkline('sparkline-hum', state.humHistory, '#0A84FF');
  drawSparkline('sparkline-light', state.lightHistory, '#FF9F0A');

  // Update deltas
  const tempDeltaVal = (state.temp - 28.4).toFixed(1);
  const humDeltaVal = (state.humidity - 61).toFixed(0);
  const lightDeltaVal = Math.round(((state.light - 320) / 320) * 100);
  setTextSafe('temp-delta', (tempDeltaVal > 0 ? '↑ ' : '↓ ') + Math.abs(tempDeltaVal) + '°C from yesterday');
  setTextSafe('hum-delta', (humDeltaVal > 0 ? '↑ ' : '↓ ') + Math.abs(humDeltaVal) + '% from yesterday');
  setTextSafe('light-delta', (lightDeltaVal > 0 ? '↑ ' : '↓ ') + Math.abs(lightDeltaVal) + '% from yesterday');

  // Update trend chart
  updateTrendChart();

  // Rotate AI insight text
  updateInsightText();
}

function updateComfortArc(id, score) {
  const el = document.getElementById(id);
  if (!el) return;
  const fullDash = id === 'comfort-arc' ? 314.16 : 263.9;
  const offset = fullDash * (1 - score / 100);
  el.style.strokeDashoffset = offset;
  const color = score >= 85 ? '#30D158' : score >= 75 ? '#30D158' : score >= 65 ? '#FF9F0A' : '#FF3B30';
  el.style.stroke = color;
}

function setTextSafe(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function animateValue(id, newVal) {
  const el = document.getElementById(id);
  if (!el) return;
  const oldVal = el.textContent;
  if (oldVal !== String(newVal)) {
    el.style.transition = 'all 0.5s cubic-bezier(0.25, 0, 0, 1)';
    el.textContent = newVal;
  }
}

// ── Sparklines ────────────────────────────────────────
function drawSparkline(id, data, color) {
  const canvas = document.getElementById(id);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.offsetWidth || 160;
  const h = canvas.offsetHeight || 40;
  canvas.width = w;
  canvas.height = h;
  ctx.clearRect(0, 0, w, h);

  if (data.length < 2) return;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => ({
    x: (i / (data.length - 1)) * w,
    y: h - ((v - min) / range) * (h - 8) - 4
  }));

  // Gradient fill
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, color + '30');
  grad.addColorStop(1, color + '00');
  ctx.beginPath();
  ctx.moveTo(pts[0].x, h);
  pts.forEach(p => ctx.lineTo(p.x, p.y));
  ctx.lineTo(pts[pts.length - 1].x, h);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Line
  ctx.beginPath();
  pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

// ── Trend Chart ───────────────────────────────────────
let trendChart = null;
let currentRange = '24h';

function buildTrendData(range) {
  let count, interval;
  if (range === '24h') { count = 13; interval = 2; }
  else if (range === '7d') { count = 7; interval = 24; }
  else { count = 30; interval = 1; }

  const labels = [];
  const temps = [], hums = [], comforts = [];
  const now = new Date();

  for (let i = count - 1; i >= 0; i--) {
    if (range === '24h') {
      const d = new Date(now - i * interval * 3600000);
      labels.push(d.getHours() + ':00');
    } else if (range === '7d') {
      const d = new Date(now - i * 24 * 3600000);
      labels.push(['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()]);
    } else {
      const d = new Date(now - i * 24 * 3600000);
      labels.push(`${d.getDate()}/${d.getMonth()+1}`);
    }
    temps.push(+(28 + Math.sin(i * 0.6) * 2 + (Math.random() - 0.5) * 1.5).toFixed(1));
    hums.push(+(60 + Math.cos(i * 0.5) * 5 + (Math.random() - 0.5) * 3).toFixed(0));
    comforts.push(+(82 + Math.sin(i * 0.8) * 5 + (Math.random() - 0.5) * 2).toFixed(0));
  }
  return { labels, temps, hums, comforts };
}

function initTrendChart() {
  const canvas = document.getElementById('trend-chart');
  if (!canvas) return;
  const { labels, temps, hums, comforts } = buildTrendData('24h');

  if (trendChart) { trendChart.destroy(); trendChart = null; }

  const ctx = canvas.getContext('2d');
  trendChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Temperature (°C)',
          data: temps,
          borderColor: '#FF3B30',
          backgroundColor: 'rgba(255,59,48,0.05)',
          borderWidth: 1.5,
          pointRadius: 0,
          tension: 0.4,
          fill: false,
        },
        {
          label: 'Humidity (%)',
          data: hums,
          borderColor: '#0A84FF',
          backgroundColor: 'rgba(10,132,255,0.05)',
          borderWidth: 1.5,
          pointRadius: 0,
          tension: 0.4,
          fill: false,
        },
        {
          label: 'Comfort Score',
          data: comforts,
          borderColor: '#30D158',
          backgroundColor: 'rgba(48,209,88,0.05)',
          borderWidth: 1.5,
          pointRadius: 0,
          tension: 0.4,
          fill: false,
        },
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(255,255,255,0.95)',
          titleColor: '#1C1C1E',
          bodyColor: '#6E6E73',
          borderColor: 'rgba(0,0,0,0.08)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 12,
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          titleFont: { family: 'Inter', weight: '600', size: 13 },
          bodyFont: { family: 'Inter', size: 12 },
        }
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: { font: { family: 'Inter', size: 11 }, color: '#6E6E73', maxTicksLimit: 8 }
        },
        y: {
          grid: { color: 'rgba(0,0,0,0.04)', drawBorder: false },
          border: { display: false },
          ticks: { font: { family: 'Inter', size: 11 }, color: '#6E6E73' }
        }
      },
      animation: { duration: 600, easing: 'easeInOutQuart' }
    }
  });
}

function updateTrendChart() {
  if (!trendChart) return;
  // Append latest temp value to chart
  const lastTemp = state.temp;
  const lastHum = state.humidity;
  const lastComfort = state.comfort;
  const ds = trendChart.data.datasets;
  if (ds[0].data.length > 0) {
    ds[0].data[ds[0].data.length - 1] = lastTemp;
    ds[1].data[ds[1].data.length - 1] = lastHum;
    ds[2].data[ds[2].data.length - 1] = lastComfort;
    trendChart.update('none');
  }
}

function setRange(range, btn) {
  currentRange = range;
  document.querySelectorAll('.trend-range-selector .range-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const { labels, temps, hums, comforts } = buildTrendData(range);
  trendChart.data.labels = labels;
  trendChart.data.datasets[0].data = temps;
  trendChart.data.datasets[1].data = hums;
  trendChart.data.datasets[2].data = comforts;
  trendChart.update();
}

// ── Analytics Charts ──────────────────────────────────
let analyticsChart1 = null;
let analyticsChart2 = null;

function initAnalyticsCharts() {
  const c1 = document.getElementById('analytics-chart-1');
  const c2 = document.getElementById('analytics-chart-2');
  if (!c1 || !c2) return;

  const { labels, temps, hums, comforts } = buildTrendData('24h');

  if (analyticsChart1) analyticsChart1.destroy();
  analyticsChart1 = new Chart(c1.getContext('2d'), {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label: 'Temperature', data: temps, borderColor: '#FF3B30', borderWidth: 1.5, pointRadius: 3, pointBackgroundColor: '#FF3B30', tension: 0.4, fill: false },
        { label: 'Humidity', data: hums, borderColor: '#0A84FF', borderWidth: 1.5, pointRadius: 3, pointBackgroundColor: '#0A84FF', tension: 0.4, fill: false },
      ]
    },
    options: getChartOptions()
  });

  if (analyticsChart2) analyticsChart2.destroy();
  analyticsChart2 = new Chart(c2.getContext('2d'), {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Comfort Score',
          data: comforts,
          borderColor: '#30D158',
          backgroundColor: 'rgba(48,209,88,0.08)',
          borderWidth: 2,
          pointRadius: 3,
          pointBackgroundColor: '#30D158',
          tension: 0.4,
          fill: true,
        }
      ]
    },
    options: getChartOptions()
  });
}

function getChartOptions() {
  return {
    responsive: true,
    maintainAspectRatio: true,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(255,255,255,0.95)',
        titleColor: '#1C1C1E',
        bodyColor: '#6E6E73',
        borderColor: 'rgba(0,0,0,0.08)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 12,
        titleFont: { family: 'Inter', weight: '600', size: 13 },
        bodyFont: { family: 'Inter', size: 12 },
      }
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { font: { family: 'Inter', size: 11 }, color: '#6E6E73', maxTicksLimit: 8 }
      },
      y: {
        grid: { color: 'rgba(0,0,0,0.04)' },
        border: { display: false },
        ticks: { font: { family: 'Inter', size: 11 }, color: '#6E6E73' }
      }
    },
    animation: { duration: 700, easing: 'easeInOutQuart' }
  };
}

function setAnalyticsRange(range, btn) {
  document.querySelectorAll('.range-group .range-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const { labels, temps, hums, comforts } = buildTrendData(range);
  if (analyticsChart1) {
    analyticsChart1.data.labels = labels;
    analyticsChart1.data.datasets[0].data = temps;
    analyticsChart1.data.datasets[1].data = hums;
    analyticsChart1.update();
  }
  if (analyticsChart2) {
    analyticsChart2.data.labels = labels;
    analyticsChart2.data.datasets[0].data = comforts;
    analyticsChart2.update();
  }
}

// ── Live Clock ────────────────────────────────────────
function updateClock() {
  const el = document.getElementById('live-time');
  if (!el) return;
  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  el.innerHTML = `<span style="font-size:13px;color:#6E6E73;display:block;text-align:right;">${dateStr}</span>${timeStr}`;
}

// ── AI Insights rotation ──────────────────────────────
const insights = [
  {
    text: "Humidity has increased slightly over the last 20 minutes, but temperature remains stable. No active cooling is required. Opening window ventilation in the evening could improve comfort naturally.",
    confidence: 89
  },
  {
    text: "Temperature is trending upward due to afternoon solar gain. The ceiling fan is proactively running to compensate. Comfort score is projected to remain above 80 for the next 2 hours.",
    confidence: 94
  },
  {
    text: "Light levels are optimal for task-based activity. Circadian alignment suggests this is a productive window. No environmental adjustments needed at this time.",
    confidence: 91
  },
  {
    text: "Based on your patterns, you typically lower the thermostat around this time. AI has pre-emptively adjusted ventilation to prevent the temperature from rising further.",
    confidence: 87
  },
  {
    text: "Relative humidity is within the ideal 50–65% range. No dehumidification needed. Energy consumption is 23% below the daily average — excellent efficiency today.",
    confidence: 96
  }
];
let insightIdx = 0;

function updateInsightText() {
  // Only change insight occasionally (every ~30 updates)
  if (Math.random() > 0.97) {
    insightIdx = (insightIdx + 1) % insights.length;
    const insight = insights[insightIdx];
    const bodyEl = document.getElementById('insight-body');
    const confEl = document.getElementById('conf-pct');
    const barEl = document.getElementById('conf-bar');
    if (bodyEl) {
      bodyEl.style.opacity = '0';
      setTimeout(() => {
        bodyEl.textContent = insight.text;
        bodyEl.style.transition = 'opacity 0.4s ease';
        bodyEl.style.opacity = '1';
      }, 250);
    }
    if (confEl) confEl.textContent = insight.confidence + '%';
    if (barEl) barEl.style.width = insight.confidence + '%';
  }
}

// ── Decision Logs ─────────────────────────────────────
const logEntries = [
  { time: '2:45 PM', title: 'Fan Turned On', type: 'action', conf: 94, body: 'Temperature rose above 28°C threshold. Ceiling fan activated at speed 2/5 to maintain comfort without excessive energy use.' },
  { time: '1:15 PM', title: 'Cooling Deferred', type: 'deferred', conf: 87, body: 'Humidity slightly elevated but within acceptable range. AI decided to monitor for 15 minutes before triggering AC to save energy.' },
  { time: '11:00 AM', title: 'Ventilation Increased', type: 'action', conf: 91, body: 'Air quality indicator showed CO₂ accumulation. Window vent opened 40% to introduce fresh air naturally.' },
  { time: '9:10 AM', title: 'System Idle', type: 'info', conf: 98, body: 'All environmental parameters within comfort range. No action required. Entering low-energy monitoring mode.' },
  { time: '8:30 AM', title: 'Morning Calibration', type: 'info', conf: 100, body: 'Daily comfort profile calibrated based on yesterday\'s feedback. Thresholds adjusted by ±0.3°C for personalized comfort.' },
  { time: '7:15 AM', title: 'Occupancy Detected', type: 'action', conf: 95, body: 'Motion sensors detected room occupancy. System transitioned from sleep mode to active monitoring.' },
  { time: '6:00 AM', title: 'Pre-cool Initiated', type: 'action', conf: 88, body: 'Predictive model indicated outdoor temp will peak at 35°C by noon. Pre-cooling cycle initiated to maintain comfort throughout the day.' },
];

function renderLogs(filter = 'all') {
  const container = document.getElementById('log-timeline');
  if (!container) return;
  container.innerHTML = '';
  logEntries.forEach(entry => {
    const shouldShow = filter === 'all' || entry.type === filter;
    const el = document.createElement('div');
    el.className = `log-entry ${entry.type}${!shouldShow ? ' hidden' : ''}`;
    el.innerHTML = `
      <div class="log-card">
        <div class="log-header">
          <span class="log-time">${entry.time}</span>
          <span class="log-title">${entry.title}</span>
          <span class="log-conf-badge">Confidence: ${entry.conf}%</span>
        </div>
        <div class="log-body">${entry.body}</div>
      </div>
    `;
    container.appendChild(el);
    // Stagger entrance
    setTimeout(() => {
      el.style.animation = 'fadeSlideIn 0.3s ease forwards';
    }, 50 * logEntries.indexOf(entry));
  });
}

function filterLogs(filter, btn) {
  document.querySelectorAll('.log-filter-group .range-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.log-entry').forEach(el => {
    if (filter === 'all') {
      el.classList.remove('hidden');
    } else {
      el.classList.toggle('hidden', !el.classList.contains(filter));
    }
  });
}

// ── Page Navigation ───────────────────────────────────
function openDashboard() {
  const landing = document.getElementById('landing-page');
  const app = document.getElementById('dashboard-app');
  landing.style.transition = 'opacity 0.4s ease';
  landing.style.opacity = '0';
  setTimeout(() => {
    landing.classList.add('hidden');
    app.classList.remove('hidden');
    app.style.opacity = '0';
    requestAnimationFrame(() => {
      app.style.transition = 'opacity 0.4s ease';
      app.style.opacity = '1';
    });
    // Init charts after reveal
    setTimeout(() => {
      initTrendChart();
      initSparklines();
      renderLogs();
    }, 100);
  }, 400);
}

function backToLanding() {
  const landing = document.getElementById('landing-page');
  const app = document.getElementById('dashboard-app');
  app.style.transition = 'opacity 0.3s ease';
  app.style.opacity = '0';
  setTimeout(() => {
    app.classList.add('hidden');
    landing.classList.remove('hidden');
    landing.style.opacity = '0';
    requestAnimationFrame(() => {
      landing.style.transition = 'opacity 0.4s ease';
      landing.style.opacity = '1';
    });
  }, 300);
}

function initSparklines() {
  drawSparkline('sparkline-temp', state.tempHistory, '#FF3B30');
  drawSparkline('sparkline-hum', state.humHistory, '#0A84FF');
  drawSparkline('sparkline-light', state.lightHistory, '#FF9F0A');
  updateComfortArc('comfort-arc', state.comfort);
  updateComfortArc('comfort-donut-arc', state.comfort);
}

// ── Tab Switching ──────────────────────────────────────
function switchTab(tabId, clickedBtn) {
  // Update panels
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  const panel = document.getElementById('tab-' + tabId);
  if (panel) panel.classList.add('active');

  // Update sidebar
  document.querySelectorAll('.sidebar-item').forEach(b => b.classList.remove('active'));
  if (clickedBtn) clickedBtn.classList.add('active');

  // Lazy init charts
  if (tabId === 'analytics') {
    setTimeout(initAnalyticsCharts, 100);
  }
  if (tabId === 'logs') {
    renderLogs();
  }
}

// ── Device Toggle ──────────────────────────────────────
function toggleDevice(el) {
  el.classList.toggle('active');
  const isActive = el.classList.contains('active');
  // Haptic feedback (visual flash)
  el.style.transform = 'scale(1.15)';
  setTimeout(() => { el.style.transform = ''; }, 150);
  showToast(isActive ? '✓ Device activated' : '○ Device deactivated');
}

// ── Quick Actions ──────────────────────────────────────
function quickAction(action, btn) {
  btn.style.transform = 'scale(0.97)';
  setTimeout(() => { btn.style.transform = ''; }, 150);

  if (action === 'ventilation') {
    showToast('💨 Ventilation boosted for 15 minutes');
    // Animate device toggle
    const devVent = document.querySelector('#dev-vent .device-toggle');
    if (devVent && !devVent.classList.contains('active')) {
      devVent.classList.add('active');
    }
    // Update decision
    setTextSafe('current-decision', 'Ventilation boost active for 15 min.');
    setTextSafe('decision-reason', 'Manual override: increasing airflow.');
  } else if (action === 'cooling') {
    showToast('❄️ Cooling activated manually');
    const devFan = document.querySelector('#dev-fan .device-toggle');
    if (devFan) devFan.classList.add('active');
    setTextSafe('current-decision', 'Active cooling engaged.');
    setTextSafe('decision-reason', 'Manual override: cooling initiated.');
  }
}

function updateFanSpeed(val) {
  // Update slider gradient
  const slider = document.getElementById('fan-speed-slider');
  if (slider) {
    const pct = ((val - 1) / 4) * 100;
    slider.style.background = `linear-gradient(to right, var(--blue) 0%, var(--blue) ${pct}%, var(--border) ${pct}%)`;
  }
  showToast(`🌀 Fan speed set to ${val}/5`);
}

// ── Toast Notification ─────────────────────────────────
let toastTimer = null;
function showToast(msg) {
  let toast = document.getElementById('qa-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'qa-toast';
    toast.className = 'qa-feedback';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

// ── AI Assistant Chat ──────────────────────────────────
const aiResponses = {
  'humid': "Humidity has increased by about 4% compared to yesterday, likely due to a change in outdoor air conditions. The current level of {hum}% is still within your comfort range (40–65%). No action is needed right now.",
  'sleep': "For optimal sleep quality, I'd recommend: temperature between 18–21°C (currently {temp}°C — I'll pre-cool the room starting at 9 PM), humidity around 50% (currently {hum}%, within range), and light level below 50 lux. I'll schedule these adjustments automatically.",
  'energy': "Great news! You've saved {energy} kWh today — that's about 23% better than yesterday. The AI has avoided 3 unnecessary cooling cycles by using natural ventilation instead. Over the past week, total savings are estimated at 8.4 kWh.",
  'comfort': "Your current Comfort Score is {comfort}/100, which is {comfortLabel}. The main factors are: temperature at {temp}°C (ideal: 22–26°C), humidity at {hum}% (ideal: 40–65%), and light at {light} lux. The AI is actively maintaining this balance.",
  'default': "Based on the current readings — {temp}°C, {hum}% humidity, {light} lux — your environment is in a {comfortLabel} state with a Comfort Score of {comfort}/100. Is there anything specific you'd like me to adjust or explain?"
};

function fillTemplate(str) {
  const cs = Math.round(state.comfort);
  const csLabel = cs >= 85 ? 'excellent' : cs >= 75 ? 'optimal' : cs >= 65 ? 'fair' : 'low';
  return str
    .replace('{temp}', state.temp.toFixed(1))
    .replace('{hum}', Math.round(state.humidity))
    .replace('{light}', Math.round(state.light))
    .replace('{comfort}', cs)
    .replace('{comfortLabel}', csLabel)
    .replace('{energy}', state.energy);
}

function getAIResponse(msg) {
  const m = msg.toLowerCase();
  if (m.includes('humid')) return fillTemplate(aiResponses.humid);
  if (m.includes('sleep') || m.includes('night')) return fillTemplate(aiResponses.sleep);
  if (m.includes('energy') || m.includes('save') || m.includes('kwh')) return fillTemplate(aiResponses.energy);
  if (m.includes('comfort') || m.includes('score')) return fillTemplate(aiResponses.comfort);
  return fillTemplate(aiResponses.default);
}

function sendChat() {
  const input = document.getElementById('chat-input');
  if (!input) return;
  const msg = input.value.trim();
  if (!msg) return;
  input.value = '';

  appendMsg(msg, 'user');
  hideSuggestions();

  // Typing indicator
  const typingId = 'typing-' + Date.now();
  const typingEl = document.createElement('div');
  typingEl.className = 'chat-msg ai-msg typing-bubble';
  typingEl.id = typingId;
  typingEl.innerHTML = `
    <div class="ai-avatar">AI</div>
    <div class="msg-bubble">
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
    </div>
  `;
  const chatArea = document.getElementById('chat-area');
  if (chatArea) {
    chatArea.appendChild(typingEl);
    chatArea.scrollTop = chatArea.scrollHeight;
  }

  // Simulate AI thinking
  const delay = 800 + Math.random() * 600;
  setTimeout(() => {
    typingEl.remove();
    const response = getAIResponse(msg);
    appendMsg(response, 'ai');
  }, delay);
}

function sendSuggestion(chip) {
  const msg = chip.textContent;
  const input = document.getElementById('chat-input');
  if (input) input.value = msg;
  chip.classList.add('active');
  setTimeout(() => sendChat(), 100);
}

function appendMsg(text, role) {
  const chatArea = document.getElementById('chat-area');
  if (!chatArea) return;
  const el = document.createElement('div');
  el.className = `chat-msg ${role}-msg`;
  if (role === 'ai') {
    el.innerHTML = `<div class="ai-avatar">AI</div><div class="msg-bubble"><p>${text}</p></div>`;
  } else {
    el.innerHTML = `<div class="msg-bubble">${text}</div>`;
  }
  chatArea.appendChild(el);
  chatArea.scrollTop = chatArea.scrollHeight;
}

function hideSuggestions() {
  const row = document.getElementById('suggestions-row');
  if (row) {
    row.style.transition = 'all 0.3s ease';
    row.style.opacity = '0';
    row.style.height = '0';
    row.style.overflow = 'hidden';
    row.style.padding = '0';
    row.style.margin = '0';
  }
}

function handleChatKey(event) {
  if (event.key === 'Enter') sendChat();
}

// ── Scroll Effect on Nav ──────────────────────────────
window.addEventListener('scroll', () => {
  const nav = document.getElementById('main-nav');
  if (!nav) return;
  if (window.scrollY > 20) {
    nav.style.boxShadow = '0 2px 24px rgba(0,0,0,0.08)';
  } else {
    nav.style.boxShadow = 'none';
  }
});

// ── Segment button interaction ────────────────────────
document.addEventListener('click', e => {
  if (e.target.classList.contains('seg-btn')) {
    const parent = e.target.closest('.segment-ctrl');
    if (parent) {
      parent.querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
    }
  }
});

// ── Entrance animation for metric cards ───────────────
function animateCardsEntrance() {
  const cards = document.querySelectorAll('.metric-card, .device-card, .insight-card, .quick-actions-card, .trend-card');
  cards.forEach((card, i) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    setTimeout(() => {
      card.style.transition = 'all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
      card.style.opacity = '1';
      card.style.transform = 'translateY(0)';
    }, 80 * i);
  });
}

// ── Decision text rotation ────────────────────────────
const decisions = [
  { text: 'No active cooling required.', reason: 'Conditions are within your preferred comfort range.' },
  { text: 'Ventilation mode active.', reason: 'Opening vents to leverage cooler outdoor air.' },
  { text: 'Fan running at low speed.', reason: 'Proactive measure to prevent temperature rise.' },
  { text: 'All systems nominal.', reason: 'Environment is perfectly balanced. No action needed.' },
];
let decisionIdx = 0;

function rotateDecision() {
  if (Math.random() > 0.85) {
    decisionIdx = (decisionIdx + 1) % decisions.length;
    const d = decisions[decisionIdx];
    const decEl = document.getElementById('current-decision');
    const resEl = document.getElementById('decision-reason');
    if (decEl && resEl) {
      decEl.style.opacity = '0';
      resEl.style.opacity = '0';
      setTimeout(() => {
        decEl.textContent = d.text;
        resEl.textContent = d.reason;
        decEl.style.transition = 'opacity 0.4s ease';
        resEl.style.transition = 'opacity 0.4s ease';
        decEl.style.opacity = '1';
        resEl.style.opacity = '1';
      }, 300);
    }
  }
}

// ── Init ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Start clock
  updateClock();
  setInterval(updateClock, 1000);

  // Start metric simulations
  setInterval(() => {
    updateMetrics();
    rotateDecision();
  }, 3000);

  // Animate comfort arc on landing page
  updateComfortArc('comfort-arc', 82);

  // Animate sparklines in hero preview (mini simulation)
  setInterval(() => {
    const heroEnergy = document.getElementById('energy-value');
    if (heroEnergy && document.getElementById('landing-page') && !document.getElementById('landing-page').classList.contains('hidden')) {
      heroEnergy.textContent = state.energy + ' kWh';
    }
  }, 4000);

  // Card entrance for overview
  const overviewPanel = document.getElementById('tab-overview');
  if (overviewPanel) {
    const observer = new MutationObserver(() => {
      if (overviewPanel.classList.contains('active')) {
        animateCardsEntrance();
      }
    });
    observer.observe(overviewPanel, { attributes: true, attributeFilter: ['class'] });
  }

  console.log('🌿 Micro-Climate Negotiator initialized');
  console.log('📡 Sensor simulation active at 3s intervals');
});
