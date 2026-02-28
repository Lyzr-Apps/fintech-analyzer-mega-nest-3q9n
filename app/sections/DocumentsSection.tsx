'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  getDocuments,
  uploadAndTrainDocument,
  deleteDocuments,
  validateFile,
} from '@/lib/ragKnowledgeBase'
import type { RAGDocument } from '@/lib/ragKnowledgeBase'
import {
  Upload, FileText, Trash2, Loader2, AlertCircle, Check, RefreshCw, File
} from 'lucide-react'

const RAG_ID = '69a283bef572c99c0ffbe5cb'

interface DocumentsSectionProps {
  sampleMode: boolean
}

const SAMPLE_DOCS: RAGDocument[] = [
  { fileName: 'q4-fintech-report-2024.pdf', fileType: 'pdf', fileSize: 2457600, status: 'active', uploadedAt: new Date(Date.now() - 86400000).toISOString() },
  { fileName: 'blockchain-regulation-whitepaper.docx', fileType: 'docx', fileSize: 1048576, status: 'active', uploadedAt: new Date(Date.now() - 172800000).toISOString() },
  { fileName: 'market-analysis-notes.txt', fileType: 'txt', fileSize: 32768, status: 'active', uploadedAt: new Date(Date.now() - 259200000).toISOString() },
]

