import React from 'react'
import Topbar from './Topbar'

const SYNTH_LAYERS = [
  { id: '1', key: 'area-analysis', title: 'Area Analysis', desc: 'Dense, high foot traffic', bg: '#E8ECFF', textColor: 'var(--blue)' },
  { id: '2', key: 'competitor-intelligence', title: 'Competitor Intel', desc: 'Moderate, no dominant player', bg: '#FFE8E2', textColor: 'var(--coral)' },
  { id: '3', key: 'review-analytics', title: 'Review Analytics', desc: 'Parking & wait time hurt most', bg: '#ECECF5', textColor: 'var(--navy)' },
  { id: '4', key: 'predictive-analytics', title: 'Predictive', desc: 'Top forecast in this zone', bg: '#ECE9FC', textColor: 'var(--purple)' },
  { id: '5', key: 'feasibility', title: 'Feasibility', desc: 'Strong ROI, fast payback', bg: '#E1F5EC', textColor: 'var(--green-dark)' }
]

export default function DecisionSupport({ onNavigate, googleApiKey, onApiKeyChange }) {
  return (
    <div className="page">
      <div className="card">
        <Topbar 
          onNavigate={onNavigate} 
          showBackLink={true} 
          apiKey={googleApiKey} 
          onApiKeyChange={onApiKeyChange} 
        />

        {/* Thesis */}
        <div className="thesis">
          <div className="eyebrow">
            <span className="swatch"></span>Layer 06 · Decision Support
          </div>
          <h1>ไม่ใช่ <s>"เปิดที่ไหน"</s> แต่เป็น <span className="emph">"เปิดแบบไหน"</span></h1>
          <div className="sub">Recommendation ไม่ใช่ Dashboard — one clear call, built from all five layers above.</div>
        </div>

        {/* Hero recommendation */}
        <div className="hero">
          <div className="stamp">
            <div className="s-top">RECOMMENDED</div>
            <div className="s-num">87/100</div>
            <div className="s-bottom">Confidence</div>
          </div>

          <div className="h-label">Final Recommendation</div>
          <h2>Counter Take-Away เปิดที่ สยาม–ราชเทวี</h2>
          <div className="h-sub">Small footprint. Delivery-forward. Mobile pre-order to keep the line moving. Built to dodge this zone's two biggest complaints — parking and wait time — while still catching its highest foot traffic.</div>

          <div className="hero-stats">
            <div className="hstat">
              <div className="hs-label">Predicted Sales</div>
              <div className="hs-val">฿146,832/mo</div>
            </div>
            <div className="hstat">
              <div className="hs-label">Annual ROI</div>
              <div className="hs-val">164%</div>
            </div>
            <div className="hstat">
              <div className="hs-label">Payback</div>
              <div className="hs-val">7.3 months</div>
            </div>
          </div>
        </div>

        {/* 6-layer synthesis */}
        <div className="synth">
          <div className="s-title">Built from all six layers — click any to revisit it</div>
          <div className="synth-grid">
            {SYNTH_LAYERS.map(l => (
              <a
                key={l.id}
                href={`#${l.key}`}
                className="synth-chip"
                style={{ background: l.bg }}
                onClick={(e) => { e.preventDefault(); onNavigate(l.key); }}
              >
                <div className="sc-num" style={{ color: l.textColor }}>0{l.id}</div>
                <div className="sc-title">{l.title}</div>
                <div className="sc-note">{l.desc}</div>
              </a>
            ))}
            <div className="synth-chip current" style={{ background: 'var(--gold-tint)' }}>
              <div className="sc-num" style={{ color: 'var(--gold-dark)' }}>06</div>
              <div className="sc-title">Decision Support</div>
              <div className="sc-note">→ Counter Take-Away</div>
            </div>
          </div>
        </div>

        {/* Format decision matrix */}
        <div className="format-section">
          <h3>เปิดแบบไหน — the format decision</h3>
          <p className="f-sub">Same location, four possible formats. Only one avoids both of this zone's known complaints while keeping fixed cost low.</p>

          <div className="format-grid">
            <div className="format-card">
              <h4>Dine-in Full Service</h4>
              <ul>
                <li className="bad"><span className="mark">✗</span>High fixed cost, 30+ seats</li>
                <li className="bad"><span className="mark">✗</span>Needs the parking this zone lacks</li>
                <li className="good"><span className="mark">✓</span>Best for large groups</li>
              </ul>
            </div>
            <div className="format-card chosen">
              <h4>Counter Take-Away</h4>
              <ul>
                <li className="good"><span className="mark">✓</span>15–20 sqm, low fixed cost</li>
                <li className="good"><span className="mark">✓</span>No parking dependency</li>
                <li className="good"><span className="mark">✓</span>Mobile pre-order cuts the queue</li>
                <li className="good"><span className="mark">✓</span>Captures the walk-in traffic</li>
              </ul>
            </div>
            <div className="format-card">
              <h4>Delivery-Only Kitchen</h4>
              <ul>
                <li className="bad"><span className="mark">✗</span>Wastes this zone's foot traffic</li>
                <li className="bad"><span className="mark">✗</span>Zero street-level visibility</li>
                <li className="good"><span className="mark">✓</span>Lowest possible cost</li>
              </ul>
            </div>
            <div className="format-card">
              <h4>Food Truck</h4>
              <ul>
                <li className="bad"><span className="mark">✗</span>Parking &amp; permit friction</li>
                <li className="bad"><span className="mark">✗</span>Inconsistent daily revenue</li>
                <li className="good"><span className="mark">✓</span>Mobile, low upfront cost</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Why this format */}
        <div className="why-section">
          <h3>Why this, specifically</h3>
          <div className="why-list">
            <div className="why-item">
              <div className="wi-icon">1</div>
              <p><b>Review Analytics</b> flagged parking as the #1 complaint in this zone — a small counter format with delivery removes that dependency entirely instead of trying to fix it.</p>
            </div>
            <div className="why-item">
              <div className="wi-icon">2</div>
              <p><b>Wait time</b> was the second biggest complaint — mobile pre-ordering lets customers skip the line that hurts dine-in competitors.</p>
            </div>
            <div className="why-item">
              <div className="wi-icon">3</div>
              <p><b>Area Analysis</b> shows this is a dense, high-foot-traffic zone — a street-facing counter still catches that walk-in demand, which a delivery-only kitchen would miss entirely.</p>
            </div>
            <div className="why-item">
              <div className="wi-icon">4</div>
              <p><b>Feasibility</b> shows a small footprint keeps fixed cost low enough to hit a 7.3-month payback — a full dine-in build-out would push that past a year.</p>
            </div>
          </div>
        </div>

        {/* Business actions */}
        <div className="actions-section">
          <h3>Business actions — what to do next</h3>
          <div className="action-list">
            <div className="action-item">
              <div className="a-num">01</div>
              <div>
                <div className="a-th">เช่าพื้นที่ไม่เกิน 20 ตร.ม. ย่านสยาม–ราชเทวี</div>
                <div className="a-en">Lease 15–20 sqm max to keep fixed cost near the ฿45,000/month target.</div>
              </div>
            </div>
            <div className="action-item">
              <div className="a-num">02</div>
              <div>
                <div className="a-th">เปิดระบบสั่งล่วงหน้าผ่านมือถือตั้งแต่วันแรก</div>
                <div className="a-en">Launch mobile pre-order on day one — this is what neutralizes the wait-time complaint.</div>
              </div>
            </div>
            <div className="action-item">
              <div className="a-num">03</div>
              <div>
                <div className="a-th">เชื่อมต่อ Grab / LINE MAN ตั้งแต่เปิดร้าน</div>
                <div className="a-en">Go live on delivery platforms immediately to offset the zone's parking constraint.</div>
              </div>
            </div>
            <div className="action-item">
              <div className="a-num">04</div>
              <div>
                <div className="a-th">ตั้งราคาเฉลี่ย ฿65–70 ต่อชาม</div>
                <div className="a-en">Price in this range to protect margin against the 35% COGS assumption.</div>
              </div>
            </div>
            <div className="action-item" style={{ borderBottom: 'none' }}>
              <div className="a-num">05</div>
              <div>
                <div className="a-th">ติดตามยอดขายเทียบจุดคุ้มทุนทุกสัปดาห์ใน 3 เดือนแรก</div>
                <div className="a-en">Track weekly sales against break-even for the first 3 months — if it's off track, this is the earliest signal.</div>
              </div>
            </div>
          </div>
        </div>

        <div className="closing">
          Six layers, one call: <b>open small, skip the parking problem, sell through the queue instead of into it.</b>
        </div>
      </div>
    </div>
  )
}
