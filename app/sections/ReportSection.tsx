'use client'

import React, { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import {
  ArrowLeft, Mail, Copy, Check, Loader2, TrendingUp,
  AlertTriangle, Shield, Sparkles, Globe, FileText, MessageCircle
} from 'lucide-react'

interface ResearchResult {
  executive_summary?: string
  research_query?: string
  cross_source_trends?: Array<{
    trend?: string
    confidence_score?: number
    supporting_sources?: string[]
    description?: string
    impact_level?: string
  }>
  news_findings?: {
    summary?: string
    top_stories?: string[]
    key_themes?: string[]
  }
  document_findings?: {
    summary?: string
    key_insights?: string[]
    historical_context?: string
  }
  sentiment_findings?: {
    summary?: string
    overall_sentiment?: string
    sentiment_score?: number
    key_narratives?: string[]
  }
  key_risks?: Array<{
    risk?: string
    severity?: string
    mitigation?: string
  }>
  actionable_recommendations?: Array<{
    recommendation?: string
    priority?: string
    rationale?: string
  }>
  overall_confidence?: number
  data_freshness?: string
}

interface ReportSectionProps {
  data: ResearchResult | null
  query: string
  timestamp: string
  onBack: () => void
}

const GMAIL_AGENT_ID = '69a283ecc36765d79726f136'

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function severityColor(severity: string): string {
  const s = (severity ?? '').toLowerCase()
  if (s === 'high' || s === 'critical') return 'bg-red-100 text-red-800 border-red-200'
  if (s === 'medium' || s === 'moderate') return 'bg-amber-100 text-amber-800 border-amber-200'
  return 'bg-green-100 text-green-800 border-green-200'
}

function priorityColor(priority: string): string {
  const p = (priority ?? '').toLowerCase()
  if (p === 'high' || p === 'critical') return 'bg-primary text-primary-foreground'
  if (p === 'medium') return 'bg-amber-100 text-amber-800'
  return 'bg-secondary text-secondary-foreground'
}

function impactColor(impact: string): string {
  const i = (impact ?? '').toLowerCase()
  if (i === 'high' || i === 'critical' || i === 'transformative') return 'bg-primary/10 text-primary border border-primary/20'
  if (i === 'medium' || i === 'moderate') return 'bg-amber-50 text-amber-700 border border-amber-200'
  return 'bg-secondary text-secondary-foreground border border-border'
}

export default function ReportSection({ data, query, timestamp, onBack }: ReportSectionProps) {
  const [showGmail, setShowGmail] = useState(false)
  const [emailForm, setEmailForm] = useState({ recipient: '', subject: `FinTech Research: ${query}`, body: '' })
  const [emailSending, setEmailSending] = useState(false)
  const [emailStatus, setEmailStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null)
  const [copied, setCopied] = useState(false)

  const trends = Array.isArray(data?.cross_source_trends) ? data.cross_source_trends : []
  const risks = Array.isArray(data?.key_risks) ? data.key_risks : []
  const recommendations = Array.isArray(data?.actionable_recommendations) ? data.actionable_recommendations : []
  const newsStories = Array.isArray(data?.news_findings?.top_stories) ? data.news_findings.top_stories : []
  const newsThemes = Array.isArray(data?.news_findings?.key_themes) ? data.news_findings.key_themes : []
  const docInsights = Array.isArray(data?.document_findings?.key_insights) ? data.document_findings.key_insights : []
  const sentNarratives = Array.isArray(data?.sentiment_findings?.key_narratives) ? data.sentiment_findings.key_narratives : []
  const confidence = data?.overall_confidence ?? 0
  const sentimentScore = data?.sentiment_findings?.sentiment_score ?? 0

  const handleCopy = async () => {
    const text = data?.executive_summary ?? ''
    const success = await copyToClipboard(text)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleSendEmail = async () => {
    if (!emailForm.recipient || !emailForm.subject) return
    setEmailSending(true)
    setEmailStatus(null)
    try {
      const bodyContent = emailForm.body || data?.executive_summary || ''
      const result = await callAIAgent(
        `Send email to ${emailForm.recipient} with subject "${emailForm.subject}". Email body: ${bodyContent}`,
        GMAIL_AGENT_ID
      )
      if (result.success) {
        setEmailStatus({ type: 'success', msg: 'Email sent successfully.' })
        setTimeout(() => setShowGmail(false), 2000)
      } else {
        setEmailStatus({ type: 'error', msg: result?.response?.message || 'Failed to send email.' })
      }
    } catch {
      setEmailStatus({ type: 'error', msg: 'Network error sending email.' })
    }
    setEmailSending(false)
  }

  return (
    <ScrollArea className="h-[calc(100vh-2rem)]">
      <div className="p-8 space-y-8 max-w-4xl">
        {/* Action Bar */}
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack} className="rounded-none p-2">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="font-serif text-xl font-medium tracking-wider">{query || 'Research Report'}</h1>
              <p className="text-xs text-muted-foreground font-light tracking-wider">{timestamp ? new Date(timestamp).toLocaleString() : ''} {data?.data_freshness ? `\u00B7 ${data.data_freshness}` : ''}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleCopy} className="rounded-none tracking-wider font-light">
              {copied ? <Check className="h-3 w-3 mr-1" /> : <Copy className="h-3 w-3 mr-1" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
            <Button size="sm" onClick={() => setShowGmail(true)} className="rounded-none tracking-wider font-light">
              <Mail className="h-3 w-3 mr-1" /> Share via Gmail
            </Button>
          </div>
        </div>

        {/* Executive Summary */}
        <Card className="border border-border rounded-none shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-base font-medium tracking-wider flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" /> Executive Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="font-light text-sm leading-relaxed tracking-wider">
              {renderMarkdown(data?.executive_summary ?? 'No summary available.')}
            </div>
            <Separator className="bg-border" />
            <div className="flex items-center gap-4">
              <span className="text-xs text-muted-foreground font-light tracking-wider uppercase">Confidence</span>
              <div className="flex-1">
                <Progress value={confidence * 10} className="h-2 rounded-none" />
              </div>
              <span className="text-sm font-serif font-medium">{(confidence * 10).toFixed(0)}%</span>
            </div>
          </CardContent>
        </Card>

        {/* Cross-Source Trends */}
        {trends.length > 0 && (
          <div className="space-y-4">
            <h2 className="font-serif text-base font-medium tracking-wider flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" /> Cross-Source Trends
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {trends.map((trend, i) => (
                <Card key={i} className="border border-border rounded-none shadow-none">
                  <CardContent className="py-4 px-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-serif font-medium text-sm tracking-wider">{trend?.trend ?? 'Unnamed Trend'}</h3>
                      <Badge className={`rounded-none text-xs font-light ${impactColor(trend?.impact_level ?? '')}`}>
                        {trend?.impact_level ?? 'Unknown'}
                      </Badge>
                    </div>
                    <p className="text-sm font-light leading-relaxed tracking-wider text-muted-foreground">
                      {trend?.description ?? ''}
                    </p>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground font-light tracking-wider">Confidence</span>
                      <div className="flex-1 max-w-[200px]">
                        <Progress value={(trend?.confidence_score ?? 0) * 10} className="h-1.5 rounded-none" />
                      </div>
                      <span className="text-xs font-light">{((trend?.confidence_score ?? 0) * 10).toFixed(0)}%</span>
                    </div>
                    {Array.isArray(trend?.supporting_sources) && trend.supporting_sources.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {trend.supporting_sources.map((src, j) => (
                          <Badge key={j} variant="outline" className="rounded-none text-xs font-light">{src}</Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Source Breakdown */}
        <div className="space-y-4">
          <h2 className="font-serif text-base font-medium tracking-wider">Source Breakdown</h2>
          <Accordion type="multiple" defaultValue={['news', 'documents', 'sentiment']} className="space-y-2">
            <AccordionItem value="news" className="border border-border rounded-none">
              <AccordionTrigger className="px-5 py-3 text-sm font-serif tracking-wider hover:no-underline">
                <span className="flex items-center gap-2"><Globe className="h-4 w-4 text-primary" /> News & Media</span>
              </AccordionTrigger>
              <AccordionContent className="px-5 pb-4 space-y-3">
                <div className="font-light text-sm leading-relaxed tracking-wider">{renderMarkdown(data?.news_findings?.summary ?? 'No news findings.')}</div>
                {newsStories.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground tracking-wider uppercase font-normal">Top Stories</p>
                    <ul className="space-y-1">
                      {newsStories.map((story, i) => (
                        <li key={i} className="text-sm font-light tracking-wider ml-4 list-disc">{story}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {newsThemes.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {newsThemes.map((theme, i) => (
                      <Badge key={i} variant="secondary" className="rounded-none text-xs font-light">{theme}</Badge>
                    ))}
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="documents" className="border border-border rounded-none">
              <AccordionTrigger className="px-5 py-3 text-sm font-serif tracking-wider hover:no-underline">
                <span className="flex items-center gap-2"><FileText className="h-4 w-4 text-primary" /> Document Insights</span>
              </AccordionTrigger>
              <AccordionContent className="px-5 pb-4 space-y-3">
                <div className="font-light text-sm leading-relaxed tracking-wider">{renderMarkdown(data?.document_findings?.summary ?? 'No document findings.')}</div>
                {docInsights.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground tracking-wider uppercase font-normal">Key Insights</p>
                    <ul className="space-y-1">
                      {docInsights.map((insight, i) => (
                        <li key={i} className="text-sm font-light tracking-wider ml-4 list-disc">{insight}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {data?.document_findings?.historical_context && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground tracking-wider uppercase font-normal">Historical Context</p>
                    <div className="font-light text-sm leading-relaxed tracking-wider">{renderMarkdown(data.document_findings.historical_context)}</div>
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="sentiment" className="border border-border rounded-none">
              <AccordionTrigger className="px-5 py-3 text-sm font-serif tracking-wider hover:no-underline">
                <span className="flex items-center gap-2"><MessageCircle className="h-4 w-4 text-primary" /> Social Sentiment</span>
              </AccordionTrigger>
              <AccordionContent className="px-5 pb-4 space-y-3">
                <div className="font-light text-sm leading-relaxed tracking-wider">{renderMarkdown(data?.sentiment_findings?.summary ?? 'No sentiment findings.')}</div>
                <div className="flex items-center gap-4">
                  <Badge variant="outline" className="rounded-none text-xs font-light">{data?.sentiment_findings?.overall_sentiment ?? 'Unknown'}</Badge>
                  <div className="flex items-center gap-2 flex-1">
                    <span className="text-xs text-muted-foreground font-light">Score</span>
                    <div className="flex-1 max-w-[200px] bg-muted h-2 rounded-none relative overflow-hidden">
                      <div className="absolute inset-y-0 left-1/2 w-px bg-border" />
                      <div
                        className="absolute inset-y-0 bg-primary transition-all"
                        style={{
                          left: sentimentScore >= 0 ? '50%' : `${50 + sentimentScore / 2}%`,
                          width: `${Math.abs(sentimentScore) / 2}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs font-light">{sentimentScore}</span>
                  </div>
                </div>
                {sentNarratives.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground tracking-wider uppercase font-normal">Key Narratives</p>
                    <ul className="space-y-1">
                      {sentNarratives.map((n, i) => (
                        <li key={i} className="text-sm font-light tracking-wider ml-4 list-disc">{n}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        {/* Key Risks */}
        {risks.length > 0 && (
          <div className="space-y-4">
            <h2 className="font-serif text-base font-medium tracking-wider flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" /> Key Risks
            </h2>
            <div className="grid grid-cols-1 gap-3">
              {risks.map((risk, i) => (
                <Card key={i} className="border border-border rounded-none shadow-none">
                  <CardContent className="py-4 px-5 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-light tracking-wider flex-1">{risk?.risk ?? ''}</p>
                      <Badge className={`rounded-none text-xs font-light ${severityColor(risk?.severity ?? '')}`}>{risk?.severity ?? 'Unknown'}</Badge>
                    </div>
                    {risk?.mitigation && (
                      <div className="text-xs text-muted-foreground font-light tracking-wider">
                        <span className="font-normal">Mitigation:</span> {risk.mitigation}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div className="space-y-4">
            <h2 className="font-serif text-base font-medium tracking-wider flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" /> Actionable Recommendations
            </h2>
            <div className="space-y-3">
              {recommendations.map((rec, i) => (
                <Card key={i} className="border border-border rounded-none shadow-none">
                  <CardContent className="py-4 px-5 space-y-2">
                    <div className="flex items-start gap-3">
                      <span className="text-sm font-serif font-medium text-primary mt-0.5">{i + 1}.</span>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-sm font-light tracking-wider">{rec?.recommendation ?? ''}</p>
                          <Badge className={`rounded-none text-xs font-light flex-shrink-0 ${priorityColor(rec?.priority ?? '')}`}>{rec?.priority ?? 'Normal'}</Badge>
                        </div>
                        {rec?.rationale && (
                          <p className="text-xs text-muted-foreground font-light tracking-wider">{rec.rationale}</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Gmail Dialog */}
        <Dialog open={showGmail} onOpenChange={setShowGmail}>
          <DialogContent className="rounded-none border-border max-w-md">
            <DialogHeader>
              <DialogTitle className="font-serif font-medium tracking-wider">Share via Gmail</DialogTitle>
              <DialogDescription className="text-sm font-light tracking-wider">Send this research report summary to a colleague.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1">
                <Label className="text-xs tracking-wider uppercase text-muted-foreground font-normal">Recipient Email *</Label>
                <Input
                  type="email"
                  placeholder="colleague@company.com"
                  value={emailForm.recipient}
                  onChange={(e) => setEmailForm(prev => ({ ...prev, recipient: e.target.value }))}
                  className="rounded-none"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs tracking-wider uppercase text-muted-foreground font-normal">Subject *</Label>
                <Input
                  value={emailForm.subject}
                  onChange={(e) => setEmailForm(prev => ({ ...prev, subject: e.target.value }))}
                  className="rounded-none"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs tracking-wider uppercase text-muted-foreground font-normal">Message (optional)</Label>
                <Textarea
                  placeholder="Add a personal message..."
                  value={emailForm.body}
                  onChange={(e) => setEmailForm(prev => ({ ...prev, body: e.target.value }))}
                  className="rounded-none"
                  rows={4}
                />
                <p className="text-xs text-muted-foreground font-light">If empty, the executive summary will be sent.</p>
              </div>
              {emailStatus && (
                <div className={`text-xs p-2 border rounded-none ${emailStatus.type === 'success' ? 'bg-green-50 text-green-800 border-green-200' : 'bg-red-50 text-red-800 border-red-200'}`}>
                  {emailStatus.msg}
                </div>
              )}
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setShowGmail(false)} className="rounded-none font-light tracking-wider">Cancel</Button>
              <Button onClick={handleSendEmail} disabled={emailSending || !emailForm.recipient || !emailForm.subject} className="rounded-none font-light tracking-wider">
                {emailSending ? <><Loader2 className="h-3 w-3 mr-1 animate-spin" /> Sending...</> : <><Mail className="h-3 w-3 mr-1" /> Send</>}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <div className="h-8" />
      </div>
    </ScrollArea>
  )
}
