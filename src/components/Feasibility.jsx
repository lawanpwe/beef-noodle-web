import React, { useState, useMemo } from 'react'
import Topbar from './Topbar'

const PIPELINE_STAGES = [
  { stage: 1, name: 'Revenue' },
  { stage: 2, name: 'Cost' },
  { stage: 3, name: 'Profit' },
  { stage: 4, name: 'ROI' },
  { stage: 5, name: 'Payback' },
  { stage: 6, name: 'Sensitivity' }
]

function formatBaht(n) {
  const rounded = Math.round(n)
  return (rounded < 0 ? '-฿' : '฿') + Math.abs(rounded).toLocaleString()
}

export default function Feasibility({ onNavigate, googleApiKey, onApiKeyChange }) {
  // Calculator states
  const [revenue, setRevenue] = useState(146832)
  const [fixed, setFixed] = useState(45000)
  const [varPct, setVarPct] = useState(35)
  const [invest, setInvest] = useState(350000)
  const [price, setPrice] = useState(60)

  // Stepper state
  const [activeStage, setActiveStage] = useState(1)

  // Financial calculations
  const finData = useMemo(() => {
    const variableCost = revenue * (varPct / 100)
    const totalCost = fixed + variableCost
    const profit = revenue - totalCost
    const margin = revenue > 0 ? (profit / revenue) * 100 : 0
    const roiAnnual = invest > 0 ? ((profit * 12) / invest) * 100 : 0
    const paybackMonths = profit > 0 ? invest / profit : Infinity

    // Verdict message
    let verdictText = ''
    let verdictClass = ''
    if (profit < 0) {
      verdictText = 'ขาดทุน — Not viable at these numbers'
    } else if (roiAnnual >= 60) {
      verdictText = 'คุ้มค่าการลงทุน — Profitable from month one'
    } else if (roiAnnual >= 20) {
      verdictText = 'คุ้มค่าปานกลาง — Moderately worth it'
    } else {
      verdictText = 'ผลตอบแทนต่ำ — Thin margins, proceed with caution'
    }

    return {
      variableCost,
      totalCost,
      profit,
      margin,
      roiAnnual,
      paybackMonths,
      verdictText
    }
  }, [revenue, fixed, varPct, invest])

  // Costs variables for stacked bar
  const costBarDetails = useMemo(() => {
    const total = finData.totalCost || 1
    const fixedPct = (fixed / total) * 100
    const varPctDisplay = 100 - fixedPct
    return {
      fixedPct,
      varPctDisplay
    }
  }, [fixed, finData.totalCost])

  // Profit bridge waterfall bars
  const profitBridgeDetails = useMemo(() => {
    const maxBar = Math.max(revenue, finData.totalCost, Math.abs(finData.profit)) || 1
    const revHeight = (revenue / maxBar) * 100
    const costHeight = (finData.totalCost / maxBar) * 100
    const profitHeight = (Math.abs(finData.profit) / maxBar) * 100

    return {
      revHeight,
      costHeight,
      profitHeight
    }
  }, [revenue, finData])

  // ROI progress ring offset
  const roiRingDetails = useMemo(() => {
    const roiClamped = Math.max(0, Math.min(200, finData.roiAnnual))
    const circumference = 452.4
    const offset = circumference * (1 - roiClamped / 200)

    let rating = ''
    let desc = ''
    if (finData.roiAnnual < 0) {
      rating = 'Negative ROI'
      desc = 'Losing money at these settings — revisit cost or pricing before committing.'
    } else if (finData.roiAnnual < 20) {
      rating = 'Weak ROI'
      desc = 'Below typical small-business hurdle rates. Thin cushion for a slow month.'
    } else if (finData.roiAnnual < 60) {
      rating = 'Moderate ROI'
      desc = 'A reasonable return, in line with a decent independent food business.'
    } else {
      rating = 'Strong ROI'
      desc = 'Annual profit comfortably clears the initial investment more than once — a low-risk bet for this zone.'
    }

    return {
      offset,
      rating,
      desc
    }
  }, [finData.roiAnnual])

  // Payback Month timeline offset
  const paybackTimelinePct = useMemo(() => {
    const scaleMax = 36
    if (!isFinite(finData.paybackMonths)) return 100
    return Math.min(100, (finData.paybackMonths / scaleMax) * 100)
  }, [finData.paybackMonths])

  // Sensitivity scenarios
  const sensitivityScenarios = useMemo(() => {
    const scenarios = [-0.20, -0.10, 0, 0.10, 0.20]
    const list = scenarios.map(pctChange => {
      const rev = revenue * (1 + pctChange)
      const cost = fixed + rev * (varPct / 100)
      const profit = rev - cost
      return { pctChange, profit }
    })
    const maxAbs = Math.max(...list.map(s => Math.abs(s.profit)), 1)
    return list.map(s => ({
      ...s,
      widthPct: (Math.abs(s.profit) / maxAbs) * 48
    }))
  }, [revenue, fixed, varPct])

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
            <span className="swatch" style={{ background: 'var(--green)' }}></span>Layer 05 · Feasibility
          </div>
          <h1>Feasibility</h1>
          <div className="th-line">Revenue → Cost → Profit → ROI → Payback → Sensitivity</div>
          <p class="sub">ประเมิน Expected revenue, Cost, Profit, Break-even point, Payback period และ ROI — the numbers that decide whether this location is worth the lease.</p>
          <div className="verdict" id="verdictBadge">
            <span className="dot"></span>{finData.verdictText}
          </div>
        </div>

        {/* Calculator */}
        <div className="section">
          <div className="section-head">
            <h2>Feasibility calculator</h2>
            <span className="hint">Live — adjust any input</span>
          </div>
          <p className="section-intro">Start from the sales forecast, then layer in real costs. Every number below updates instantly as you move a slider.</p>

          <div className="kpi-strip">
            <div className={`kpi-card ${finData.profit < 0 ? 'is-warn' : ''}`} id="profitCard">
              <div className="klabel">Monthly Profit</div>
              <div className="kval" id="profitVal">{formatBaht(finData.profit)}</div>
              <div className="ksub" id="marginVal">{finData.margin.toFixed(1)}% margin</div>
            </div>
            <div className={`kpi-card ${finData.roiAnnual < 0 ? 'is-warn' : ''}`} id="roiCard">
              <div className="klabel">Annual ROI</div>
              <div className="kval" id="roiVal">{finData.roiAnnual.toFixed(1)}%</div>
              <div className="ksub">On initial investment</div>
            </div>
            <div className={`kpi-card ${!isFinite(finData.paybackMonths) || finData.paybackMonths > 36 ? 'is-warn' : ''}`} id="paybackCard">
              <div className="klabel">Payback Period</div>
              <div className="kval" id="paybackVal">
                {isFinite(finData.paybackMonths) ? finData.paybackMonths.toFixed(1) + ' months' : 'Never'}
              </div>
              <div className="ksub">Until investment is recovered</div>
            </div>
          </div>

          <div className="calc-grid">
            <div className="calc-card">
              <div className="row-top">
                <h4>Expected Revenue / month</h4>
                <span className="live-val text-green" id="revenueVal">{formatBaht(revenue)}</span>
              </div>
              <input
                type="range"
                className="accent-green"
                id="revenueSlider"
                min="50000"
                max="300000"
                step="1000"
                value={revenue}
                onChange={(e) => setRevenue(parseInt(e.target.value, 10))}
              />
              <div className="range-labels"><span>฿50k</span><span>฿300k</span></div>
            </div>
            <div className="calc-card">
              <div className="row-top">
                <h4>Fixed Cost / month</h4>
                <span className="live-val text-green" id="fixedVal">{formatBaht(fixed)}</span>
              </div>
              <input
                type="range"
                className="accent-green"
                id="fixedSlider"
                min="10000"
                max="150000"
                step="1000"
                value={fixed}
                onChange={(e) => setFixed(parseInt(e.target.value, 10))}
              />
              <div className="range-labels"><span>฿10k</span><span>฿150k</span></div>
            </div>
            <div className="calc-card">
              <div className="row-top">
                <h4>Variable Cost (COGS)</h4>
                <span className="live-val text-green" id="varVal">{varPct}%</span>
              </div>
              <input
                type="range"
                className="accent-green"
                id="varSlider"
                min="10"
                max="70"
                step="1"
                value={varPct}
                onChange={(e) => setVarPct(parseInt(e.target.value, 10))}
              />
              <div className="range-labels"><span>10%</span><span>70%</span></div>
            </div>
            <div className="calc-card">
              <div className="row-top">
                <h4>Initial Investment</h4>
                <span className="live-val text-green" id="investVal">{formatBaht(invest)}</span>
              </div>
              <input
                type="range"
                className="accent-green"
                id="investSlider"
                min="100000"
                max="1500000"
                step="10000"
                value={invest}
                onChange={(e) => setInvest(parseInt(e.target.value, 10))}
              />
              <div className="range-labels"><span>฿100k</span><span>฿1.5M</span></div>
            </div>
            <div className="calc-card">
              <div className="row-top">
                <h4>Avg. price / bowl</h4>
                <span className="live-val text-green" id="priceVal">{formatBaht(price)}</span>
              </div>
              <input
                type="range"
                className="accent-green"
                id="priceSlider"
                min="30"
                max="150"
                step="5"
                value={price}
                onChange={(e) => setPrice(parseInt(e.target.value, 10))}
              />
              <div className="range-labels"><span>฿30</span><span>฿150</span></div>
            </div>
          </div>
        </div>

        {/* Dynamic stages inspect */}
        <div className="section" style={{ borderBottom: 'none' }}>
          <div className="section-head">
            <h2>From revenue to a go/no-go</h2>
            <span className="hint">Click a stage to inspect it</span>
          </div>
          <p className="section-intro">Six steps, each one gating the next. Click through to see exactly how the final call gets made.</p>

          <div className="pipeline" id="pipeline2">
            {PIPELINE_STAGES.map((s, idx) => (
              <React.Fragment key={s.stage}>
                <div
                  className={`pipe-step ${activeStage === s.stage ? 'is-active bg-green' : ''} hover-green`}
                  onClick={() => setActiveStage(s.stage)}
                >
                  <span className="idx">{s.stage}</span>
                  {s.name}
                </div>
                {idx < PIPELINE_STAGES.length - 1 && <span className="pipe-arrow">→</span>}
              </React.Fragment>
            ))}
          </div>

          <div className="demo-panel">
            {activeStage === 1 && (
              <div className="demo-stage" data-panel="1">
                <div className="demo-label">Stage 1 · Expected Revenue</div>
                <div className="big-metric" id="p1Revenue">{formatBaht(revenue)} / month</div>
                <div className="big-metric-sub">Pulled from the Predictive Analytics forecast for this zone, scaled to a month.</div>
                <div className="scale-bar">
                  <span id="p1Bar" style={{ width: `${Math.min(100, (revenue / 300000) * 100)}%` }}></span>
                </div>
              </div>
            )}

            {activeStage === 2 && (
              <div className="demo-stage" data-panel="2">
                <div className="demo-label">Stage 2 · Cost breakdown</div>
                <div className="stack-bar" id="p2Bar">
                  <div className="seg" style={{ width: `${costBarDetails.fixedPct}%`, background: 'var(--gold)' }}>
                    {costBarDetails.fixedPct > 12 ? Math.round(costBarDetails.fixedPct) + '%' : ''}
                  </div>
                  <div className="seg" style={{ width: `${costBarDetails.varPctDisplay}%`, background: 'var(--coral)' }}>
                    {costBarDetails.varPctDisplay > 12 ? Math.round(costBarDetails.varPctDisplay) + '%' : ''}
                  </div>
                </div>
                <div className="cost-legend">
                  <span className="li">
                    <span className="sw" style={{ background: 'var(--gold)' }}></span>
                    Fixed cost — <span id="p2Fixed">{formatBaht(fixed)}</span>
                  </span>
                  <span className="li">
                    <span className="sw" style={{ background: 'var(--coral)' }}></span>
                    Variable cost (COGS) — <span id="p2Var">{formatBaht(finData.variableCost)}</span>
                  </span>
                  <span className="li">
                    <span className="sw" style={{ background: 'var(--muted)' }}></span>
                    Total — <span id="p2Total">{formatBaht(finData.totalCost)}</span>
                  </span>
                </div>
              </div>
            )}

            {activeStage === 3 && (
              <div className="demo-stage" data-panel="3">
                <div className="demo-label">Stage 3 · Revenue − Cost = Profit</div>
                <div className="bridge-row">
                  <div className="bridge-col">
                    <div className="b-val" id="p3RevVal">{formatBaht(revenue)}</div>
                    <div className="bar" style={{ background: 'var(--green)', height: `${profitBridgeDetails.revHeight}%` }}></div>
                    <div className="b-lbl">Revenue</div>
                  </div>
                  <div className="bridge-col">
                    <div className="b-val" id="p3CostVal">{formatBaht(finData.totalCost)}</div>
                    <div className="bar" id="p3CostBar" style={{ background: 'var(--coral)', height: `${profitBridgeDetails.costHeight}%` }}></div>
                    <div className="b-lbl">Cost</div>
                  </div>
                  <div className="bridge-col">
                    <div className="b-val" id="p3ProfitVal">{formatBaht(finData.profit)}</div>
                    <div
                      className="bar"
                      id="p3ProfitBar"
                      style={{
                        background: finData.profit >= 0 ? 'var(--green-dark)' : 'var(--coral)',
                        height: `${profitBridgeDetails.profitHeight}%`
                      }}
                    ></div>
                    <div className="b-lbl">Profit</div>
                  </div>
                </div>
              </div>
            )}

            {activeStage === 4 && (
              <div className="demo-stage" data-panel="4">
                <div className="demo-label">Stage 4 · Return on Investment (annual)</div>
                <div className="roi-wrap">
                  <div className="roi-ring">
                    <svg width="170" height="170" viewBox="0 0 170 170">
                      <circle cx="85" cy="85" r="72" fill="none" stroke="var(--line)" strokeWidth="14" />
                      <circle
                        id="roiRingFill"
                        cx="85"
                        cy="85"
                        r="72"
                        fill="none"
                        stroke={finData.roiAnnual < 0 ? 'var(--coral)' : 'var(--green)'}
                        strokeWidth="14"
                        strokeDasharray="452.4"
                        strokeDashoffset={roiRingDetails.offset}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="roi-center">
                      <div className="num" id="p4RoiNum">{finData.roiAnnual.toFixed(0)}%</div>
                      <div className="lbl">Annual ROI</div>
                    </div>
                  </div>
                  <div>
                    <div className="roi-rating" id="p4Rating">{roiRingDetails.rating}</div>
                    <div className="roi-desc" id="p4Desc">{roiRingDetails.desc}</div>
                  </div>
                </div>
              </div>
            )}

            {activeStage === 5 && (
              <div className="demo-stage" data-panel="5">
                <div className="demo-label">Stage 5 · Time to recover the investment</div>
                <div className="timeline-track">
                  <div
                    className="timeline-fill"
                    id="p5Fill"
                    style={{
                      width: `${paybackTimelinePct}%`,
                      background: isFinite(finData.paybackMonths) && finData.paybackMonths <= 24 ? 'var(--green)' : 'var(--coral)'
                    }}
                  ></div>
                  <div className="timeline-marker" id="p5Marker" style={{ left: `${paybackTimelinePct}%` }}>
                    {isFinite(finData.paybackMonths) ? finData.paybackMonths.toFixed(1) + ' mo' : '36+ mo'}
                    <div className="flag"></div>
                  </div>
                </div>
                <div className="timeline-scale">
                  <span>0</span><span>9</span><span>18</span><span>27</span><span>36 months</span>
                </div>
              </div>
            )}

            {activeStage === 6 && (
              <div className="demo-stage" data-panel="6">
                <div className="demo-label">Stage 6 · Sensitivity — if revenue swings ±10–20%</div>
                <div className="tornado" id="tornadoChart">
                  {sensitivityScenarios.map(s => (
                    <div key={s.pctChange} className="tornado-row">
                      <div className="t-label">
                        {s.pctChange === 0 ? 'Base' : (s.pctChange > 0 ? '+' : '') + Math.round(s.pctChange * 100) + '%'}
                      </div>
                      <div className="tornado-track">
                        <div className="zero-line"></div>
                        <div
                          className="tornado-bar"
                          style={{
                            width: `${s.widthPct}%`,
                            background: s.profit >= 0 ? 'var(--green)' : 'var(--coral)',
                            left: s.profit >= 0 ? '50%' : 'auto',
                            right: s.profit < 0 ? '50%' : 'auto'
                          }}
                        ></div>
                      </div>
                      <div className={`t-val ${s.profit >= 0 ? 'is-pos' : 'is-neg'}`}>
                        {formatBaht(s.profit)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
