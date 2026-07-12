import React, { useState } from 'react'
import Topbar from './Topbar'

const LAYERS = [
  { id: '1', key: 'area-analysis', title: 'Area Analysis', tag: 'Foot traffic, demographics, rent per square meter', color: 'blue', swatchColor: 'var(--blue)' },
  { id: '2', key: 'competitor-intelligence', title: 'Competitor Intelligence', tag: 'Who\'s already serving noodles nearby, and how well', color: 'coral', swatchColor: 'var(--coral)' },
  { id: '3', key: 'review-analytics', title: 'Review Analytics (NLP)', tag: 'What diners actually complain about, mined from reviews', color: 'navy', swatchColor: 'var(--navy)' },
  { id: '4', key: 'predictive-analytics', title: 'Predictive Analytics', tag: 'Forecast sales before you sign the lease', color: 'purple', swatchColor: 'var(--purple)' },
  { id: '5', key: 'feasibility', title: 'Feasibility', tag: 'Setup cost, breakeven point, margin check', color: 'green', swatchColor: 'var(--green)' },
  { id: '6', key: 'decision-support', title: 'Decision Support', tag: 'One score, one clear go / no-go recommendation', color: 'gold', swatchColor: 'var(--gold)' }
]

export default function IndexPage({ onNavigate, googleApiKey, onApiKeyChange }) {
  const [selectedLayer, setSelectedLayer] = useState(() => {
    try {
      const stored = localStorage.getItem('selectedLayer')
      return stored ? JSON.parse(stored) : null
    } catch (e) {
      return null
    }
  })

  const handleSelectLayer = (layerId, layerKey, layerTitle) => {
    const layer = { id: layerId, name: layerTitle }
    setSelectedLayer(layer)
    try {
      localStorage.setItem('selectedLayer', JSON.stringify(layer))
    } catch (e) {}

    // Brief delay for transition feedback like the original HTML script
    setTimeout(() => {
      onNavigate(layerKey)
    }, 160)
  }

  return (
    <div className="page">
      <div className="card">
        <Topbar 
          onNavigate={onNavigate} 
          showBackLink={false} 
          apiKey={googleApiKey} 
          onApiKeyChange={onApiKeyChange} 
        />

        {/* Headline */}
        <div className="headline-row">
          <h1>Beef Noodle Shop Location Analysis</h1>
          <p>Before you sign a lease, know if the bowl sells. We score any address across six layers of data.</p>
        </div>

        {/* Split Content */}
        <div className="split">
          {/* LEFT: Tiles list */}
          <div className="left">
            <div className="eyebrow">Get started with the study</div>
            <h2>Which layer do you want to open first?</h2>

            <div className="search-row">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2" />
                <path d="M21 21l-4.3-4.3" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              </svg>
              <input type="text" placeholder="Search a district, street, or address" />
              <button type="button">Search</button>
            </div>

            <div className="tile-grid" id="tileGrid">
              {LAYERS.map(l => (
                <button
                  key={l.id}
                  className={`tile tile-${l.color} ${selectedLayer && selectedLayer.id === l.id ? 'is-selected' : ''}`}
                  onClick={() => handleSelectLayer(l.id, l.key, l.title)}
                >
                  <span className="num">0{l.id}</span>
                  <span className="check">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M5 12l5 5L19 7" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                  </span>
                  <span>
                    <span className="title">{l.title}</span>
                    <span className="tag">{l.tag}</span>
                  </span>
                </button>
              ))}
            </div>

            <div className="tap-hint" id="tapHint">Tap a layer to open it</div>
          </div>

          {/* RIGHT: Bowl stacked graphic */}
          <div className="right">
            <h3>We analyze in six layers.</h3>
            <p className="sub">Like a real bowl, the answer is built up one layer at a time. Every location gets stacked through all six before we give you a verdict.</p>

            <div className="bowl" id="bowlDiagram">
              {LAYERS.map(l => (
                <div
                  key={l.id}
                  className={`bowl-row ${selectedLayer && selectedLayer.id === l.id ? 'is-active' : ''}`}
                  onClick={() => handleSelectLayer(l.id, l.key, l.title)}
                >
                  <span className="bowl-idx">0{l.id}</span>
                  <span className="swatch" style={{ background: l.swatchColor }}></span>
                  <span className="bowl-label">{l.title}</span>
                </div>
              ))}
            </div>

            <div className="layer-list">
              <div className="layer-item">
                <span className="dot" style={{ background: 'var(--blue)' }}></span>
                <div>
                  <h4>Area Analysis</h4>
                  <p>Population density, income, foot traffic, and rent benchmarks for the block.</p>
                </div>
              </div>
              <div className="layer-item">
                <span className="dot" style={{ background: 'var(--coral)' }}></span>
                <div>
                  <h4>Competitor Intelligence</h4>
                  <p>Every noodle shop within range, mapped by rating, price, and menu overlap.</p>
                </div>
              </div>
              <div className="layer-item">
                <span className="dot" style={{ background: 'var(--navy)' }}></span>
                <div>
                  <h4>Review Analytics (NLP)</h4>
                  <p>Common complaints and praise pulled from thousands of local reviews.</p>
                </div>
              </div>
              <div className="layer-item">
                <span className="dot" style={{ background: 'var(--purple)' }}></span>
                <div>
                  <h4>Predictive Analytics</h4>
                  <p>A sales forecast modeled on comparable openings nearby.</p>
                </div>
              </div>
              <div className="layer-item">
                <span className="dot" style={{ background: 'var(--green)' }}></span>
                <div>
                  <h4>Feasibility</h4>
                  <p>Build-out cost, breakeven timeline, and margin under real rent.</p>
                </div>
              </div>
              <div className="layer-item" style={{ borderBottom: 'none' }}>
                <span className="dot" style={{ background: 'var(--gold)' }}></span>
                <div>
                  <h4>Decision Support</h4>
                  <p>Everything above, reduced to one score and one recommendation.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