function formatFileSize(bytes?: number): string {
  if (!bytes) return '--'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1048576).toFixed(1)} MB`
}

function fileStatusBadge(status?: string) {
  const s = (status ?? '').toLowerCase()
  if (s === 'active') return <Badge variant="outline" className="rounded-none text-xs font-light text-green-700 border-green-200 bg-green-50">Active</Badge>
  if (s === 'processing') return <Badge variant="outline" className="rounded-none text-xs font-light text-amber-700 border-amber-200 bg-amber-50">Processing</Badge>
  if (s === 'failed') return <Badge variant="outline" className="rounded-none text-xs font-light text-red-700 border-red-200 bg-red-50">Failed</Badge>
  return <Badge variant="outline" className="rounded-none text-xs font-light">{status ?? 'Unknown'}</Badge>
}

export default function DocumentsSection({ sampleMode }: DocumentsSectionProps) {
  const [documents, setDocuments] = useState<RAGDocument[]>([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const loadDocuments = useCallback(async () => {
    if (sampleMode) return
    setLoading(true)
    setError(null)
    try {
      const result = await getDocuments(RAG_ID)
      if (result.success) {
        setDocuments(Array.isArray(result.documents) ? result.documents : [])
      } else {
        setError(result.error || 'Failed to load documents')
      }
    } catch {
      setError('Network error loading documents')
    }
    setLoading(false)
  }, [sampleMode])

  useEffect(() => {
    if (!sampleMode) {
      loadDocuments()
    }
  }, [sampleMode, loadDocuments])

  const handleUpload = async (file: File) => {
    const validation = validateFile(file)
    if (!validation.valid) {
      setError(validation.error || 'Invalid file type')
      return
    }
    setUploading(true)
    setError(null)
    setSuccessMsg(null)
    try {
      const result = await uploadAndTrainDocument(RAG_ID, file)
      if (result.success) {
        setSuccessMsg(`${file.name} uploaded and training started.`)
        await loadDocuments()
      } else {
        setError(result.error || 'Upload failed')
      }
    } catch {
      setError('Network error during upload')
    }
    setUploading(false)
  }

  const handleDelete = async (fileName: string) => {
    setError(null)
    setSuccessMsg(null)
    try {
      const result = await deleteDocuments(RAG_ID, [fileName])
      if (result.success) {
        setSuccessMsg(`${fileName} deleted.`)
        setDocuments(prev => prev.filter(d => d.fileName !== fileName))
      } else {
        setError(result.error || 'Delete failed')
      }
    } catch {
      setError('Network error during deletion')
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleUpload(file)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleUpload(file)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const displayDocs = sampleMode ? SAMPLE_DOCS : documents

  return (
    <div className="p-8 space-y-6 max-w-4xl">
      <div className="space-y-2">
        <h1 className="font-serif text-xl font-medium tracking-wider">Knowledge Base Documents</h1>
        <p className="text-sm text-muted-foreground font-light tracking-wider">
          Upload research documents to enhance the Document Insights agent. Supported formats: PDF, DOCX, TXT.
        </p>
      </div>

      {/* Upload Zone */}
      <Card className="border border-border rounded-none shadow-none">
        <CardContent className="py-0">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={`py-10 border-2 border-dashed transition-all duration-300 flex flex-col items-center gap-3 cursor-pointer ${dragOver ? 'border-primary bg-primary/5' : 'border-border'}`}
            onClick={() => !uploading && fileInputRef.current?.click()}
          >
            {uploading ? (
              <>
                <Loader2 className="h-8 w-8 text-primary animate-spin" />
                <p className="text-sm font-light tracking-wider">Uploading and training...</p>
              </>
            ) : (
              <>
                <Upload className="h-8 w-8 text-muted-foreground" />
                <p className="text-sm font-light tracking-wider">Drag and drop a file here, or click to browse</p>
                <p className="text-xs text-muted-foreground font-light">PDF, DOCX, or TXT files</p>
              </>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={handleFileSelect}
            className="hidden"
          />
        </CardContent>
      </Card>

      {/* Status Messages */}
      {error && (
        <div className="flex items-center gap-2 p-3 border border-red-200 bg-red-50 text-red-800 text-sm font-light tracking-wider rounded-none">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          {error}
        </div>
      )}
      {successMsg && (
        <div className="flex items-center gap-2 p-3 border border-green-200 bg-green-50 text-green-800 text-sm font-light tracking-wider rounded-none">
          <Check className="h-4 w-4 flex-shrink-0" />
          {successMsg}
        </div>
      )}

      {/* Documents Table */}
      <Card className="border border-border rounded-none shadow-none">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="font-serif text-base font-medium tracking-wider">Documents</CardTitle>
            <CardDescription className="font-light tracking-wider">{displayDocs.length} document{displayDocs.length !== 1 ? 's' : ''} in knowledge base</CardDescription>
          </div>
          {!sampleMode && (
            <Button variant="ghost" size="sm" onClick={loadDocuments} disabled={loading} className="rounded-none">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          )}
        </CardHeader>
        <CardContent className="p-0">
          {loading && !sampleMode ? (
            <div className="py-12 text-center">
              <Loader2 className="h-6 w-6 text-muted-foreground animate-spin mx-auto mb-2" />
              <p className="text-sm text-muted-foreground font-light tracking-wider">Loading documents...</p>
            </div>
          ) : displayDocs.length === 0 ? (
            <div className="py-12 text-center">
              <File className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground font-light tracking-wider">No documents uploaded yet.</p>
              <p className="text-xs text-muted-foreground font-light tracking-wider mt-1">Upload documents above to enhance research capabilities.</p>
            </div>
          ) : (
            <ScrollArea className="max-h-[400px]">
              <Table>
                <TableHeader>
                  <TableRow className="border-border">
                    <TableHead className="text-xs tracking-wider uppercase font-normal text-muted-foreground">Name</TableHead>
                    <TableHead className="text-xs tracking-wider uppercase font-normal text-muted-foreground">Type</TableHead>
                    <TableHead className="text-xs tracking-wider uppercase font-normal text-muted-foreground">Size</TableHead>
                    <TableHead className="text-xs tracking-wider uppercase font-normal text-muted-foreground">Status</TableHead>
                    <TableHead className="text-xs tracking-wider uppercase font-normal text-muted-foreground">Uploaded</TableHead>
                    <TableHead className="text-xs tracking-wider uppercase font-normal text-muted-foreground w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {displayDocs.map((doc, i) => (
                    <TableRow key={doc.fileName + i} className="border-border">
                      <TableCell className="text-sm font-light tracking-wider">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <span className="truncate max-w-[200px]">{doc.fileName}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="rounded-none text-xs font-light uppercase">{doc.fileType ?? '--'}</Badge>
                      </TableCell>
                      <TableCell className="text-sm font-light tracking-wider">{formatFileSize(doc.fileSize)}</TableCell>
                      <TableCell>{fileStatusBadge(doc.status)}</TableCell>
                      <TableCell className="text-sm font-light tracking-wider">
                        {doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString() : '--'}
                      </TableCell>
                      <TableCell>
                        {!sampleMode && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(doc.fileName)}
                            className="rounded-none text-muted-foreground hover:text-destructive p-1"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
