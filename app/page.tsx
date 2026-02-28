'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import {
  Home, Clock, FileText, ChevronLeft,
  Menu, Bot, AlertCircle, ChevronDown
} from 'lucide-react'
import DashboardSection from './sections/DashboardSection'
import ReportSection from './sections/ReportSection'
import HistorySection from './sections/HistorySection'
import DocumentsSection from './sections/DocumentsSection'
import type { AnalysisRecord } from './sections/DashboardSection'

// Agent IDs
const ORCHESTRATOR_ID = '69a28404b465805dc60ec8e4'

// Loading phases for user feedback
const LOADING_PHASES = [
  'Initializing research orchestrator...',
  'Gathering news and media sources...',
  'Searching knowledge base documents...',
  'Analyzing social sentiment...',
  'Aggregating findings across sources...',
  'Generating actionable recommendations...',
  'Compiling final report...',
]

// localStorage key
const STORAGE_KEY = 'fintech_analyses'

// ErrorBoundary
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// Agent definitions for status display
const AGENTS = [
  { id: ORCHESTRATOR_ID, name: 'Research Orchestrator', role: 'Manager — coordinates all sub-agents' },
  { id: '69a283bee72641e0c6070aaa', name: 'News & Media', role: 'Sub-agent — real-time news' },
  { id: '69a283dbad98307a3fb27953', name: 'Document Insights', role: 'Sub-agent — knowledge base' },
  { id: '69a283bee72641e0c6070aac', name: 'Social Sentiment', role: 'Sub-agent — social analysis' },
  { id: '69a283ecc36765d79726f136', name: 'Gmail Delivery', role: 'Independent — email sharing' },
]

type ViewType = 'dashboard' | 'report' | 'history' | 'documents'

