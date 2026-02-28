'use client'

import React, { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Search, TrendingUp, Clock, FileText, BarChart3, Loader2, Sparkles } from 'lucide-react'

export interface AnalysisRecord {
  id: string
  query: string
  timestamp: string
  executiveSummary: string
  confidence: number
  data: any
}

interface DashboardSectionProps {
  onRunAnalysis: (query: string, sources: { news: boolean; documents: boolean; social: boolean }) => void
  loading: boolean
  loadingPhase: string
  analyses: AnalysisRecord[]
  onViewReport: (analysis: AnalysisRecord) => void
  sampleMode: boolean
}

const SAMPLE_ANALYSES: AnalysisRecord[] = [
  {
    id: 'sample-1',
    query: 'Digital Payment Trends in Southeast Asia',
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    executiveSummary: 'Digital payments in Southeast Asia are experiencing rapid growth driven by mobile-first adoption, with transaction volumes increasing 35% year-over-year.',
    confidence: 8.5,
    data: null,
  },
  {
    id: 'sample-2',
    query: 'Blockchain Regulation Impact on DeFi',
    timestamp: new Date(Date.now() - 172800000).toISOString(),
    executiveSummary: 'Emerging regulatory frameworks across major economies are reshaping the DeFi landscape, with compliance costs expected to increase 40% by 2025.',
    confidence: 7.2,
    data: null,
  },
  {
    id: 'sample-3',
    query: 'AI-Powered Credit Scoring Models',
    timestamp: new Date(Date.now() - 259200000).toISOString(),
    executiveSummary: 'Machine learning credit scoring models demonstrate 23% improvement in prediction accuracy compared to traditional FICO-based approaches.',
    confidence: 9.1,
    data: null,
  },
]

