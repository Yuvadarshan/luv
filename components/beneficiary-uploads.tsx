"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FileText } from "lucide-react"

export default function BeneficiaryUploads({ loanId }: { loanId: string }) {
  const [docs, setDocs] = useState<any[]>([])
  const [photos, setPhotos] = useState<any[]>([])

  const load = () => {
    try {
      const d = localStorage.getItem(`luv-docs-${loanId}`)
      const p = localStorage.getItem(`luv-media-${loanId}`)
      setDocs(d ? JSON.parse(d) : [])
      setPhotos(p ? JSON.parse(p) : [])
    } catch {}
  }

  useEffect(() => {
    if (!loanId) return
    load()
    const bump = () => load()
    window.addEventListener("storage", bump)
    window.addEventListener("luv-storage-updated", bump)
    return () => {
      window.removeEventListener("storage", bump)
      window.removeEventListener("luv-storage-updated", bump)
    }
  }, [loanId])

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Beneficiary Uploads — Documents</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {docs.length === 0 ? (
            <div className="text-sm text-muted-foreground">No documents uploaded yet.</div>
          ) : (
            docs.map((d) => (
              <div key={d.id} className="flex items-start gap-3 border rounded p-2">
                {d.dataUrl ? (
                  <img src={d.dataUrl} alt={d.name} className="w-12 h-12 object-cover rounded border" />
                ) : (
                  <div className="w-12 h-12 flex items-center justify-center rounded border bg-muted/30">
                    <FileText className="w-5 h-5" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{d.name}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {d.mime} • {(d.size / 1024 / 1024).toFixed(1)} MB
                  </div>
                  {d.ocr_summary && (
                    <div className="text-[11px] mt-1 text-muted-foreground">
                      <strong>OCR:</strong> {d.ocr_summary.merchant} • {d.ocr_summary.date} • {d.ocr_summary.amount}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-1 mt-1">
                    {(d.reason_chips || []).map((chip: string) => (
                      <Badge
                        key={chip}
                        variant={chip === "DOC_TOTAL_MISMATCH" ? "destructive" : "secondary"}
                        className="text-[10px]"
                      >
                        {chip}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {photos.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Beneficiary Uploads — Photos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {photos.map((p, i) => (
                <img key={p.ts || i} src={p.dataUrl} alt="photo" className="w-16 h-16 rounded border object-cover" />
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
