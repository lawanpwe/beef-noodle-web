// ── Config ─────────────────────────────────────────
const API_BASE = 'http://localhost:8000';

// ── State ──────────────────────────────────────────
let locations = [];
let competitors = [];
let selectedLocation = null;

// ── DOM refs ───────────────────────────────────────
const locationsGrid  = document.getElementById('locationsGrid');
const compBody       = document.getElementById('compBody');
const actionPanel    = document.getElementById('actionPanel');
const selectedLabel  = document.getElementById('selectedLabel');
const btnAnalyze     = document.getElementById('btnAnalyze');
const resultOverlay  = document.getElementById('resultOverlay');
const resultScore    = document.getElementById('resultScore');
const resultRec      = document.getElementById('resultRec');
const resultId       = document.getElementById('resultId');
const resultStats    = document.getElementById('resultStats');
const btnClose       = document.getElementById('btnClose');


// =====================================================================
//  Exercise 4 — GET  /locations
// =====================================================================
async function fetchLocations() {
  try {
    const res = await fetch(`${API_BASE}/locations`);
    if (!res.ok) throw new Error('Network error');
    locations = await res.json();
    renderLocations(locations);
  } catch (err) {
    console.error('fetchLocations:', err);
    locationsGrid.innerHTML = `
      <div class="status-msg error">
        ⚠️ Could not connect to <strong>${API_BASE}/locations</strong><br>
        <span style="font-size:12px;color:var(--text-muted);display:block;margin-top:6px;">
          Make sure <code>uvicorn main:app --reload</code> is running.
        </span>
      </div>`;
  }
}

function renderLocations(items) {
  locationsGrid.innerHTML = '';
  items.forEach(loc => {
    const card = document.createElement('div');
    card.className = 'loc-card';
    card.dataset.group = loc.group;
    card.dataset.id = loc.id;

    card.innerHTML = `
      <div class="loc-header">
        <div>
          <div class="loc-name">${loc.name}</div>
          <div class="loc-name-en">${loc.name_en}</div>
        </div>
        <span class="loc-group ${loc.group}">${loc.group}</span>
      </div>
      <div class="loc-info">${loc.info}</div>
      <div class="loc-stats">
        <div class="loc-stat">
          <div class="label">Density</div>
          <div class="value">${loc.pop_density}</div>
        </div>
        <div class="loc-stat">
          <div class="label">Foot Traffic</div>
          <div class="value">${loc.foot_traffic}</div>
        </div>
        <div class="loc-stat">
          <div class="label">Income Idx</div>
          <div class="value">${loc.income_index}</div>
        </div>
        <div class="loc-stat">
          <div class="label">Rent/sqm</div>
          <div class="value">฿${loc.rent_per_sqm.toLocaleString()}</div>
        </div>
      </div>
    `;

    card.addEventListener('click', () => selectLocation(loc));
    locationsGrid.appendChild(card);
  });
}


// =====================================================================
//  Exercise 4 — GET  /competitors
// =====================================================================
async function fetchCompetitors() {
  try {
    const res = await fetch(`${API_BASE}/competitors`);
    if (!res.ok) throw new Error('Network error');
    competitors = await res.json();
    renderCompetitors(competitors);
  } catch (err) {
    console.error('fetchCompetitors:', err);
    compBody.innerHTML = `<tr><td colspan="5" class="status-msg error">⚠️ Failed to load competitors</td></tr>`;
  }
}

function renderCompetitors(items) {
  compBody.innerHTML = '';
  items.forEach(c => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <span class="comp-name">${c.name}</span>
        <span class="comp-en">${c.name_en}</span>
      </td>
      <td><span class="rating-stars">★ ${c.rating}</span></td>
      <td>${c.reviews.toLocaleString()}</td>
      <td>
        <div style="display:flex;align-items:center;gap:8px;">
          <div class="bar-track"><div class="bar-fill" style="width:${c.popularity}%"></div></div>
          <span style="font-size:12px;color:var(--text-muted)">${c.popularity}%</span>
        </div>
      </td>
      <td>${c.distance}m</td>
    `;
    compBody.appendChild(tr);
  });
}


// =====================================================================
//  Select a location
// =====================================================================
function selectLocation(loc) {
  selectedLocation = loc;

  // Visual highlight
  document.querySelectorAll('.loc-card').forEach(el => {
    el.classList.toggle('is-selected', el.dataset.id === loc.id);
  });

  // Update action panel
  selectedLabel.style.display = 'inline-block';
  selectedLabel.textContent = `📍 ${loc.name} (${loc.name_en})`;
  btnAnalyze.disabled = false;
}


// =====================================================================
//  Exercise 5 — POST  /analysis
// =====================================================================
async function runAnalysis() {
  if (!selectedLocation) return;

  btnAnalyze.disabled = true;
  btnAnalyze.textContent = 'Analyzing…';

  const payload = {
    location_id: selectedLocation.id
  };

  try {
    const res = await fetch(`${API_BASE}/analysis`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error('Analysis failed');
    const data = await res.json();
    showResult(data);
  } catch (err) {
    console.error('runAnalysis:', err);
    alert('Failed to run analysis. Make sure the FastAPI server is running.');
    btnAnalyze.disabled = false;
    btnAnalyze.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2L15 22l-4-9-9-4z"/></svg>
      POST /analysis`;
  }
}


// =====================================================================
//  Show analysis result overlay
// =====================================================================
function showResult(data) {
  // Score ring colour
  let ringClass = 'conditional';
  if (data.score >= 75) ringClass = 'go';
  else if (data.score < 50) ringClass = 'nogo';

  resultScore.innerHTML = `<div class="score-ring ${ringClass}">${data.score}</div>`;
  resultRec.textContent = data.recommendation;
  resultId.textContent = data.analysis_id;

  const payback = data.payback_months > 0
    ? `${data.payback_months} mo`
    : 'N/A';

  resultStats.innerHTML = `
    <div class="r-stat">
      <div class="r-label">Monthly Sales</div>
      <div class="r-val">฿${Math.round(data.predicted_monthly_sales).toLocaleString()}</div>
    </div>
    <div class="r-stat">
      <div class="r-label">Net Profit</div>
      <div class="r-val" style="color:${data.profit >= 0 ? 'var(--green)' : 'var(--coral)'}">฿${Math.round(data.profit).toLocaleString()}</div>
    </div>
    <div class="r-stat">
      <div class="r-label">Annual ROI</div>
      <div class="r-val">${data.roi_annual_pct}%</div>
    </div>
    <div class="r-stat">
      <div class="r-label">Payback</div>
      <div class="r-val">${payback}</div>
    </div>
  `;

  resultOverlay.classList.add('is-active');
}


// =====================================================================
//  Reset
// =====================================================================
function resetAnalysis() {
  resultOverlay.classList.remove('is-active');
  btnAnalyze.disabled = false;
  btnAnalyze.innerHTML = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2L15 22l-4-9-9-4z"/></svg>
    POST /analysis`;
}


// ── Event listeners ───────────────────────────────
btnAnalyze.addEventListener('click', runAnalysis);
btnClose.addEventListener('click', resetAnalysis);

// ── Boot ──────────────────────────────────────────
fetchLocations();
fetchCompetitors();
