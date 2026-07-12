import React, { useEffect, useRef, useState, useMemo } from 'react'
import L from 'leaflet'
import Topbar from './Topbar'

const colors = { high: '#2FA97E', competitor: '#FF6B4A', gap: '#7C6FE0', recommend: '#3E63FF' }
const labels = {
  high: 'พื้นที่ลูกค้าสูง',
  competitor: 'จุดคู่แข่ง',
  gap: 'พื้นที่ว่างทางการตลาด',
  recommend: 'จุดแนะนำสำหรับเปิดร้าน'
}

const points = [
  { group: 'recommend', name: 'สยาม–ราชเทวี', lat: 13.7466, lng: 100.5330, info: 'คะแนนรวมสูงสุดในโซน — เดินเท้าหนาแน่น ใกล้ออฟฟิศและ BTS' },
  { group: 'high', name: 'อโศก', lat: 13.7368, lng: 100.5602, info: 'พนักงานออฟฟิศหนาแน่นช่วงเที่ยง กำลังซื้อสูง' },
  { group: 'high', name: 'ประตูน้ำ', lat: 13.7524, lng: 100.5406, info: 'ผู้คนพลุกพล่านตลอดวัน ใกล้แหล่งช้อปปิ้ง' },
  { group: 'competitor', name: 'ทองหล่อ ซ.10', lat: 13.7305, lng: 100.5813, info: 'ร้านก๋วยเตี๋ยวเนื้อ 3 ร้านในระยะ 300 ม. คะแนนเฉลี่ย 4.2' },
  { group: 'competitor', name: 'สีลม ซ.4', lat: 13.7256, lng: 100.5300, info: 'คู่แข่งรายใหญ่ 1 ราย เปิดมากว่า 10 ปี' },
  { group: 'gap', name: 'อารีย์เหนือ', lat: 13.7793, lng: 100.5448, info: 'ความหนาแน่นสูงแต่ยังไม่มีร้านก๋วยเตี๋ยวเนื้อในระยะ 500 ม.' },
  { group: 'gap', name: 'สาทรใต้', lat: 13.7145, lng: 100.5296, info: 'คอนโดใหม่จำนวนมาก ยังไม่มีร้านอาหารเช้า-เที่ยงรองรับ' }
]

const INITIAL_AREAS = [
  { rank: 1, area: 'Area A', score: 85, competitor: 'Medium', sales: 'High' },
  { rank: 2, area: 'Area B', score: 78, competitor: 'Low', sales: 'Medium' },
  { rank: 3, area: 'Area C', score: 72, competitor: 'High', sales: 'High' }
]

const LEVEL_RANK = { Low: 1, Medium: 2, High: 3 }