export default function DashboardSection({
  onRunAnalysis,
  loading,
  loadingPhase,
  analyses,
  onViewReport,
  sampleMode,
}: DashboardSectionProps) {
  const [query, setQuery] = useState('')
  const [sources, setSources] = useState({ news: true, documents: true, social: true })

  const displayAnalyses = sampleMode ? SAMPLE_ANALYSES : analyses

  const handleSubmit = () => {
    if (!query.trim() || loading) return
    onRunAnalysis(query.trim(), sources)
  }

  return (
    <div className="flex gap-8 p-8 max-w-full">
      {/* Left Column - 65% */}
      <div className="flex-1 min-w-0 space-y-8" style={{ flex: '0 0 65%' }}>
        {/* Research Input */}
        <Card className="border border-border rounded-none shadow-none">
          <CardHeader className="pb-4">
            <CardTitle className="font-serif text-xl font-medium tracking-wider">New Research Analysis</CardTitle>
            <p className="text-sm text-muted-foreground leading-relaxed font-light tracking-wider">Enter a FinTech topic to generate a comprehensive multi-source analysis report.</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label className="text-xs tracking-wider uppercase text-muted-foreground font-normal">Research Topic</Label>
              <div className="flex gap-3">
                <Input
                  placeholder="Enter FinTech research topic..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                  className="rounded-none border-border font-light tracking-wider"
                  disabled={loading}
                />
                <Button
                  onClick={handleSubmit}
                  disabled={!query.trim() || loading}
                  className="rounded-none px-6 tracking-wider font-normal"
                >
                  {loading ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing</>
                  ) : (
                    <><Search className="mr-2 h-4 w-4" /> Run Analysis</>
                  )}
                </Button>
              </div>
            </div>

            <Separator className="bg-border" />

            <div className="space-y-3">
              <Label className="text-xs tracking-wider uppercase text-muted-foreground font-normal">Source Filters</Label>
              <div className="flex gap-6">
                {(['news', 'documents', 'social'] as const).map((src) => (
                  <div key={src} className="flex items-center gap-2">
                    <Checkbox
                      id={src}
                      checked={sources[src]}
                      onCheckedChange={(checked) => setSources(prev => ({ ...prev, [src]: !!checked }))}
                      className="rounded-none"
                    />
                    <Label htmlFor={src} className="text-sm font-light tracking-wider capitalize cursor-pointer">
                      {src === 'social' ? 'Social Sentiment' : src === 'news' ? 'News & Media' : 'Documents'}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Loading State */}
        {loading && (
          <Card className="border border-border rounded-none shadow-none">
            <CardContent className="py-8 space-y-6">
              <div className="flex items-center gap-3">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                <span className="text-sm font-light tracking-wider">{loadingPhase}</span>
              </div>
              <div className="space-y-3">
                <Skeleton className="h-4 w-3/4 rounded-none" />
                <Skeleton className="h-4 w-1/2 rounded-none" />
                <Skeleton className="h-4 w-5/6 rounded-none" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <Skeleton className="h-20 rounded-none" />
                <Skeleton className="h-20 rounded-none" />
                <Skeleton className="h-20 rounded-none" />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Analyses */}
        <div className="space-y-4">
          <h2 className="font-serif text-lg font-medium tracking-wider">Recent Analyses</h2>
          {displayAnalyses.length === 0 ? (
            <Card className="border border-border rounded-none shadow-none">
              <CardContent className="py-12 text-center">
                <Sparkles className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground font-light tracking-wider">No analyses yet. Enter a topic above to begin your first research.</p>
              </CardContent>
            </Card>
          ) : (
            <ScrollArea className="max-h-[400px]">
              <div className="space-y-3">
                {displayAnalyses.map((item) => (
                  <Card
                    key={item.id}
                    className="border border-border rounded-none shadow-none cursor-pointer transition-all duration-300 hover:border-primary"
                    onClick={() => !sampleMode && onViewReport(item)}
                  >
                    <CardContent className="py-4 px-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1 space-y-1">
                          <h3 className="font-serif font-medium tracking-wider text-sm truncate">{item.query}</h3>
                          <p className="text-xs text-muted-foreground font-light tracking-wider line-clamp-2">{item.executiveSummary}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1 flex-shrink-0">
                          <Badge variant="outline" className="rounded-none text-xs font-light tracking-wider">
                            {(item.confidence * 10).toFixed(0)}% conf.
                          </Badge>
                          <span className="text-xs text-muted-foreground font-light">
                            {new Date(item.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>
      </div>

      {/* Right Column - 35% */}
      <div className="space-y-6" style={{ flex: '0 0 32%' }}>
        <Card className="border border-border rounded-none shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-base font-medium tracking-wider">Quick Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 py-2">
              <BarChart3 className="h-4 w-4 text-primary flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground font-light tracking-wider uppercase">Total Analyses</p>
                <p className="text-lg font-serif font-medium">{sampleMode ? 3 : displayAnalyses.length}</p>
              </div>
            </div>
            <Separator className="bg-border" />
            <div className="flex items-center gap-3 py-2">
              <TrendingUp className="h-4 w-4 text-primary flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground font-light tracking-wider uppercase">Trending Topics</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {sampleMode ? (
                    <>
                      <Badge variant="secondary" className="rounded-none text-xs font-light">Digital Payments</Badge>
                      <Badge variant="secondary" className="rounded-none text-xs font-light">DeFi</Badge>
                      <Badge variant="secondary" className="rounded-none text-xs font-light">AI Credit</Badge>
                    </>
                  ) : displayAnalyses.length > 0 ? (
                    displayAnalyses.slice(0, 3).map((a, i) => (
                      <Badge key={i} variant="secondary" className="rounded-none text-xs font-light truncate max-w-[120px]">
                        {a.query.split(' ').slice(0, 2).join(' ')}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-xs text-muted-foreground font-light">No data yet</span>
                  )}
                </div>
              </div>
            </div>
            <Separator className="bg-border" />
            <div className="flex items-center gap-3 py-2">
              <Clock className="h-4 w-4 text-primary flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground font-light tracking-wider uppercase">Last Analysis</p>
                <p className="text-sm font-light tracking-wider">
                  {sampleMode
                    ? 'Yesterday'
                    : displayAnalyses.length > 0
                      ? new Date(displayAnalyses[0]?.timestamp ?? '').toLocaleDateString()
                      : 'Never'}
                </p>
              </div>
            </div>
            <Separator className="bg-border" />
            <div className="flex items-center gap-3 py-2">
              <FileText className="h-4 w-4 text-primary flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground font-light tracking-wider uppercase">Sources Active</p>
                <p className="text-sm font-light tracking-wider">News, Documents, Social</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
