import React, { useState } from 'react'

export default function Topbar({ onNavigate, showBackLink, apiKey, onApiKeyChange }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="topbar">
      <div className="brand" onClick={() => onNavigate('index')} style={{ cursor: 'pointer' }}>
        <div className="brand-mark">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M4 11h16a1 1 0 0 1 1 1c0 5-4 8-9 8s-9-3-9-8a1 1 0 0 1 1-1Z" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round"/>
            <path d="M7 11c0-3 2-6 5-6s5 3 5 6" stroke="#fff" strokeWidth="1.6" strokeLinecap="round"/>
            <path d="M9 8c.5-1 .5-2 0-3M12 7c.5-1.2.5-2.3 0-3.4M15 8c.5-1 .5-2 0-3" stroke="#fff" strokeWidth="1.3" strokeLinecap="round"/>
          </svg>
        </div>
        <div className="brand-name">Broth&amp;Data<span>Location Intelligence</span></div>
      </div>
      
      <div className="topbar-actions">
        <button 
          className={`btn-settings ${isOpen ? 'is-active' : ''}`}
          onClick={() => setIsOpen(!isOpen)}
          title="Google Maps API Settings"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
        </button>
        
        {isOpen && (
          <div className="settings-dropdown">
            <h4>Google API Settings</h4>
            <p>Enter a Google Maps API key to load live maps, address searches, and nearby places.</p>
            <input
              type="password"
              placeholder="Paste AIzaSy... API key"
              value={apiKey || ''}
              onChange={(e) => onApiKeyChange(e.target.value)}
            />
            <button onClick={() => setIsOpen(false)}>Close</button>
          </div>
        )}

        {showBackLink ? (
          <a href="#index" className="back-link" onClick={(e) => { e.preventDefault(); onNavigate('index'); }}>
            ← Back to layers
          </a>
        ) : (
          <button className="btn-pill" id="startAnalysisBtn" onClick={() => onNavigate('onepage-result')}>
            OnePage Result
          </button>
        )}
      </div>
    </div>
  )
}