export default function Page() {
  const [view, setView] = useState<ViewType>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [sampleMode, setSampleMode] = useState(false)
  const [analyses, setAnalyses] = useState<AnalysisRecord[]>([])
  const [currentReport, setCurrentReport] = useState<AnalysisRecord | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingPhase, setLoadingPhase] = useState('')
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [agentsOpen, setAgentsOpen] = useState(false)

  // Load analyses from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) setAnalyses(parsed)
      }
    } catch { /* ignore */ }
  }, [])

  // Save analyses to localStorage
  const saveAnalyses = useCallback((newAnalyses: AnalysisRecord[]) => {
    setAnalyses(newAnalyses)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newAnalyses))
    } catch { /* ignore */ }
  }, [])

  // Run analysis
  const handleRunAnalysis = async (query: string, sources: { news: boolean; documents: boolean; social: boolean }) => {
    setLoading(true)
    setError(null)
    setActiveAgentId(ORCHESTRATOR_ID)

    // Cycle loading phases
    let phaseIndex = 0
    setLoadingPhase(LOADING_PHASES[0])
    const phaseInterval = setInterval(() => {
      phaseIndex = (phaseIndex + 1) % LOADING_PHASES.length
      setLoadingPhase(LOADING_PHASES[phaseIndex])
    }, 4000)

    try {
      const enabledSources: string[] = []
      if (sources.news) enabledSources.push('news & media')
      if (sources.documents) enabledSources.push('internal documents')
      if (sources.social) enabledSources.push('social sentiment')

      const message = `Research topic: ${query}. Analyze using these sources: ${enabledSources.join(', ')}. Provide comprehensive analysis with trends, risks, and recommendations.`

      const result = await callAIAgent(message, ORCHESTRATOR_ID)

      clearInterval(phaseInterval)

      if (result.success && result?.response?.status === 'success') {
        const data = result?.response?.result ?? {}
        const record: AnalysisRecord = {
          id: `analysis-${Date.now()}`,
          query,
          timestamp: new Date().toISOString(),
          executiveSummary: data?.executive_summary ?? 'Analysis complete.',
          confidence: data?.overall_confidence ?? 0,
          data,
        }
        const updated = [record, ...analyses]
        saveAnalyses(updated)
        setCurrentReport(record)
        setView('report')
      } else {
        setError(result?.response?.message || result?.error || 'Analysis failed. Please try again.')
      }
    } catch {
      clearInterval(phaseInterval)
      setError('Network error. Please check your connection and try again.')
    }

    setLoading(false)
    setActiveAgentId(null)
    setLoadingPhase('')
  }

  // View report
  const handleViewReport = (analysis: AnalysisRecord) => {
    setCurrentReport(analysis)
    setView('report')
  }

  // Back to dashboard
  const handleBack = () => {
    setView('dashboard')
    setCurrentReport(null)
  }

  const navItems: { key: ViewType; label: string; icon: React.ReactNode }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: <Home className="h-4 w-4" /> },
    { key: 'history', label: 'Analysis History', icon: <Clock className="h-4 w-4" /> },
    { key: 'documents', label: 'Documents', icon: <FileText className="h-4 w-4" /> },
  ]

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* Sidebar */}
        <aside className={`flex-shrink-0 border-r border-border bg-secondary/30 flex flex-col transition-all duration-300 ${sidebarOpen ? 'w-60' : 'w-14'}`}>
          {/* Sidebar Header */}
          <div className="p-4 flex items-center justify-between border-b border-border">
            {sidebarOpen && (
              <h1 className="font-serif text-base font-medium tracking-wider truncate">FinTech Research Hub</h1>
            )}
            <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(!sidebarOpen)} className="rounded-none p-1 flex-shrink-0">
              {sidebarOpen ? <ChevronLeft className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 py-4">
            <div className="space-y-1 px-2">
              {navItems.map((item) => (
                <button
                  key={item.key}
                  onClick={() => { setView(item.key); if (item.key !== 'report') setCurrentReport(null) }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-light tracking-wider transition-all duration-200 ${view === item.key ? 'bg-primary/10 text-primary border-l-2 border-primary' : 'text-foreground hover:bg-muted border-l-2 border-transparent'}`}
                >
                  {item.icon}
                  {sidebarOpen && <span>{item.label}</span>}
                </button>
              ))}
            </div>
          </nav>

          {/* Sample Toggle */}
          {sidebarOpen && (
            <div className="px-4 py-3 border-t border-border">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-light tracking-wider text-muted-foreground cursor-pointer" htmlFor="sample-toggle">Sample Data</Label>
                <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={setSampleMode} className="scale-90" />
              </div>
            </div>
          )}

          {/* Agent Status */}
          {sidebarOpen && (
            <div className="border-t border-border">
              <Collapsible open={agentsOpen} onOpenChange={setAgentsOpen}>
                <CollapsibleTrigger className="w-full px-4 py-3 flex items-center justify-between text-xs font-light tracking-wider uppercase text-muted-foreground hover:bg-muted transition-colors">
                  <span className="flex items-center gap-2"><Bot className="h-3 w-3" /> Agents</span>
                  <ChevronDown className={`h-3 w-3 transition-transform ${agentsOpen ? 'rotate-180' : ''}`} />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="px-4 pb-3 space-y-2">
                    {AGENTS.map((agent) => (
                      <div key={agent.id} className="flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${activeAgentId === agent.id ? 'bg-primary animate-pulse' : 'bg-muted-foreground/30'}`} />
                        <div className="min-w-0">
                          <p className="text-xs font-light tracking-wider truncate">{agent.name}</p>
                          <p className="text-[10px] text-muted-foreground font-light truncate">{agent.role}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </div>
          )}
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 overflow-auto">
          {/* Error Banner */}
          {error && (
            <div className="mx-8 mt-4 flex items-center gap-2 p-3 border border-red-200 bg-red-50 text-red-800 text-sm font-light tracking-wider">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span className="flex-1">{error}</span>
              <Button variant="ghost" size="sm" onClick={() => setError(null)} className="rounded-none text-red-800 hover:text-red-900 p-1">Dismiss</Button>
            </div>
          )}

          {view === 'dashboard' && (
            <DashboardSection
              onRunAnalysis={handleRunAnalysis}
              loading={loading}
              loadingPhase={loadingPhase}
              analyses={analyses}
              onViewReport={handleViewReport}
              sampleMode={sampleMode}
            />
          )}

          {view === 'report' && currentReport && (
            <ReportSection
              data={currentReport.data}
              query={currentReport.query}
              timestamp={currentReport.timestamp}
              onBack={handleBack}
            />
          )}

          {view === 'report' && !currentReport && (
            <div className="p-8 text-center">
              <p className="text-sm text-muted-foreground font-light tracking-wider">No report selected. Run an analysis from the Dashboard first.</p>
              <Button variant="outline" onClick={handleBack} className="mt-4 rounded-none font-light tracking-wider">Go to Dashboard</Button>
            </div>
          )}

          {view === 'history' && (
            <HistorySection analyses={analyses} onViewReport={handleViewReport} sampleMode={sampleMode} />
          )}

          {view === 'documents' && (
            <DocumentsSection sampleMode={sampleMode} />
          )}
        </main>
      </div>
    </ErrorBoundary>
  )
}
