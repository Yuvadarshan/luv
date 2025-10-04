"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { Separator } from "@/components/ui/separator"
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Download,
  RotateCcw,
  Shield,
  Sun,
  Video,
  Zap,
  WifiOff,
  Wifi,
} from "lucide-react"
import { ReasonChips } from "@/components/reason-chips"
import { TrustScoreBadge } from "@/components/trust-score-badge"
import demoCase from "@/data/demo_case.json"

export function DemoTab() {
  // Demo simulation states
  const [isOffline, setIsOffline] = useState(false)
  const [zkGeofencePass, setZkGeofencePass] = useState(true)
  const [shadowCheckPass, setShadowCheckPass] = useState(true)
  const [videoTrackerPass, setVideoTrackerPass] = useState(true)
  const [progressPercent, setProgressPercent] = useState([75])
  const [psiHit, setPsiHit] = useState(false)
  const [caseStatus, setCaseStatus] = useState<"pending" | "approved" | "rejected" | "queried">("pending")
  const [isProcessing, setIsProcessing] = useState(false)

  // Calculate AI score based on toggles
  const calculateAIScore = () => {
    let score = 0.5 // Base score
    if (zkGeofencePass) score += 0.15
    if (shadowCheckPass) score += 0.1
    if (videoTrackerPass) score += 0.15
    if (progressPercent[0] > 50) score += 0.1
    if (!psiHit) score += 0.05
    return Math.min(0.99, score)
  }

  const aiScore = calculateAIScore()
  const riskLevel = aiScore > 0.8 ? "LOW RISK" : aiScore > 0.6 ? "MEDIUM RISK" : "HIGH RISK"

  const generateReasonChips = () => {
    const chips = []
    if (zkGeofencePass) chips.push({ type: "success" as const, label: "GEO_OK" })
    else chips.push({ type: "error" as const, label: "GEO_FAIL" })

    if (shadowCheckPass) chips.push({ type: "success" as const, label: "TIME_WINDOW_OK" })
    else chips.push({ type: "error" as const, label: "SHADOW_MISMATCH" })

    if (videoTrackerPass) chips.push({ type: "success" as const, label: "MOTION_VERIFIED" })
    else chips.push({ type: "error" as const, label: "MOTION_FAIL" })

    if (progressPercent[0] > 70) chips.push({ type: "success" as const, label: "PROGRESS_OK" })
    else chips.push({ type: "warning" as const, label: "PROGRESS_LOW" })

    if (psiHit) chips.push({ type: "error" as const, label: "DUPLICATE_INVOICE" })
    else chips.push({ type: "success" as const, label: "INVOICE_UNIQUE" })

    chips.push({ type: "success" as const, label: "ASSET_MATCH" })
    chips.push({ type: "success" as const, label: "VIN_OK" })

    return chips
  }

  const handleAction = (action: "approve" | "query" | "reject") => {
    setIsProcessing(true)
    setTimeout(() => {
      setCaseStatus(action === "approve" ? "approved" : action === "query" ? "queried" : "rejected")
      setIsProcessing(false)
    }, 1500)
  }

  const resetDemo = () => {
    setCaseStatus("pending")
    setIsProcessing(false)
  }

  const exportEvidencePack = () => {
    const evidencePack = {
      case_id: demoCase.id,
      timestamp: new Date().toISOString(),
      ai_score: aiScore,
      risk_level: riskLevel,
      verification_results: {
        zk_geofence: zkGeofencePass,
        shadow_check: shadowCheckPass,
        video_tracker: videoTrackerPass,
        progress_percent: progressPercent[0],
        psi_duplicate: psiHit,
      },
      reason_chips: generateReasonChips(),
      merkle_path: "0x1a2b3c4d5e6f...", // Mock Merkle path
      blockchain_anchor: "Block #12345678",
    }

    const blob = new Blob([JSON.stringify(evidencePack, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `evidence_pack_${demoCase.id}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold">Interactive Demo</h2>
        <p className="text-muted-foreground">Try the loan verification system with preloaded data</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Demo Controls */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Demo Case: {demoCase.asset}</CardTitle>
              <p className="text-muted-foreground">
                {demoCase.amount} • {demoCase.beneficiary} • ID: {demoCase.id}
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                <img
                  src="/duke-390-motorcycle-front-view.jpg"
                  alt="Demo case asset"
                  className="max-w-full max-h-full object-contain rounded-lg"
                />
              </div>
              <div className="flex items-center justify-between">
                <TrustScoreBadge score={850} showDID />
                <Badge
                  variant="outline"
                  className={aiScore > 0.8 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}
                >
                  Score: {aiScore.toFixed(2)} ({riskLevel})
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Simulation Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Network Status */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {isOffline ? <WifiOff className="w-4 h-4" /> : <Wifi className="w-4 h-4" />}
                  <span className="font-medium">Network Status</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm">Online</span>
                  <Switch checked={isOffline} onCheckedChange={setIsOffline} />
                  <span className="text-sm">Offline</span>
                </div>
              </div>

              <Separator />

              {/* AI Feature Toggles */}
              <div className="space-y-4">
                <h4 className="font-medium">AI Feature Simulation</h4>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Shield className="w-4 h-4 text-green-600" />
                    <span className="text-sm">ZK Geofence</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs">Fail</span>
                    <Switch checked={zkGeofencePass} onCheckedChange={setZkGeofencePass} />
                    <span className="text-xs">Pass</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Sun className="w-4 h-4 text-yellow-600" />
                    <span className="text-sm">ShadowCheck</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs">Fail</span>
                    <Switch checked={shadowCheckPass} onCheckedChange={setShadowCheckPass} />
                    <span className="text-xs">Pass</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Video className="w-4 h-4 text-blue-600" />
                    <span className="text-sm">AI Video Tracker</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs">Redo</span>
                    <Switch checked={videoTrackerPass} onCheckedChange={setVideoTrackerPass} />
                    <span className="text-xs">Pass</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Progress % (Home Repair)</span>
                    <span className="text-sm font-medium">{progressPercent[0]}%</span>
                  </div>
                  <Slider
                    value={progressPercent}
                    onValueChange={setProgressPercent}
                    max={100}
                    step={5}
                    className="w-full"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Zap className="w-4 h-4 text-red-600" />
                    <span className="text-sm">PSI Duplicate Hit</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs">Off</span>
                    <Switch checked={psiHit} onCheckedChange={setPsiHit} />
                    <span className="text-xs">On</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Demo Results */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>AI Analysis Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center space-y-2">
                <div className="text-3xl font-bold">{aiScore.toFixed(2)}</div>
                <Badge
                  variant="outline"
                  className={aiScore > 0.8 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}
                >
                  {riskLevel}
                </Badge>
              </div>

              <Separator />

              <div className="space-y-3">
                <h4 className="font-medium">Verification Status</h4>
                <ReasonChips chips={generateReasonChips()} />
              </div>

              {isOffline && (
                <div className="p-3 bg-orange-50 dark:bg-orange-950 rounded-lg border border-orange-200">
                  <div className="flex items-center space-x-2 text-orange-800 dark:text-orange-200">
                    <WifiOff className="w-4 h-4" />
                    <span className="text-sm">Offline Mode: Results queued for sync</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Officer Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {caseStatus === "pending" && (
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    onClick={() => handleAction("approve")}
                    disabled={isProcessing}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {isProcessing ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <CheckCircle className="w-4 h-4" />
                    )}
                    Approve
                  </Button>
                  <Button
                    onClick={() => handleAction("query")}
                    disabled={isProcessing}
                    variant="outline"
                    className="bg-transparent"
                  >
                    {isProcessing ? (
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <AlertTriangle className="w-4 h-4" />
                    )}
                    Query
                  </Button>
                  <Button onClick={() => handleAction("reject")} disabled={isProcessing} variant="destructive">
                    {isProcessing ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <XCircle className="w-4 h-4" />
                    )}
                    Reject
                  </Button>
                </div>
              )}

              {caseStatus !== "pending" && (
                <div className="text-center space-y-4">
                  <div className="flex items-center justify-center space-x-2">
                    {caseStatus === "approved" && <CheckCircle className="w-6 h-6 text-green-600" />}
                    {caseStatus === "queried" && <AlertTriangle className="w-6 h-6 text-orange-600" />}
                    {caseStatus === "rejected" && <XCircle className="w-6 h-6 text-red-600" />}
                    <span className="font-medium capitalize">Case {caseStatus}</span>
                  </div>
                  <Badge variant="outline" className="bg-blue-100 text-blue-800">
                    Audit Bundle Ready
                  </Badge>
                  <Button onClick={resetDemo} variant="outline" className="w-full bg-transparent">
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset Demo
                  </Button>
                </div>
              )}

              <Separator />

              <Button onClick={exportEvidencePack} variant="outline" className="w-full bg-transparent">
                <Download className="w-4 h-4 mr-2" />
                Export Evidence Pack
              </Button>
            </CardContent>
          </Card>

          {/* Feature Indicators */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Active Features</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <Badge variant={zkGeofencePass ? "default" : "secondary"} className="justify-center">
                  ZK Geofence
                </Badge>
                <Badge variant={shadowCheckPass ? "default" : "secondary"} className="justify-center">
                  ShadowCheck
                </Badge>
                <Badge variant={videoTrackerPass ? "default" : "secondary"} className="justify-center">
                  Motion Track
                </Badge>
                <Badge variant={!psiHit ? "default" : "destructive"} className="justify-center">
                  PSI Clean
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
