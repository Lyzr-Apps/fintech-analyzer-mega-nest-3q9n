'use client'

import React, { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Search, Sparkles, Clock } from 'lucide-react'

export interface AnalysisRecord {
  id: string
  query: string
  timestamp: string
  executiveSummary: string
  confidence: number
  data: any
}

interface HistorySectionProps {
  analyses: AnalysisRecord[]
  onViewReport: (analysis: AnalysisRecord) => void
  sampleMode: boolean
}

const SAMPLE_HISTORY: AnalysisRecord[] = [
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
  {
    id: 'sample-4',
    query: 'Neobank Profitability Analysis',
    timestamp: new Date(Date.now() - 432000000).toISOString(),
    executiveSummary: 'Only 5% of global neobanks have achieved profitability, with customer acquisition costs remaining the primary barrier to sustainable growth.',
    confidence: 8.0,
    data: null,
  },
  {
    id: 'sample-5',
    query: 'Embedded Finance Market Outlook',
    timestamp: new Date(Date.now() - 604800000).toISOString(),
    executiveSummary: 'The embedded finance market is projected to reach $7.2 trillion by 2030, with insurance and lending being the fastest growing segments.',
    confidence: 7.8,
    data: null,
  },
]

export default function HistorySection({ analyses, onViewReport, sampleMode }: HistorySectionProps) {
  const [searchTerm, setSearchTerm] = useState('')

  const displayAnalyses = sampleMode ? SAMPLE_HISTORY : analyses

  const filtered = displayAnalyses.filter((a) =>
    (a.query ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (a.executiveSummary ?? '').toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="p-8 space-y-6 max-w-4xl">
      <div className="space-y-2">
        <h1 className="font-serif text-xl font-medium tracking-wider">Analysis History</h1>
        <p className="text-sm text-muted-foreground font-light tracking-wider">Browse and revisit your previous research analyses.</p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search analyses by topic or keyword..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="rounded-none pl-10 font-light tracking-wider"
        />
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <Card className="border border-border rounded-none shadow-none">
          <CardContent className="py-16 text-center">
            <Sparkles className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-serif font-medium tracking-wider mb-2">
              {displayAnalyses.length === 0 ? 'No analyses yet' : 'No matching analyses'}
            </h3>
            <p className="text-sm text-muted-foreground font-light tracking-wider max-w-sm mx-auto">
              {displayAnalyses.length === 0
                ? 'Start your first research from the Dashboard to see results here.'
                : 'Try a different search term to find your analysis.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <ScrollArea className="max-h-[calc(100vh-240px)]">
          <div className="space-y-3">
            {filtered.map((item) => (
              <Card
                key={item.id}
                className="border border-border rounded-none shadow-none cursor-pointer transition-all duration-300 hover:border-primary"
                onClick={() => !sampleMode && onViewReport(item)}
              >
                <CardContent className="py-5 px-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1 space-y-2">
                      <h3 className="font-serif font-medium tracking-wider">{item.query}</h3>
                      <p className="text-sm text-muted-foreground font-light tracking-wider line-clamp-2 leading-relaxed">
                        {item.executiveSummary}
                      </p>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground font-light">
                          <Clock className="h-3 w-3" />
                          {new Date(item.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                        <Badge variant="outline" className="rounded-none text-xs font-light tracking-wider">
                          {(item.confidence * 10).toFixed(0)}% confidence
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      )}

      {filtered.length > 0 && (
        <p className="text-xs text-muted-foreground font-light tracking-wider text-center">
          Showing {filtered.length} of {displayAnalyses.length} analyses
        </p>
      )}
    </div>
  )
}