function pinIcon(color) {
  return L.divIcon({
    className: '',
    html: `<div style="width:22px;height:22px;border-radius:50% 50% 50% 0;background:${color};transform:rotate(-45deg);border:2px solid #fff;box-shadow:0 3px 8px rgba(20,22,43,0.3);"></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 22],
    popupAnchor: [0, -20]
  })
}

export default function OnePageResult({ onNavigate, googleApiKey, onApiKeyChange }) {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const layersRef = useRef({})

  const googleMapRef = useRef(null)
  const googleMapInstanceRef = useRef(null)
  const googleMarkersRef = useRef([])

  const [isGoogleLoaded, setIsGoogleLoaded] = useState(false)
  const [activeSection, setActiveSection] = useState('out1')

  const [visibleGroups, setVisibleGroups] = useState({
    high: true,
    competitor: true,
    gap: true,
    recommend: true
  })

  // Table sorting states
  const [sortKey, setSortKey] = useState('rank')
  const [sortDir, setSortDir] = useState(1) // 1 for asc, -1 for desc

  // 1. Dynamic Script Loader for Google Maps API
  useEffect(() => {
    if (!googleApiKey || googleApiKey === 'YOUR_GOOGLE_API_KEY_HERE') {
      setIsGoogleLoaded(false)
      return
    }

    const scriptId = 'google-maps-script'
    let script = document.getElementById(scriptId)

    if (script) {
      if (script.src.includes(`key=${googleApiKey}`)) {
        if (window.google && window.google.maps) {
          setIsGoogleLoaded(true)
          return
        }
      } else {
        script.remove()
        script = null
        if (window.google) window.google = undefined
        setIsGoogleLoaded(false)
      }
    }

    if (!script) {
      script = document.createElement('script')
      script.id = scriptId
      script.src = `https://maps.googleapis.com/maps/api/js?key=${googleApiKey}&libraries=places`
      script.async = true
      script.defer = true
      script.onload = () => {
        setIsGoogleLoaded(true)
      }
      script.onerror = () => {
        setIsGoogleLoaded(false)
      }
      document.head.appendChild(script)
    }
  }, [googleApiKey])

  // 2. Leaflet Map setup (Fallback when Google is not active)
  useEffect(() => {
    if (isGoogleLoaded) return // Skip Leaflet setup if Google is active

    if (!mapInstanceRef.current && mapRef.current) {
      const map = L.map(mapRef.current, { scrollWheelZoom: false }).setView([13.7440, 100.5390], 14)
      mapInstanceRef.current = map

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map)

      const highGroup = L.layerGroup()
      const competitorGroup = L.layerGroup()
      const gapGroup = L.layerGroup()
      const recommendGroup = L.layerGroup()

      layersRef.current = {
        high: highGroup,
        competitor: competitorGroup,
        gap: gapGroup,
        recommend: recommendGroup
      }

      points.forEach(p => {
        const marker = L.marker([p.lat, p.lng], { icon: pinIcon(colors[p.group]) })
        marker.bindPopup(
          `<div class="popup-title">${p.name}</div>` +
          `<span class="popup-tag" style="background:${colors[p.group]}22;color:${colors[p.group]}">${labels[p.group]}</span>` +
          `<div class="popup-desc">${p.info}</div>`
        )
        marker.addTo(layersRef.current[p.group])
      })

      Object.values(layersRef.current).forEach(g => g.addTo(map))

      setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize()
        }
      }, 100)
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [isGoogleLoaded])

  // Sync visible Leaflet layers
  useEffect(() => {
    const map = mapInstanceRef.current
    if (map && !isGoogleLoaded) {
      Object.entries(visibleGroups).forEach(([group, isVisible]) => {
        const layer = layersRef.current[group]
        if (layer) {
          if (isVisible) {
            if (!map.hasLayer(layer)) map.addLayer(layer)
          } else {
            if (map.hasLayer(layer)) map.removeLayer(layer)
          }
        }
      })
    }
  }, [visibleGroups, isGoogleLoaded])

  // 3. Google Map setup
  useEffect(() => {
    if (!isGoogleLoaded || !googleMapRef.current) return

    const center = { lat: 13.7440, lng: 100.5390 }
    const map = new window.google.maps.Map(googleMapRef.current, {
      center: center,
      zoom: 14,
      scrollwheel: false
    })
    googleMapInstanceRef.current = map

    plotGoogleMarkers(points)

    return () => {
      clearGoogleMarkers()
      googleMapInstanceRef.current = null
    }
  }, [isGoogleLoaded])

  // Sync visible Google layers
  useEffect(() => {
    if (isGoogleLoaded && googleMarkersRef.current) {
      googleMarkersRef.current.forEach(m => {
        const isVisible = visibleGroups[m.customGroup]
        m.setMap(isVisible ? googleMapInstanceRef.current : null)
      })
    }
  }, [visibleGroups, isGoogleLoaded])

  const clearGoogleMarkers = () => {
    if (googleMarkersRef.current) {
      googleMarkersRef.current.forEach(m => m.setMap(null))
      googleMarkersRef.current = []
    }
  }

  const plotGoogleMarkers = (markersList) => {
    clearGoogleMarkers()
    if (!googleMapInstanceRef.current) return

    const bounds = new window.google.maps.LatLngBounds()

    markersList.forEach(p => {
      const position = { lat: p.lat, lng: p.lng }
      
      const marker = new window.google.maps.Marker({
        position: position,
        map: googleMapInstanceRef.current,
        title: p.name,
        icon: {
          path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
          fillColor: colors[p.group],
          fillOpacity: 1,
          strokeColor: '#FFFFFF',
          strokeWeight: 2,
          scale: 1.3,
          anchor: new window.google.maps.Point(12, 21)
        }
      })
      marker.customGroup = p.group

      const infowindow = new window.google.maps.InfoWindow({
        content: `
          <div style="font-family:sans-serif;padding:2px;">
            <div style="font-weight:700;font-size:13px;margin-bottom:3px;">${p.name}</div>
            <span style="display:inline-block;font-size:10px;font-weight:700;padding:2px 8px;border-radius:999px;margin-bottom:6px;background:${colors[p.group]}22;color:${colors[p.group]}">${labels[p.group]}</span>
            <div style="font-size:12px;color:#6b6f80;">${p.info}</div>
          </div>
        `
      })

      marker.addListener('click', () => {
        infowindow.open(googleMapInstanceRef.current, marker)
      })

      googleMarkersRef.current.push(marker)
      bounds.extend(position)
    })

    if (markersList.length > 0 && googleMapInstanceRef.current) {
      googleMapInstanceRef.current.fitBounds(bounds)
    }
  }

  // 4. Rankings table sort handler
  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir(prev => prev * -1)
    } else {
      setSortKey(key)
      setSortDir(1)
    }
  }

  const sortedAreas = useMemo(() => {
    return [...INITIAL_AREAS].sort((a, b) => {
      let valA = a[sortKey]
      let valB = b[sortKey]

      if (sortKey === 'competitor' || sortKey === 'sales') {
        valA = LEVEL_RANK[valA]
        valB = LEVEL_RANK[valB]
      }

      if (valA < valB) return -1 * sortDir
      if (valA > valB) return 1 * sortDir
      return 0
    })
  }, [sortKey, sortDir])

  const getSortArrow = (key) => {
    if (sortKey !== key) return '↕'
    return sortDir === 1 ? '↑' : '↓'
  }

  const toggleGroup = (group) => {
    setVisibleGroups(prev => ({ ...prev, [group]: !prev[group] }))
  }

  const levelBadge = (level, invert = false) => {
    let cls = ''
    if (level === 'Low') {
      cls = invert ? 'lvl-high' : 'lvl-low'
    } else if (level === 'High') {
      cls = invert ? 'lvl-low' : 'lvl-high'
    } else {
      cls = 'lvl-medium'
    }
    return <span className={`level-badge ${cls}`}>{level}</span>
  }

  // ScrollSpy quick navigation Intersection Observer
  useEffect(() => {
    const sections = ['out1', 'out2', 'out3', 'out4']
    const observerOptions = {
      root: null,
      rootMargin: '-20% 0px -60% 0px',
      threshold: 0
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id)
        }
      })
    }, observerOptions)

    sections.forEach(id => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => {
      sections.forEach(id => {
        const el = document.getElementById(id)
        if (el) observer.unobserve(el)
      })
    }
  }, [])

  const handleQuickNav = (e, id) => {
    e.preventDefault()
    const target = document.getElementById(id)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' })
      setActiveSection(id)
    }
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
          <h1>Everything on one page</h1>
          <p className="sub">This dashboard combines all layers in one scrollable page — ranking, map visualization, reviews breakdown, and financials.</p>
          
          <div className="quicknav">
            <a
              href="#out1"
              className={`qn-btn ${activeSection === 'out1' ? 'is-active' : ''}`}
              onClick={(e) => handleQuickNav(e, 'out1')}
            >
              <span className="qn-dot" style={{ background: 'var(--blue)' }}></span>
              01 Location Ranking
            </a>
            <a
              href="#out2"
              className={`qn-btn ${activeSection === 'out2' ? 'is-active' : ''}`}
              onClick={(e) => handleQuickNav(e, 'out2')}
            >
              <span className="qn-dot" style={{ background: 'var(--green)' }}></span>
              02 Map View
            </a>
            <a
              href="#out3"
              className={`qn-btn ${activeSection === 'out3' ? 'is-active' : ''}`}
              onClick={(e) => handleQuickNav(e, 'out3')}
            >
              <span className="qn-dot" style={{ background: 'var(--navy)' }}></span>
              03 Review Insights
            </a>
            <a
              href="#out4"
              className={`qn-btn ${activeSection === 'out4' ? 'is-active' : ''}`}
              onClick={(e) => handleQuickNav(e, 'out4')}
            >
              <span className="qn-dot" style={{ background: 'var(--gold)' }}></span>
              04 Financial Results
            </a>
          </div>
        </div>

        {/* Output 1: Rankings */}
        <div className="section scroll-margin" id="out1">
          <div className="section-head">
            <span className="s-num" style={{ background: 'var(--blue)' }}>1</span>
            <h2>Location Ranking</h2>
          </div>
          <p className="section-intro">Scored based on density, demographics, competitor distance, and sentiment. Click column titles to sort.</p>

          <table className="rank-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('rank')} className={sortKey === 'rank' ? 'sorted' : ''}>Rank <span className="arrow">{getSortArrow('rank')}</span></th>
                <th onClick={() => handleSort('area')} className={sortKey === 'area' ? 'sorted' : ''}>Area <span className="arrow">{getSortArrow('area')}</span></th>
                <th onClick={() => handleSort('score')} className={sortKey === 'score' ? 'sorted' : ''}>Potential Score <span className="arrow">{getSortArrow('score')}</span></th>
                <th onClick={() => handleSort('competitor')} className={sortKey === 'competitor' ? 'sorted' : ''}>Competitor Density <span className="arrow">{getSortArrow('competitor')}</span></th>
                <th onClick={() => handleSort('sales')} className={sortKey === 'sales' ? 'sorted' : ''}>Expected Sales <span className="arrow">{getSortArrow('sales')}</span></th>
              </tr>
            </thead>
            <tbody>
              {sortedAreas.map(a => (
                <tr key={a.area} className={a.rank === 1 ? 'rank-1' : ''}>
                  <td>
                    <span className="rank-badge">{a.rank}</span>
                  </td>
                  <td className="area-name">{a.area}</td>
                  <td>
                    <div className="score-cell">
                      <div className="score-bar">
                        <span style={{ width: `${a.score}%` }}></span>
                      </div>
                      <span>{a.score}/100</span>
                    </div>
                  </td>
                  <td>{levelBadge(a.competitor, true)}</td>
                  <td>{levelBadge(a.sales, false)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Output 2: Map */}
        <div className="section scroll-margin" id="out2">
          <div className="section-head">
            <span className="s-num" style={{ background: 'var(--green)' }}>2</span>
            <h2>Map</h2>
          </div>
          <p className="section-intro">Where the customers, competitors, and the open opportunity actually sit — click a legend chip to filter, click a pin for details.</p>

          <div className="map-legend" id="legend2">
            {Object.keys(visibleGroups).map(group => (
              <div
                key={group}
                className={`legend-chip ${!visibleGroups[group] ? 'is-off' : ''}`}
                onClick={() => toggleGroup(group)}
              >
                <span className="dot" style={{ background: colors[group] }}></span>
                {labels[group]}
              </div>
            ))}
          </div>

          {isGoogleLoaded ? (
            <div className="google-map-wrapper" ref={googleMapRef}></div>
          ) : (
            <div id="resultMap" ref={mapRef}></div>
          )}
        </div>

        {/* Output 3: Review Insight */}
        <div className="section scroll-margin" id="out3">
          <div className="section-head">
            <span className="s-num" style={{ background: 'var(--navy)' }}>3</span>
            <h2>Review Insight</h2>
          </div>
          <p className="section-intro">What customers keep saying, mined from nearby reviews.</p>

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

        {/* Output 4: Financial Result */}
        <div className="section scroll-margin" id="out4" style={{ borderBottom: 'none' }}>
          <div className="section-head">
            <span className="s-num" style={{ background: 'var(--gold)' }}>4</span>
            <h2>Financial Result</h2>
          </div>
          <p className="section-intro">The numbers behind the top-ranked location, at a glance.</p>

          <div className="fin-grid">
            <div className="fin-card">
              <div className="fc-icon">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
                  <path d="M3 12h4l3-8 4 16 3-8h4" stroke="var(--green-dark)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="fc-label">Expected monthly sales</div>
              <div className="fc-val">฿146,832</div>
            </div>
            <div className="fin-card">
              <div className="fc-icon">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
                  <path d="M12 3v18M17 7.5c0-1.9-2.2-3.5-5-3.5S7 5.6 7 7.5 9.2 11 12 11s5 1.6 5 3.5-2.2 3.5-5 3.5-5-1.6-5-3.5" stroke="var(--green-dark)" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </div>
              <div className="fc-label">Expected monthly profit</div>
              <div className="fc-val">฿47,741</div>
            </div>
            <div className="fin-card">
              <div className="fc-icon">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="9" stroke="var(--green-dark)" strokeWidth="1.8" />
                  <path d="M12 7v5l3.5 2" stroke="var(--green-dark)" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </div>
              <div className="fc-label">Break-even period</div>
              <div className="fc-val">7.3 months</div>
            </div>
            <div className="fin-card">
              <div className="fc-icon">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
                  <path d="M4 17l5-5 4 4 7-8" stroke="var(--green-dark)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M15 8h5v5" stroke="var(--green-dark)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="fc-label">ROI (annual)</div>
              <div className="fc-val">164%</div>
            </div>
          </div>
        </div>

        <div className="bottom-cta">
          <p>Want the single recommendation behind these four outputs — not just the numbers?</p>
          <a
            href="#decision-support"
            className="btn-dark"
            onClick={(e) => { e.preventDefault(); onNavigate('decision-support'); }}
          >
            See the Recommendation →
          </a>
        </div>
      </div>
    </div>
  )
}
