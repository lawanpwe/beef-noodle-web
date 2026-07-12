import React, { useState, useEffect } from 'react'
import PageFade from './components/PageFade'
import IndexPage from './components/IndexPage'
import AreaAnalysis from './components/AreaAnalysis'
import CompetitorIntelligence from './components/CompetitorIntelligence'
import ReviewAnalytics from './components/ReviewAnalytics'
import PredictiveAnalytics from './components/PredictiveAnalytics'
import Feasibility from './components/Feasibility'
import DecisionSupport from './components/DecisionSupport'
import OnePageResult from './components/OnePageResult'

const PAGE_IDS = [
  'index',
  'area-analysis',
  'competitor-intelligence',
  'review-analytics',
  'predictive-analytics',
  'feasibility',
  'decision-support',
  'onepage-result'
]

export default function App() {
  const [page, setPage] = useState(() => {
    const hash = window.location.hash.slice(1)
    return PAGE_IDS.includes(hash) ? hash : 'index'
  })
  const [fadeActive, setFadeActive] = useState(false)
  const [targetPage, setTargetPage] = useState(null)
  
  // Google Maps API Key state persisted locally
  const [googleApiKey, setGoogleApiKey] = useState(() => {
    return localStorage.getItem('googleApiKey') || import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
  })

  const handleApiKeyChange = (newKey) => {
    setGoogleApiKey(newKey)
    localStorage.setItem('googleApiKey', newKey)
  }

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1)
      const nextPage = PAGE_IDS.find(id => hash === id || hash.startsWith(id + '-'))
      if (nextPage) {
        setPage(nextPage)
      } else if (PAGE_IDS.includes(hash)) {
        setPage(hash)
      }
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const navigate = (destPage) => {
    if (page === destPage) return
    setTargetPage(destPage)
    setFadeActive(true)
    setTimeout(() => {
      window.location.hash = destPage
      window.scrollTo({ top: 0, behavior: 'auto' })
    }, 260)
  }

  useEffect(() => {
    if (fadeActive && targetPage) {
      const timer = setTimeout(() => {
        setFadeActive(false);
        setTargetPage(null);
      }, 350)
      return () => clearTimeout(timer)
    }
  }, [page, fadeActive, targetPage])

  const renderPage = () => {
    const commonProps = {
      onNavigate: navigate,
      googleApiKey: googleApiKey,
      onApiKeyChange: handleApiKeyChange
    }

    switch (page) {
      case 'area-analysis':
        return <AreaAnalysis {...commonProps} />
      case 'competitor-intelligence':
        return <CompetitorIntelligence {...commonProps} />
      case 'review-analytics':
        return <ReviewAnalytics {...commonProps} />
      case 'predictive-analytics':
        return <PredictiveAnalytics {...commonProps} />
      case 'feasibility':
        return <Feasibility {...commonProps} />
      case 'decision-support':
        return <DecisionSupport {...commonProps} />
      case 'onepage-result':
        return <OnePageResult {...commonProps} />
      case 'index':
      default:
        return <IndexPage {...commonProps} />
    }
  }

  return (
    <>
      <PageFade isActive={fadeActive} />
      {renderPage()}
    </>
  )
}
