import React, { useState, useMemo } from 'react'
import Topbar from './Topbar'

const INITIAL_COMPETITORS = [
  { name: 'เจ๊หมวยเนื้อตุ๋น', rating: 4.6, reviews: 1200, popularity: 92, distance: 180 },
  { name: 'ป้าแดงก๋วยเตี๋ยวเนื้อ', rating: 4.3, reviews: 850, popularity: 78, distance: 320 },
  { name: 'บ้านเนื้อสด', rating: 4.0, reviews: 210, popularity: 55, distance: 410 },
  { name: 'ก๋วยเตี๋ยวเนื้อลุงสมชาย', rating: 3.8, reviews: 95, popularity: 40, distance: 560 },
  { name: 'เนื้อตุ๋นยกน้ำ (ร้านใหม่)', rating: 4.4, reviews: 60, popularity: 35, distance: 240 },
  { name: 'เนื้อนุ่มริมทาง', rating: 4.1, reviews: 430, popularity: 60, distance: 490 }
]

function calculateScore(rating, reviews, popularity) {
  const r = rating / 5
  const rv = Math.min(reviews, 2000) / 2000
  const p = popularity / 100
  return r * rv * p * 100
}

export default function CompetitorIntelligence({ onNavigate, googleApiKey, onApiKeyChange }) {
  // Slider states
  const [rating, setRating] = useState(4.6)
  const [reviews, setReviews] = useState(1200)
  const [popularity, setPopularity] = useState(92)

  // Table sorting states
  const [sortKey, setSortKey] = useState('score')
  const [sortDir, setSortDir] = useState(-1) // -1 for desc, 1 for asc

  // Calculate live score
  const liveScore = useMemo(() => {
    return calculateScore(rating, reviews, popularity).toFixed(1)
  }, [rating, reviews, popularity])

  // Map competitors with their calculated scores
  const competitorsWithScores = useMemo(() => {
    return INITIAL_COMPETITORS.map(c => ({
      ...c,
      score: calculateScore(c.rating, c.reviews, c.popularity)
    }))
  }, [])

  // Sorted competitor list
  const sortedCompetitors = useMemo(() => {
    return [...competitorsWithScores].sort((a, b) => {
      const valA = a[sortKey]
      const valB = b[sortKey]
      if (valA < valB) return -1 * sortDir
      if (valA > valB) return 1 * sortDir
      return 0
    })
  }, [competitorsWithScores, sortKey, sortDir])

  const maxScore = useMemo(() => {
    return Math.max(...competitorsWithScores.map(c => c.score))
  }, [competitorsWithScores])

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir(prev => prev * -1)
    } else {
      setSortKey(key)
      setSortDir(-1)
    }
  }

  const getSortArrow = (key) => {
    if (sortKey !== key) return '↕'
    return sortDir === -1 ? '↓' : '↑'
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
            <span className="swatch" style={{ background: 'var(--coral)' }}></span>Layer 02 · Competitor Intelligence
          </div>
          <h1>Competitor Intelligence</h1>
          <div className="th-line">คำนวณ Competition Score จาก Rating × Review Count × Popularity</div>
          <p class="sub">Counting competitors isn't enough — a shop with 5 weak competitors nearby can be safer than one with a single dominant player. We score each competitor's strength, then roll it up into one index for the zone.</p>
          <div className="verdict">
            <span className="dot"></span>ระดับการแข่งขันโซนนี้: ปานกลาง — Moderate competition, one strong player nearby
          </div>
        </div>

        {/* Competition Score formula */}
        <div className="section">
          <div className="section-head">
            <h2>Competition Score</h2>
            <span className="hint">Per-competitor, multiplicative</span>
          </div>
          <p className="section-intro">Each competitor gets one score built by multiplying how good they are, how many people vouch for them, and how visible they are right now. A high score on all three compounds fast — that's the shop to watch.</p>

          <div className="formula-strip">
            <div className="fchip">
              <div className="fterm">Rating</div>
              <span className="flabel">0–5 stars</span>
            </div>
            <span className="fop">×</span>
            <div className="fchip">
              <div className="fterm">Review Count</div>
              <span className="flabel">total reviews</span>
            </div>
            <span className="fop">×</span>
            <div className="fchip">
              <div className="fterm">Popularity</div>
              <span className="flabel">0–100 index</span>
            </div>
            <div className="fresult">
              <div className="fterm" id="calcResult">{liveScore}</div>
              <span className="flabel">Score</span>
            </div>
          </div>

          <div className="calc-grid">
            <div className="calc-card">
              <div className="row-top">
                <h4>Rating</h4>
                <span className="live-val" id="ratingVal">{rating.toFixed(1)}</span>
              </div>
              <input
                type="range"
                id="ratingSlider"
                min="0"
                max="5"
                step="0.1"
                value={rating}
                onChange={(e) => setRating(parseFloat(e.target.value))}
              />
              <div className="range-labels"><span>0</span><span>5</span></div>
            </div>
            <div className="calc-card">
              <div className="row-top">
                <h4>Review Count</h4>
                <span className="live-val" id="reviewVal">{reviews.toLocaleString()}</span>
              </div>
              <input
                type="range"
                id="reviewSlider"
                min="0"
                max="2000"
                step="10"
                value={reviews}
                onChange={(e) => setReviews(parseInt(e.target.value, 10))}
              />
              <div className="range-labels"><span>0</span><span>2,000</span></div>
            </div>
            <div className="calc-card">
              <div className="row-top">
                <h4>Popularity</h4>
                <span className="live-val" id="popVal">{popularity}</span>
              </div>
              <input
                type="range"
                id="popSlider"
                min="0"
                max="100"
                step="1"
                value={popularity}
                onChange={(e) => setPopularity(parseInt(e.target.value, 10))}
              />
              <div className="range-labels"><span>0</span><span>100</span></div>
            </div>
          </div>
        </div>

        {/* Competitor Strength */}
        <div className="section">
          <div className="section-head">
            <h2>Competitor Strength</h2>
            <span className="hint">Zone-wide index</span>
          </div>
          <p className="section-intro">= Number of competitors + Rating + Review count + Popularity — each normalized to 0–100, then combined into one index for the whole zone. This is what tells you whether the competition is crowded, strong, or both.</p>

          <div className="strength-wrap">
            <div className="gauge-ring">
              <svg width="200" height="200" viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="86" fill="none" stroke="var(--line)" stroke-width="16" />
                <circle
                  cx="100"
                  cy="100"
                  r="86"
                  fill="none"
                  stroke="var(--coral)"
                  stroke-width="16"
                  strokeDasharray="540.4"
                  strokeDashoffset="216"
                  strokeLinecap="round"
                />
              </svg>
              <div className="gauge-center">
                <div className="num">60</div>
                <div className="lbl">Strength Index<br />/ 100</div>
              </div>
            </div>

            <div className="strength-bars">
              <div className="strength-bar-row">
                <span className="lbl">Number of competitors</span>
                <div className="track"><span style={{ width: '60%', background: 'var(--coral)' }}></span></div>
                <span className="pct">60</span>
              </div>
              <div className="strength-bar-row">
                <span className="lbl">Rating (avg)</span>
                <div className="track"><span style={{ width: '82%', background: 'var(--blue)' }}></span></div>
                <span className="pct">82</span>
              </div>
              <div className="strength-bar-row">
                <span className="lbl">Review count (avg)</span>
                <div className="track"><span style={{ width: '49%', background: 'var(--purple)' }}></span></div>
                <span className="pct">49</span>
              </div>
              <div className="strength-bar-row">
                <span className="lbl">Popularity (avg)</span>
                <div className="track"><span style={{ width: '50%', background: 'var(--gold)' }}></span></div>
                <span className="pct">50</span>
              </div>
            </div>
          </div>
        </div>

        {/* Competitor table */}
        <div className="section" style={{ borderBottom: 'none' }}>
          <div className="section-head">
            <h2>Competitors in range</h2>
            <span className="hint">Click a column to sort</span>
          </div>
          <p className="section-intro">Six shops within 600m, ranked by Competition Score. Notice how low review counts pull scores down even with a decent rating — a new shop isn't automatically "safe" competition.</p>

          <table className="comp-table" id="compTable">
            <thead>
              <tr>
                <th onClick={() => handleSort('name')} className={sortKey === 'name' ? 'sorted' : ''}>
                  Name <span className="arrow">{getSortArrow('name')}</span>
                </th>
                <th onClick={() => handleSort('rating')} className={sortKey === 'rating' ? 'sorted' : ''}>
                  Rating <span className="arrow">{getSortArrow('rating')}</span>
                </th>
                <th onClick={() => handleSort('reviews')} className={sortKey === 'reviews' ? 'sorted' : ''}>
                  Reviews <span className="arrow">{getSortArrow('reviews')}</span>
                </th>
                <th onClick={() => handleSort('popularity')} className={sortKey === 'popularity' ? 'sorted' : ''}>
                  Popularity <span className="arrow">{getSortArrow('popularity')}</span>
                </th>
                <th onClick={() => handleSort('distance')} className={sortKey === 'distance' ? 'sorted' : ''}>
                  Distance <span className="arrow">{getSortArrow('distance')}</span>
                </th>
                <th onClick={() => handleSort('score')} className={sortKey === 'score' ? 'sorted' : ''}>
                  Score <span className="arrow">{getSortArrow('score')}</span>
                </th>
              </tr>
            </thead>
            <tbody id="compBody">
              {sortedCompetitors.map((c, i) => {
                const isTopRow = i === 0 && sortKey === 'score' && sortDir === -1
                return (
                  <tr key={c.name} className={isTopRow ? 'top-row' : ''}>
                    <td className="name">
                      {isTopRow && <span className="rank">1</span>}
                      {c.name}
                    </td>
                    <td>{c.rating.toFixed(1)} ★</td>
                    <td>{c.reviews.toLocaleString()}</td>
                    <td>{c.popularity}</td>
                    <td>{c.distance} m</td>
                    <td>
                      <div className="score-bar-wrap">
                        <div className="score-bar">
                          <span style={{ width: `${((c.score / maxScore) * 100).toFixed(0)}%` }}></span>
                        </div>
                        <span className="score-val">{c.score.toFixed(1)}</span>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
