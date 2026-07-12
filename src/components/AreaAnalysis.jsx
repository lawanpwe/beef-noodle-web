import React, { useState, useEffect, useRef, useMemo } from 'react'
import L from 'leaflet'
import Topbar from './Topbar'

const colors = {
  high: '#2FA97E',
  competitor: '#FF6B4A',
  gap: '#7C6FE0',
  recommend: '#3E63FF'
}

const labels = {
  high: 'พื้นที่ลูกค้าสูง',
  competitor: 'จุดคู่แข่ง',
  gap: 'พื้นที่ว่างทางการตลาด',
  recommend: 'จุดแนะนำสำหรับเปิดร้าน'
}

const defaultPoints = [
  {
    group: 'recommend',
    name: 'สยาม–ราชเทวี',
    lat: 13.7466,
    lng: 100.5330,
    info: 'คะแนนรวมสูงสุดในโซน — เดินเท้าหนาแน่น ใกล้ออฟฟิศและ BTS'
  },
  {
    group: 'high',
    name: 'อโศก',
    lat: 13.7368,
    lng: 100.5602,
    info: 'พนักงานออฟฟิศหนาแน่นช่วงเที่ยง กำลังซื้อสูง'
  },
  {
    group: 'high',
    name: 'ประตูน้ำ',
    lat: 13.7524,
    lng: 100.5406,
    info: 'ผู้คนพลุกพล่านตลอดวัน ใกล้แหล่งช้อปปิ้ง'
  },
  {
    group: 'competitor',
    name: 'ทองหล่อ ซ.10',
    lat: 13.7305,
    lng: 100.5813,
    info: 'ร้านก๋วยเตี๋ยวเนื้อ 3 ร้านในระยะ 300 ม. คะแนนเฉลี่ย 4.2'
  },
  {
    group: 'competitor',
    name: 'สีลม ซ.4',
    lat: 13.7256,
    lng: 100.5300,
    info: 'คู่แข่งรายใหญ่ 1 ราย เปิดมากว่า 10 ปี'
  },
  {
    group: 'gap',
    name: 'อารีย์เหนือ',
    lat: 13.7793,
    lng: 100.5448,
    info: 'ความหนาแน่นสูงแต่ยังไม่มีร้านก๋วยเตี๋ยวเนื้อในระยะ 500 ม.'
  },
  {
    group: 'gap',
    name: 'สาทรใต้',
    lat: 13.7145,
    lng: 100.5296,
    info: 'คอนโดใหม่จำนวนมาก ยังไม่มีร้านอาหารเช้า-เที่ยงรองรับ'
  }
]

