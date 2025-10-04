"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import {
  MapPin,
  Calendar,
  User,
  FileText,
  Download,
  Eye,
  CheckCircle,
  XCircle,
  MessageSquare,
  Shield,
  Brain, AlertTriangle, Info, 
} from "lucide-react"
import { ReasonChips } from "@/components/reason-chips"
import BeneficiaryUploads from "@/components/beneficiary-uploads"

interface CaseDrawerProps {
  case: any
  onApprove?: (caseId: string) => void
  onReject?: (caseId: string) => void
  onQuery?: (caseId: string) => void
}
type XAIItem = {
  message: string
  type?: "risk" | "info" | "ok"
}
const XAI_THRESHOLDS = { LOW: 75, HIGH: 90 }
const pick = <T,>(arr: T[], n = 3) => arr.filter(Boolean).slice(0, n)

const buildPositiveXAI = (caseData: any): XAIItem[] => {
  const chips: string[] = caseData?.reason_chips || []
  const media = caseData?.media || []

  const hasMotion = media.some((m: any) => m.motion_verified)
  const hasGPS   = media.some((m: any) => m.gps_verified)

  const byChip: Record<string, string> = {
    MOTION_VERIFIED: "Live motion verified; IMU + optical-flow match the guided pattern.",
    VIN_OK:          "Serial/VIN OCR matches document and previously recorded ID.",
    GEO_OK:          "Capture within allowed geofence; GPS + timestamp consistent.",
    NO_TAMPER:       "No tamper detected in image/video metadata and noise patterns.",
    DOC_OK:          "Invoice metadata and total match ledger & vendor registry.",
    PROGRESS_OK:     "Semantic progress ≥ 80% across before/after regions.",
    CLEAR_IMAGE:     "High clarity: sharpness/exposure above acceptance threshold.",
  }

  const msgsFromChips = chips
    .map((c) => byChip[c])
    .filter(Boolean)
    .map((message) => ({ message, type: "ok" as const }))

  const fallbacks: XAIItem[] = [
    hasMotion && { message: "Live motion path verified against template.", type: "ok" },
    hasGPS   && { message: "Geo proof passed — inside allowed H3 cell.", type: "ok" },
  ].filter(Boolean) as XAIItem[]

  return pick([...msgsFromChips, ...fallbacks])
}

const buildRiskXAI = (caseData: any): XAIItem[] => {
  const media = caseData?.media || []
  const hasMotion = media.some((m: any) => m.motion_verified)
  const hasGPS   = media.some((m: any) => m.gps_verified)

  // Your example reasons + smart heuristics
  const items: XAIItem[] = [
    { type: "risk", message: "Detected same background as previous proof (96% similarity). Possible reuse." },
    { type: "risk", message: "Low motion; IMU deviation < 5°. Potential replay/screen recording." },
    { type: "info", message: "Invoice metadata mismatch with vendor record; verify bill/UTR linkage." },
  ]

  if (!hasGPS) items.unshift({ type: "info", message: "GPS verification missing on latest upload." })
  if (hasMotion === false) items.unshift({ type: "risk", message: "Motion not verified on submitted video." })

  return pick(items)
}

/** Return XAI items only when score is low or high. Mid scores => [] (don’t render). */
const buildXAIForCase = (caseData: any): XAIItem[] => {
  const score = Number(caseData?.ai_score ?? 0)
  if (Number.isNaN(score)) return []
  if (score < XAI_THRESHOLDS.LOW) return buildRiskXAI(caseData)
  if (score >= XAI_THRESHOLDS.HIGH) return buildPositiveXAI(caseData)
  return [] // hide for mid scores
}

