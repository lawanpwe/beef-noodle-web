import React, { useState, useMemo } from 'react'
import Topbar from './Topbar'

const PERIODS = {
  week: { mult: 1, label: 'week', labelTh: 'สัปดาห์', hint: 'weekly', unit: '(weekly)' },
  month: { mult: 4.345, label: 'month', labelTh: 'เดือน', hint: 'monthly', unit: '(monthly)' },
  year: { mult: 52, label: 'year', labelTh: 'ปี', hint: 'yearly', unit: '(yearly)' }
}

const INITIAL_ZONES = [
  { name: 'สยาม–ราชเทวี', sales: 33790, compStrength: 45 },
  { name: 'อโศก', sales: 29900, compStrength: 55 },
  { name: 'ประตูน้ำ', sales: 28400, compStrength: 50 },
  { name: 'ทองหล่อ', sales: 19600, compStrength: 85 },
  { name: 'อารีย์เหนือ', sales: 26300, compStrength: 35 },
  { name: 'สาทรใต้', sales: 22100, compStrength: 40 }
]

function predictSalesWeekly(popDensity, income, compStrength, sentiment) {
  const base = 15000
  return base + popDensity * 120 + income * 150 - compStrength * 80 + sentiment * 100
}

function formatBaht(n) {
  return '฿' + Math.round(n).toLocaleString()
}

function formatCompact(n) {
  if (n >= 1000000) return '฿' + (n / 1000000).toFixed(2) + 'M'
  if (n >= 1000) return '฿' + Math.round(n / 1000) + 'k'
  return '฿' + Math.round(n)
}

