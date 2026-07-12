import React from 'react'

export default function PageFade({ isActive }) {
  return (
    <div id="pageFade" className={isActive ? 'is-active' : ''}>
      <div className="pf-mark">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M4 11h16a1 1 0 0 1 1 1c0 5-4 8-9 8s-9-3-9-8a1 1 0 0 1 1-1Z" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M7 11c0-3 2-6 5-6s5 3 5 6" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>
        </svg>
      </div>
    </div>
  )
}