export function CaseDrawer({ case: caseData, onApprove, onReject, onQuery }: CaseDrawerProps) {
  const [selectedMedia, setSelectedMedia] = useState(0)

  return (
    <div className="space-y-6">
      {/* Case Header */}
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-xl font-semibold">{caseData.asset}</h3>
          <p className="text-muted-foreground">
            {caseData.amount} • {caseData.beneficiary}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          {caseData.ai_score && (
            <Badge
              variant="outline"
              className={
                caseData.ai_score >= 90
                  ? "bg-green-100 text-green-800"
                  : caseData.ai_score >= 75
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-red-100 text-red-800"
              }
            >
              AI Score: {caseData.ai_score}%
            </Badge>
          )}
          <Badge variant="outline" className="bg-green-100 text-green-800">
            Score: {caseData.risk_score}
          </Badge>
          <Badge variant="outline">{caseData.risk_level}</Badge>
        </div>
      </div>

      <Tabs defaultValue="media" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="media">Media & AI</TabsTrigger>
          <TabsTrigger value="location">Location</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="audit">Audit Trail</TabsTrigger>
        </TabsList>

        <TabsContent value="media" className="space-y-4">
          {/* Media Carousel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Eye className="w-5 h-5" />
                <span>Submitted Media ({caseData.media?.length || 0})</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {caseData.media && caseData.media.length > 0 ? (
                <Carousel className="w-full max-w-lg mx-auto">
                  <CarouselContent>
                    {caseData.media.map((item: any, index: number) => (
                      <CarouselItem key={index}>
                        <div className="space-y-3">
                          <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                            <img
                              src={item.url || "/placeholder.svg"}
                              alt={`Media ${index + 1}`}
                              className="max-w-full max-h-full object-contain rounded-lg"
                            />
                          </div>
                          <div className="text-center space-y-2">
                            <Badge variant="outline">{item.type}</Badge>
                            <p className="text-sm text-muted-foreground">{new Date(item.timestamp).toLocaleString()}</p>
                            {item.gps_verified && (
                              <Badge variant="secondary" className="bg-green-100 text-green-800">
                                <MapPin className="w-3 h-3 mr-1" />
                                GPS Verified
                              </Badge>
                            )}
                            {item.motion_verified && (
                              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                                Motion Verified
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <CarouselPrevious />
                  <CarouselNext />
                </Carousel>
              ) : (
                <p className="text-center text-muted-foreground">No media available</p>
              )}
            </CardContent>
          </Card>

          {/* AI Analysis Results */}
          <Card>
            <CardHeader>
              <CardTitle>AI Analysis Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {caseData.ai_results && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium">Object Detection</h4>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">{caseData.ai_results.object_detection?.detected || "N/A"}</Badge>
                      <span className="text-sm text-muted-foreground">
                        {Math.round((caseData.ai_results.object_detection?.confidence || 0) * 100)}% confidence
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium">Serial Verification</h4>
                    <Badge
                      variant="outline"
                      className={
                        caseData.ai_results.serial_match?.status === "verified"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }
                    >
                      {caseData.ai_results.serial_match?.status || "N/A"}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium">Location Verification</h4>
                    <Badge
                      variant="outline"
                      className={
                        caseData.ai_results.geo_verification?.status === "passed"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }
                    >
                      {caseData.ai_results.geo_verification?.status || "N/A"}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium">Tamper Detection</h4>
                    <Badge
                      variant="outline"
                      className={
                        caseData.ai_results.tamper_check?.status === "clean"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }
                    >
                      {caseData.ai_results.tamper_check?.status || "N/A"}
                    </Badge>
                  </div>
                </div>
              )}

              {/* Parsed OCR Data */}
              {caseData.media?.some((item: any) => item.ocr_data) && (
                <div className="space-y-2">
                  <h4 className="font-medium">Extracted Information</h4>
                  <div className="bg-muted p-3 rounded-lg">
                    {caseData.media
                      .filter((item: any) => item.ocr_data)
                      .map((item: any, index: number) => (
                        <div key={index} className="text-sm">
                          <strong>VIN:</strong> {item.ocr_data.vin}
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Reason Chips */}
              {caseData.reason_chips && (
                <div className="space-y-2">
                  <h4 className="font-medium">AI Assessment</h4>
                  <ReasonChips chips={caseData.reason_chips} />
                </div>
              )}
              {/* Explainable AI (XAI) — gated by ai_score */}
{(() => {
  const xai = buildXAIForCase(caseData)
  if (!xai.length) return null

  const score = Number(caseData?.ai_score ?? 0)
  const isPositive = score >= XAI_THRESHOLDS.HIGH

  return (
    <div className="space-y-2">
      <h4 className="font-medium flex items-center">
        <Brain className="w-4 h-4 mr-2" />
        {isPositive
          ? "Explainable AI — Why this looks good"
          : "Explainable AI — Why this was flagged"}
      </h4>

      <ul className="space-y-2">
        {xai.map((item, idx) => {
          const risky = item.type === "risk"
          const okish = item.type === "ok"
          return (
            <li
              key={idx}
              className={`p-2 rounded border flex items-start gap-2 ${
                risky
                  ? "border-red-200 bg-red-50 dark:bg-red-900/20"
                  : isPositive || okish
                  ? "border-green-200 bg-green-50 dark:bg-green-900/20"
                  : "border-muted bg-muted/50"
              }`}
            >
              {risky ? (
                <AlertTriangle className="w-4 h-4 mt-0.5" />
              ) : isPositive || okish ? (
                <CheckCircle className="w-4 h-4 mt-0.5" />
              ) : (
                <Info className="w-4 h-4 mt-0.5" />
              )}
              <span className="text-sm">{item.message}</span>
            </li>
          )
        })}
      </ul>

      <p className="text-xs text-muted-foreground">
        XAI makes decisions transparent (e.g., GPS/IMU consistency, image reuse, invoice metadata checks).
      </p>
    </div>
  )
})()}

            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="location" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="w-5 h-5" />
                <span>Geofence Verification</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                  <div className="text-center space-y-2">
                    <MapPin className="w-12 h-12 text-muted-foreground mx-auto" />
                    <p className="text-sm text-muted-foreground">Geofence verification map would be displayed here</p>
                    <Badge variant="outline" className="bg-green-100 text-green-800">
                      <Shield className="w-3 h-3 mr-1" />
                      ZK-Verified Location
                    </Badge>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Verification Status:</span>
                    <Badge variant="outline" className="ml-2 bg-green-100 text-green-800">
                      Within Geofence
                    </Badge>
                  </div>
                  <div>
                    <span className="font-medium">Privacy Level:</span>
                    <Badge variant="outline" className="ml-2">
                      Zero-Knowledge Proof
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="w-5 h-5" />
                <span>Supporting Documents</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <FileText className="w-4 h-4" />
                    <div>
                      <p className="font-medium">Loan Agreement</p>
                      <p className="text-sm text-muted-foreground">PDF • 2.3 MB</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <FileText className="w-4 h-4" />
                    <div>
                      <p className="font-medium">Identity Verification</p>
                      <p className="text-sm text-muted-foreground">PDF • 1.8 MB</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="w-5 h-5" />
                <span>Audit Trail</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-start space-x-3 p-3 border-l-2 border-blue-500">
                  <Calendar className="w-4 h-4 mt-0.5" />
                  <div>
                    <p className="font-medium">Case Submitted</p>
                    <p className="text-sm text-muted-foreground">{new Date(caseData.submitted_at).toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3 p-3 border-l-2 border-green-500">
                  <CheckCircle className="w-4 h-4 mt-0.5" />
                  <div>
                    <p className="font-medium">AI Analysis Completed</p>
                    <p className="text-sm text-muted-foreground">Risk Score: {caseData.risk_score}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3 p-3 border-l-2 border-orange-500">
                  <User className="w-4 h-4 mt-0.5" />
                  <div>
                    <p className="font-medium">Assigned to Officer</p>
                    <p className="text-sm text-muted-foreground">Suresh Patel</p>
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t">
                <Button variant="outline" className="w-full bg-transparent">
                  <Download className="w-4 h-4 mr-2" />
                  Export Evidence Pack
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

{(caseData.status === "pending_review" || caseData.status === "query_sent") && (
  <div className="flex space-x-2 pt-4 border-t">
          <Button className="flex-1" onClick={() => onApprove?.(caseData.id)}>
            <CheckCircle className="w-4 h-4 mr-2" />
            Approve
          </Button>
          <Button variant="outline" className="flex-1 bg-transparent" onClick={() => onQuery?.(caseData.id)}>
            <MessageSquare className="w-4 h-4 mr-2" />
            Query
          </Button>
          <Button variant="destructive" className="flex-1" onClick={() => onReject?.(caseData.id)}>
            <XCircle className="w-4 h-4 mr-2" />
            Reject
          </Button>
        </div>
      )}
    </div>
  )
}