function getDesirabilityColor(row, col) {
  // row: 0 (low sales) .. 3 (high sales) | col: 0 (low comp) .. 3 (high comp)
  const score = (row - col + 3) / 6 // normalize to 0..1
  const stops = [
    [0.0, [255, 107, 74]], // coral (avoid)
    [0.5, [242, 169, 59]], // gold (worth a look)
    [1.0, [47, 169, 126]]  // green (best)
  ]
  let a = stops[0], b = stops[stops.length - 1]
  for (let i = 0; i < stops.length - 1; i++) {
    if (score >= stops[i][0] && score <= stops[i + 1][0]) {
      a = stops[i]
      b = stops[i + 1]
      break
    }
  }
  const span = b[0] - a[0] || 1
  const lt = (score - a[0]) / span
  const rgb = a[1].map((v, idx) => Math.round(v + (b[1][idx] - v) * lt))
  return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.22)`
}

export default function PredictiveAnalytics({ onNavigate, googleApiKey, onApiKeyChange }) {
  const [period, setPagePeriod] = useState('week')

  // Calculator states
  const [popDens, setPopDens] = useState(82)
  const [income, setIncome] = useState(65)
  const [compStr, setCompStr] = useState(60)
  const [sent, setSent] = useState(40)

  // Tooltip state
  const [tooltip, setTooltip] = useState({ text: '', x: 0, y: 0, visible: false })

  const currentPeriodInfo = PERIODS[period]
  const currentMult = currentPeriodInfo.mult

  // Live forecast sales
  const liveForecast = useMemo(() => {
    const weekly = predictSalesWeekly(popDens, income, compStr, sent)
    return formatBaht(weekly * currentMult)
  }, [popDens, income, compStr, sent, currentMult])

  // Get max base sales for chart scaling
  const maxBaseSales = useMemo(() => {
    return Math.max(...INITIAL_ZONES.map(z => z.sales))
  }, [])

  // Dynamic values for rendering the bar chart
  const barChartDetails = useMemo(() => {
    const W = 700, H = 260, padL = 46, padB = 40, padT = 10, padR = 10
    const chartW = W - padL - padR, chartH = H - padT - padB
    const maxVal = maxBaseSales * currentMult * 1.1
    const gap = chartW / INITIAL_ZONES.length
    const barW = gap * 0.55

    return INITIAL_ZONES.map((z, i) => {
      const val = z.sales * currentMult
      const barH = (val / maxVal) * chartH
      const x = padL + gap * i + (gap - barW) / 2
      const y = H - padB - barH

      return {
        name: z.name,
        val,
        x,
        y,
        width: barW,
        height: barH,
        isFirst: i === 0,
        raw: z
      }
    })
  }, [currentMult, maxBaseSales])

  // Opportunities matrix grid cells
  const matrixCells = useMemo(() => {
    const cells = []
    // 4 rows (3 down to 0)
    for (let r = 0; r < 4; r++) {
      const salesRowBand = 3 - r // top row = highest band
      const rowCells = []
      for (let c = 0; c < 4; c++) {
        rowCells.push({
          salesBand: salesRowBand,
          compBand: c,
          bg: getDesirabilityColor(salesRowBand, c),
          zones: INITIAL_ZONES.filter(z => {
            const sb = Math.min(3, Math.floor((z.sales / maxBaseSales) / 0.25))
            const cb = Math.min(3, Math.floor(z.compStrength / 25))
            return sb === salesRowBand && cb === c
          })
        })
      }
      cells.push(rowCells)
    }
    return cells
  }, [maxBaseSales])

  // Tooltip tracking
  const handleMouseMove = (e, text) => {
    const rect = e.currentTarget.closest('.card').getBoundingClientRect()
    setTooltip({
      text,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      visible: true
    })
  }

  const handleMouseLeave = () => {
    setTooltip(prev => ({ ...prev, visible: false }))
  }

  return (
    <div className="page">
      <div className="card">
        <Topbar 
          onNavigate={onNavigate} 
          showBackLink={true} 
          apiKey={googleApiKey} 
          onApiKeyChange={onApiKeyChange} 
        />

        <div className="header-block">
          <div className="eyebrow">
            <span className="swatch" style={{ background: 'var(--purple)' }}></span>Layer 04 · Predictive Analytics
          </div>
          <h1>Predictive Analytics</h1>
          <div className="th-line">Regression จากหลายปัจจัย → Predicted Sales</div>
          <p class="sub">Every layer so far feeds into one number: how much this shop could realistically sell per week. Move the factors below and watch the forecast respond.</p>
          <div className="verdict">
            <span className="dot"></span>ยอดขายคาดการณ์สูงสุด: สยาม–ราชเทวี ~{formatBaht(INITIAL_ZONES[0].sales * currentMult)}/{currentPeriodInfo.labelTh}
          </div>

          <div className="period-toggle" id="periodToggle">
            {Object.keys(PERIODS).map(k => (
              <button
                key={k}
                className={`period-btn ${period === k ? 'is-active' : ''}`}
                onClick={() => setPagePeriod(k)}
              >
                {k.charAt(0).toUpperCase() + k.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Regression calculator */}
        <div className="section">
          <div className="section-head">
            <h2>Predicted Sales calculator</h2>
            <span className="hint" id="calcHint">Live regression estimate — {currentPeriodInfo.hint}</span>
          </div>
          <p className="section-intro">A simple weighted regression pulling from the layers you've already seen — area demand, income, competitor strength, and review sentiment — combined into one sales forecast.</p>

          <div className="formula-strip">
            <div className="fchip">Population density</div>
            <span className="fop">+</span>
            <div className="fchip">Income</div>
            <span className="fop">+</span>
            <div className="fchip">Competitor Strength⁻</div>
            <span className="fop">+</span>
            <div className="fchip">Positive Sentiment</div>
            <span className="farrow">→</span>
            <div className="fresult bg-purple">
              <span className="flabel" id="fresultLabel">Predicted Sales / {currentPeriodInfo.label}</span>
              <div className="fterm" id="salesResult">{liveForecast}</div>
            </div>
          </div>

          <div className="calc-grid">
            <div className="calc-card">
              <div className="row-top">
                <h4>Population density</h4>
                <span className="live-val text-purple" id="popDensVal">{popDens}</span>
              </div>
              <input
                type="range"
                className="accent-purple"
                id="popDensSlider"
                min="0"
                max="100"
                step="1"
                value={popDens}
                onChange={(e) => setPopDens(parseInt(e.target.value, 10))}
              />
              <div className="range-labels"><span>0</span><span>100</span></div>
            </div>
            <div className="calc-card">
              <div className="row-top">
                <h4>Income</h4>
                <span className="live-val text-purple" id="incomeVal">{income}</span>
              </div>
              <input
                type="range"
                className="accent-purple"
                id="incomeSlider"
                min="0"
                max="100"
                step="1"
                value={income}
                onChange={(e) => setIncome(parseInt(e.target.value, 10))}
              />
              <div className="range-labels"><span>0</span><span>100</span></div>
            </div>
            <div className="calc-card">
              <div className="row-top">
                <h4>Competitor Strength</h4>
                <span className="live-val text-purple" id="compStrVal">{compStr}</span>
              </div>
              <input
                type="range"
                className="accent-purple"
                id="compStrSlider"
                min="0"
                max="100"
                step="1"
                value={compStr}
                onChange={(e) => setCompStr(parseInt(e.target.value, 10))}
              />
              <div className="range-labels"><span>0</span><span>100</span></div>
            </div>
            <div className="calc-card">
              <div className="row-top">
                <h4>Positive Sentiment %</h4>
                <span className="live-val text-purple" id="sentVal">{sent}</span>
              </div>
              <input
                type="range"
                className="accent-purple"
                id="sentSlider"
                min="0"
                max="100"
                step="1"
                value={sent}
                onChange={(e) => setSent(parseInt(e.target.value, 10))}
              />
              <div className="range-labels"><span>0</span><span>100</span></div>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="section" style={{ borderBottom: 'none' }}>
          <div className="section-head">
            <h2>Forecast, three ways</h2>
            <span className="hint">Hover any shape for detail</span>
          </div>
          <p className="section-intro">The same forecast, viewed three ways: compared across candidate zones, correlated against competition, and spread across the map as a heat surface.</p>

          <div className="chart-card">
            <div className="chart-title">
              Bar — Predicted sales by zone <span className="unit-tag" id="barUnitTag">{currentPeriodInfo.unit}</span>
            </div>
            <div className="chart-sub">Which candidate location comes out ahead</div>
            <svg className="chart" id="barChart" viewBox="0 0 700 260">
              {/* x-axis line */}
              <line x1="46" y1="220" x2="690" y2="220" stroke="var(--line)" strokeWidth="1" />

              {barChartDetails.map(bar => (
                <g key={bar.name}>
                  <rect
                    className="bar-rect"
                    x={bar.x}
                    y={bar.y}
                    width={bar.width}
                    height={bar.height}
                    rx="8"
                    fill={bar.isFirst ? 'var(--purple-dark)' : 'var(--purple)'}
                    onMouseMove={(e) => handleMouseMove(e, `${bar.name}: ${formatBaht(bar.val)}/${currentPeriodInfo.label}`)}
                    onMouseLeave={handleMouseLeave}
                  />
                  <text className="axis-label" x={bar.x + bar.width / 2} y="238" textAnchor="middle">
                    {bar.name}
                  </text>
                  <text className="axis-label" x={bar.x + bar.width / 2} y={bar.y - 8} textAnchor="middle" fill="var(--ink)" fontWeight="700">
                    {formatCompact(bar.val)}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="chart-card">
            <div className="chart-title">
              4×4 Matrix — Competitor Strength vs Predicted Sales <span className="unit-tag" id="matrixUnitTag">{currentPeriodInfo.unit}</span>
            </div>
            <div className="chart-sub">Each zone plotted by how strong the competition is and how much it's forecast to sell</div>

            <div className="matrix-wrap">
              <div className="matrix-ylabel">Predicted Sales →</div>
              <div className="matrix-rows">
                <div className="matrix-row-label">Very High</div>
                <div className="matrix-row-label">High</div>
                <div className="matrix-row-label">Medium</div>
                <div className="matrix-row-label">Low</div>
              </div>
              <div className="matrix-grid" id="opportunityMatrix">
                {matrixCells.flat().map((cell, idx) => (
                  <div
                    key={idx}
                    className="matrix-cell"
                    style={{
                      background: cell.bg,
                      gridRow: 4 - cell.salesBand,
                      gridColumn: cell.compBand + 1
                    }}
                  >
                    {cell.zones.map(z => (
                      <div
                        key={z.name}
                        className="zone-chip"
                        onMouseMove={(e) => handleMouseMove(e, `${z.name}: strength ${z.compStrength}, ${formatBaht(z.sales * currentMult)}/${currentPeriodInfo.label}`)}
                        onMouseLeave={handleMouseLeave}
                      >
                        <span className="zc-name">{z.name}</span>
                        <span className="zc-val">{formatBaht(z.sales * currentMult)}/{currentPeriodInfo.label}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <div className="matrix-xlabels">
              <span>Low</span><span>Medium</span><span>High</span><span>Very High</span>
            </div>
            <div className="matrix-xlabel-title">Competitor Strength →</div>

            <div className="matrix-legend">
              <span className="leg-item"><span class="leg-swatch" style={{ background: 'var(--green)' }}></span>Best opportunity</span>
              <span className="leg-item"><span class="leg-swatch" style={{ background: 'var(--gold)' }}></span>Worth a look</span>
              <span className="leg-item"><span class="leg-swatch" style={{ background: 'var(--coral)' }}></span>Avoid</span>
            </div>
          </div>
        </div>
      </div>

      <div
        className={`chart-tooltip ${tooltip.visible ? 'is-visible' : ''}`}
        style={{ left: `${tooltip.x}px`, top: `${tooltip.y}px` }}
      >
        {tooltip.text}
      </div>
    </div>
  )
}