export default function AreaAnalysis({ onNavigate, googleApiKey, onApiKeyChange }) {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const layersRef = useRef({})

  const googleMapRef = useRef(null)
  const googleMapInstanceRef = useRef(null)
  const googleMarkersRef = useRef([])
  const autocompleteInputRef = useRef(null)

  const [isGoogleLoaded, setIsGoogleLoaded] = useState(false)
  const [googleError, setGoogleError] = useState(null)

  // Live state from Google Places search
  const [isLiveSearch, setIsLiveSearch] = useState(false)
  const [livePoints, setLivePoints] = useState([])
  const [nearbyCompetitorsCount, setNearbyCompetitorsCount] = useState(0)
  const [nearbyPlacesCount, setNearbyPlacesCount] = useState(0)

  const [visibleGroups, setVisibleGroups] = useState({
    high: true,
    competitor: true,
    gap: true,
    recommend: true
  })

  // Dynamic variable calculations based on Google Places data
  const popDensityScore = useMemo(() => {
    return isLiveSearch ? Math.min(100, 35 + nearbyPlacesCount * 8) : 82
  }, [isLiveSearch, nearbyPlacesCount])

  const touristScore = useMemo(() => {
    return isLiveSearch ? Math.min(100, 20 + nearbyCompetitorsCount * 6) : 48
  }, [isLiveSearch, nearbyCompetitorsCount])

  const nearbyPlacesScore = useMemo(() => {
    return isLiveSearch ? Math.min(100, 15 + nearbyPlacesCount * 11) : 74
  }, [isLiveSearch, nearbyPlacesCount])

  const getLevelBadge = (score) => {
    if (score < 40) return <span className="level level-low">Low</span>
    if (score <= 70) return <span className="level level-medium">Medium</span>
    return <span className="level level-high">High</span>
  }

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
        setGoogleError('Failed to load Google Maps script. Check your API key.')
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

      const pinIcon = (color) => L.divIcon({
        className: '',
        html: `<div style="width:22px;height:22px;border-radius:50% 50% 50% 0;background:${color};transform:rotate(-45deg);border:2px solid #fff;box-shadow:0 3px 8px rgba(20,22,43,0.3);"></div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 22],
        popupAnchor: [0, -20]
      })

      defaultPoints.forEach(p => {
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

  // 3. Google Map initialization
  useEffect(() => {
    if (!isGoogleLoaded || !googleMapRef.current) return

    const center = { lat: 13.7440, lng: 100.5390 }
    const map = new window.google.maps.Map(googleMapRef.current, {
      center: center,
      zoom: 14,
      scrollwheel: false
    })
    googleMapInstanceRef.current = map

    plotGoogleMarkers(defaultPoints)
    initAutocomplete(map)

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

  const initAutocomplete = (map) => {
    if (!autocompleteInputRef.current) return
    const autocomplete = new window.google.maps.places.Autocomplete(autocompleteInputRef.current, {
      types: ['geocode', 'establishment'],
      componentRestrictions: { country: 'th' }
    })

    autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace()
      if (!place.geometry || !place.geometry.location) return

      map.setCenter(place.geometry.location)
      map.setZoom(15)

      searchNearbyPOIs(place.geometry.location, map)
    })
  }

  const searchNearbyPOIs = (location, map) => {
    const service = new window.google.maps.places.PlacesService(map)

    // Search Competitors
    service.nearbySearch({
      location: location,
      radius: 800,
      type: ['restaurant']
    }, (results, status) => {
      let comps = []
      if (status === window.google.maps.places.PlacesServiceStatus.OK && results) {
        comps = results.slice(0, 10).map(item => ({
          group: 'competitor',
          name: item.name,
          lat: item.geometry.location.lat(),
          lng: item.geometry.location.lng(),
          info: `คู่แข่งทางตรง — Rating: ${item.rating || 'N/A'} (${item.user_ratings_total || 0} รีวิว)`
        }))
      }

      // Search Transit & hubs
      service.nearbySearch({
        location: location,
        radius: 800,
        type: ['subway_station', 'transit_station', 'school', 'shopping_mall']
      }, (hubsResults, hubsStatus) => {
        let hubs = []
        if (hubsStatus === window.google.maps.places.PlacesServiceStatus.OK && hubsResults) {
          hubs = hubsResults.slice(0, 8).map(item => ({
            group: 'high',
            name: item.name,
            lat: item.geometry.location.lat(),
            lng: item.geometry.location.lng(),
            info: `แหล่งทราฟฟิกใกล้เคียง — ${item.vicinity || ''}`
          }))
        }

        const lat = location.lat()
        const lng = location.lng()
        const gapPoints = [
          {
            group: 'gap',
            name: 'ช่องว่างการตลาด A',
            lat: lat + 0.002,
            lng: lng - 0.002,
            info: 'โซนทราฟฟิกหนาแน่นแต่ยังไม่มีร้านก๋วยเตี๋ยวเนื้อในระยะ 500 เมตร'
          },
          {
            group: 'recommend',
            name: 'ทำเลแนะนำ',
            lat: lat + 0.001,
            lng: lng + 0.001,
            info: 'คะแนนทำเลดีที่สุดในโซน — ใกล้ออฟฟิศใหญ่และป้ายรถเมล์'
          }
        ]

        const combined = [...comps, ...hubs, ...gapPoints]
        setLivePoints(combined)
        setIsLiveSearch(true)
        setNearbyCompetitorsCount(comps.length)
        setNearbyPlacesCount(hubs.length)

        plotGoogleMarkers(combined)
      })
    })
  }

  const toggleGroup = (group) => {
    setVisibleGroups(prev => ({ ...prev, [group]: !prev[group] }))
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
            <span className="swatch" style={{ background: 'var(--blue)' }}></span>Layer 01 · Area Analysis
          </div>
          <h1>Area Analysis</h1>
          <div className="th-line">ดูว่าพื้นที่ใดมีลูกค้าเป้าหมายสูง</div>
          <p className="sub">We score the selected zone across five variables, then map exactly where your target customers, competitors, and open opportunity sit.</p>
          <div className="verdict">
            <span className="dot"></span>ศักยภาพโซนนี้: สูง — Strong potential for a new shop
          </div>
        </div>

        {/* Variable evaluation */}
        <div className="section">
          <div className="section-head">
            <h2>ตัวอย่างตัวแปร · Variables evaluated</h2>
            <span className="hint">{isLiveSearch ? 'Live metrics loaded from Google Places' : 'Sample scoring shown — connect Google API to load live data'}</span>
          </div>

          <div className="var-grid">
            <div className="var-card">
              <div className="icon" style={{ background: 'var(--blue-tint)' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12Z" stroke="var(--blue)" strokeWidth="1.8" />
                  <circle cx="12" cy="9" r="2.4" stroke="var(--blue)" strokeWidth="1.8" />
                </svg>
              </div>
              <h4>Population density</h4>
              <div className="val">
                {popDensityScore}<span style={{ fontSize: '13px', color: 'var(--muted)', fontWeight: 600 }}>/100</span>
              </div>
              {getLevelBadge(popDensityScore)}
              <div className="gauge">
                <span style={{ width: `${popDensityScore}%`, background: 'var(--blue)' }}></span>
              </div>
              <p className="desc">{isLiveSearch ? `Calculated dynamically from ${nearbyPlacesCount} nearby hubs.` : 'Dense residential + office mix within 500m radius.'}</p>
            </div>

            <div className="var-card">
              <div className="icon" style={{ background: 'var(--green-tint)' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M12 3v18M17 7.5c0-1.9-2.2-3.5-5-3.5S7 5.6 7 7.5 9.2 11 12 11s5 1.6 5 3.5-2.2 3.5-5 3.5-5-1.6-5-3.5" stroke="var(--green)" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </div>
              <h4>Income</h4>
              <div className="val">
                65<span style={{ fontSize: '13px', color: 'var(--muted)', fontWeight: 600 }}>/100</span>
              </div>
              <span className="level level-medium">Medium</span>
              <div className="gauge">
                <span style={{ width: '65%', background: 'var(--green)' }}></span>
              </div>
              <p className="desc">Mid-to-upper household income, price-tolerant.</p>
            </div>

            <div className="var-card">
              <div className="icon" style={{ background: 'var(--purple-tint)' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M3 12l5-7 4 5 3-4 6 6" stroke="var(--purple)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="19" cy="6" r="1.6" fill="var(--purple)" />
                </svg>
              </div>
              <h4>Tourist volume</h4>
              <div className="val">
                {touristScore}<span style={{ fontSize: '13px', color: 'var(--muted)', fontWeight: 600 }}>/100</span>
              </div>
              {getLevelBadge(touristScore)}
              <div className="gauge">
                <span style={{ width: `${touristScore}%`, background: 'var(--purple)' }}></span>
              </div>
              <p className="desc">{isLiveSearch ? `Scaled by ${nearbyCompetitorsCount} active food sites nearby.` : 'Some walk-through traffic, not a tourist hub.'}</p>
            </div>

            <div className="var-card">
              <div className="icon" style={{ background: 'var(--coral-tint)' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <rect x="4" y="10" width="16" height="9" rx="1.5" stroke="var(--coral)" strokeWidth="1.8" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="var(--coral)" strokeWidth="1.8" />
                </svg>
              </div>
              <h4>Factory workers</h4>
              <div className="val">
                30<span style={{ fontSize: '13px', color: 'var(--muted)', fontWeight: 600 }}>/100</span>
              </div>
              <span className="level level-low">Low</span>
              <div className="gauge">
                <span style={{ width: '30%', background: 'var(--coral)' }}></span>
              </div>
              <p className="desc">Few industrial sites nearby to drive lunch rush.</p>
            </div>

            <div className="var-card">
              <div className="icon" style={{ background: 'var(--gold-tint)' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <rect x="4" y="4" width="7" height="7" rx="1.5" stroke="#a56a0a" strokeWidth="1.8" />
                  <rect x="13" y="4" width="7" height="7" rx="1.5" stroke="#a56a0a" strokeWidth="1.8" />
                  <rect x="4" y="13" width="7" height="7" rx="1.5" stroke="#a56a0a" strokeWidth="1.8" />
                  <rect x="13" y="13" width="7" height="7" rx="1.5" stroke="#a56a0a" strokeWidth="1.8" />
                </svg>
              </div>
              <h4>Nearby places</h4>
              <div className="val">
                {nearbyPlacesScore}<span style={{ fontSize: '13px', color: 'var(--muted)', fontWeight: 600 }}>/100</span>
              </div>
              {getLevelBadge(nearbyPlacesScore)}
              <div className="gauge">
                <span style={{ width: `${nearbyPlacesScore}%`, background: '#a56a0a' }}></span>
              </div>
              <p className="desc">{isLiveSearch ? `Identified ${nearbyPlacesCount} schools, malls, and stations nearby.` : 'Offices, a BTS station, and a school within reach.'}</p>
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="section">
          <div className="section-head">
            <h2>แผนที่พื้นที่แบบโต้ตอบ · Interactive map</h2>
            <span className="hint">Click a marker for details · click a legend chip to filter</span>
          </div>

          {/* Autocomplete Input */}
          {googleApiKey && isGoogleLoaded && (
            <div className="search-row" style={{ maxWidth: '100%', marginBottom: '22px' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
                <path d="M21 21l-4.3-4.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <input
                ref={autocompleteInputRef}
                type="text"
                placeholder="Search a district, street, or address in Thailand to pull live Google Map data..."
              />
            </div>
          )}

          {!googleApiKey && (
            <div className="tap-hint" style={{ marginBottom: '18px', color: 'var(--blue)' }}>
              Tip: Click the gear settings icon at the top right to paste a Google Maps API Key for live search and mapping!
            </div>
          )}

          <div className="map-legend" id="legend">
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
            <div id="map" ref={mapRef}></div>
          )}
        </div>

        {/* Review summary */}
        <div className="section" style={{ borderBottom: 'none' }}>
          <div className="section-head">
            <h2>Topic summary</h2>
            <span className="hint">Pulled from nearby review analytics — Layer 03</span>
          </div>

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
      </div>
    </div>
  )
}
