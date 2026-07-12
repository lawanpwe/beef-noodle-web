import React, { useState } from 'react'
import Topbar from './Topbar'

const PIPELINE_STEPS = [
  { stage: 1, name: 'Reviews' },
  { stage: 2, name: 'Text Cleaning' },
  { stage: 3, name: 'Topic Classification' },
  { stage: 4, name: 'Sentiment Analysis' },
  { stage: 5, name: 'Frequency Analysis' }
]

export default function ReviewAnalytics({ onNavigate, googleApiKey, onApiKeyChange }) {
  const [activeStage, setActiveStage] = useState(1)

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
            <span className="swatch" style={{ background: 'var(--navy)' }}></span>Layer 03 · Review Analytics
          </div>
          <h1>Review Analytics (NLP)</h1>
          <div className="th-line">Topic Modeling + Sentiment → แปลงคำรีวิวเป็น Business Action</div>
          <p class="sub">วิเคราะห์ข้อความรีวิวด้วย NLP — every review gets broken down, tagged, and scored, so the loudest complaint and the loudest compliment both surface in numbers you can act on.</p>
          <div className="verdict">
            <span className="dot"></span>เสียงลูกค้าเด่นชัดที่สุด: ที่จอดรถ — Parking is the #1 recurring complaint
          </div>
        </div>

        {/* Pipeline Stepper */}
        <div className="section">
          <div className="section-head">
            <h2>How a review becomes an insight</h2>
            <span className="hint">Click a stage to see it happen</span>
          </div>
          <p className="section-intro">One real-looking review, run through all five stages. Click each stage below to watch it transform.</p>

          <div className="pipeline" id="pipeline">
            {PIPELINE_STEPS.map((s, idx) => (
              <React.Fragment key={s.stage}>
                <div
                  className={`pipe-step ${activeStage === s.stage ? 'is-active' : ''}`}
                  onClick={() => setActiveStage(s.stage)}
                >
                  <span className="idx">{s.stage}</span>
                  {s.name}
                </div>
                {idx < PIPELINE_STEPS.length - 1 && <span className="pipe-arrow">→</span>}
              </React.Fragment>
            ))}
          </div>

          <div className="demo-panel">
            {activeStage === 1 && (
              <div className="demo-stage" data-panel="1">
                <div className="demo-label">Stage 1 · Raw review</div>
                <div className="raw-review">"ร้านอร่อยมาก น้ำซุปกลมกล่อม แต่ที่จอดรถน้อยมาก รอคิวนานเกินไป"</div>
              </div>
            )}

            {activeStage === 2 && (
              <div className="demo-stage" data-panel="2">
                <div className="demo-label">Stage 2 · Cleaned tokens (stopwords removed)</div>
                <div className="token-row">
                  <span className="token">อร่อยมาก</span>
                  <span className="token">น้ำซุป</span>
                  <span className="token">กลมกล่อม</span>
                  <span className="token stop">แต่</span>
                  <span className="token">ที่จอดรถ</span>
                  <span className="token">น้อยมาก</span>
                  <span className="token">รอคิว</span>
                  <span className="token">นานเกินไป</span>
                </div>
              </div>
            )}

            {activeStage === 3 && (
              <div className="demo-stage" data-panel="3">
                <div className="demo-label">Stage 3 · Tokens grouped into topics</div>
                <div className="topic-row">
                  <span className="topic-chip" style={{ background: 'var(--green-tint)', color: 'var(--green)' }}>
                    Taste <span className="words">อร่อยมาก, น้ำซุป, กลมกล่อม</span>
                  </span>
                  <span className="topic-chip" style={{ background: 'var(--coral-tint)', color: 'var(--coral)' }}>
                    Parking <span className="words">ที่จอดรถ, น้อยมาก</span>
                  </span>
                  <span className="topic-chip" style={{ background: 'var(--gold-tint)', color: '#a56a0a' }}>
                    Waiting time <span className="words">รอคิว, นานเกินไป</span>
                  </span>
                </div>
              </div>
            )}

            {activeStage === 4 && (
              <div className="demo-stage" data-panel="4">
                <div className="demo-label">Stage 4 · Sentiment scored per topic</div>
                <div className="sent-row">
                  <div className="sent-item">
                    <span className="topic-name">Taste</span>
                    <span className="sentiment-badge sent-positive">Positive</span>
                  </div>
                  <div className="sent-item">
                    <span className="topic-name">Parking</span>
                    <span className="sentiment-badge sent-negative">Negative</span>
                  </div>
                  <div className="sent-item">
                    <span className="topic-name">Waiting time</span>
                    <span className="sentiment-badge sent-negative">Negative</span>
                  </div>
                </div>
              </div>
            )}

            {activeStage === 5 && (
              <div className="demo-stage" data-panel="5">
                <div className="demo-label">Stage 5 · Aggregated across all reviews in the zone</div>
                <table className="topic-table">
                  <thead>
                    <tr>
                      <th>Topic</th>
                      <th>Frequency</th>
                      <th>Sentiment</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="name">Taste</td>
                      <td>
                        <div className="freq-bar-wrap">
                          <div className="freq-bar">
                            <span style={{ width: '40%' }}></span>
                          </div>
                          <span className="freq-pct">40%</span>
                        </div>
                      </td>
                      <td>
                        <span className="sentiment-badge sent-positive">Positive</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="name">Parking</td>
                      <td>
                        <div className="freq-bar-wrap">
                          <div className="freq-bar">
                            <span style={{ width: '25%' }}></span>
                          </div>
                          <span className="freq-pct">25%</span>
                        </div>
                      </td>
                      <td>
                        <span className="sentiment-badge sent-negative">Negative</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="name">Waiting time</td>
                      <td>
                        <div className="freq-bar-wrap">
                          <div className="freq-bar">
                            <span style={{ width: '20%' }}></span>
                          </div>
                          <span className="freq-pct">20%</span>
                        </div>
                      </td>
                      <td>
                        <span className="sentiment-badge sent-negative">Negative</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="name">Price</td>
                      <td>
                        <div className="freq-bar-wrap">
                          <div className="freq-bar">
                            <span style={{ width: '15%' }}></span>
                          </div>
                          <span className="freq-pct">15%</span>
                        </div>
                      </td>
                      <td>
                        <span className="sentiment-badge sent-mixed">Mixed</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Example Results */}
        <div className="section" style={{ borderBottom: 'none' }}>
          <div className="section-head">
            <h2>ตัวอย่างผลลัพธ์ · Example results</h2>
            <span className="hint">Insight → suggested action</span>
          </div>
          <p className="section-intro">NLP สามารถใช้จัดกลุ่มหัวข้อ วิเคราะห์ sentiment และเปลี่ยนข้อความรีวิวให้เป็น business insight ได้ — here's what that looks like for this zone.</p>

          <div className="insight-grid">
            <div className="insight-card ic-negative">
              <div className="icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="9" width="18" height="10" rx="2" stroke="var(--coral)" strokeWidth="1.8" />
                  <path d="M6 9V7a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v2" stroke="var(--coral)" strokeWidth="1.8" />
                  <path d="M8 14h.01M16 14h.01" stroke="var(--coral)" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
              <div className="quote">ลูกค้าบ่นเรื่องที่จอดรถมากที่สุด</div>
              <div className="gloss">Parking is the #1 recurring complaint</div>
              <div className="action-label">Business action</div>
              <div className="action">Arrange overflow parking with a neighboring lot, or offer valet during peak hours.</div>
            </div>

            <div className="insight-card ic-positive">
              <div className="icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M4 11h16a1 1 0 0 1 1 1c0 5-4 8-9 8s-9-3-9-8a1 1 0 0 1 1-1Z" stroke="var(--green)" strokeWidth="1.8" strokeLinejoin="round" />
                  <path d="M7 11c0-3 2-6 5-6s5 3 5 6" stroke="var(--green)" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </div>
              <div className="quote">ลูกค้าชอบรสชาติน้ำซุป</div>
              <div className="gloss">The soup broth is the most-praised item</div>
              <div className="action-label">Business action</div>
              <div className="action">Make the broth the hero of your menu and marketing — it's already winning.</div>
            </div>

            <div className="insight-card ic-negative">
              <div className="icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="9" stroke="var(--coral)" strokeWidth="1.8" />
                  <path d="M12 7v5l3.5 2" stroke="var(--coral)" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </div>
              <div className="quote">ลูกค้ารู้สึกว่ารอนาน</div>
              <div className="gloss">Wait time feels too long, especially at peak</div>
              <div className="action-label">Business action</div>
              <div className="action">Add a second cashier or order kiosk during lunch rush to cut queue time.</div>
            </div>

            <div className="insight-card ic-mixed">
              <div className="icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="9" stroke="#a56a0a" strokeWidth="1.8" />
                  <path d="M9 12h6M12 9v6" stroke="#a56a0a" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </div>
              <div className="quote">ลูกค้าให้ความสำคัญกับความคุ้มค่า</div>
              <div className="gloss">Value-for-money matters more than low price alone</div>
              <div className="action-label">Business action</div>
              <div className="action">Keep portions generous and visible — lead with value in menu design, not discounts.</div>
            </div>
          </div>

          <div className="closing-banner">
            NLP สามารถใช้จัดกลุ่มหัวข้อ วิเคราะห์ sentiment และเปลี่ยนข้อความรีวิวให้เป็น business insight ได้ — turning thousands of scattered review sentences into four clear, actionable priorities for this location.
          </div>
        </div>
      </div>
    </div>
  )
}
