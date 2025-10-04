"use client"

import type React from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Video, Mic, ShoppingCart, GraduationCap, Download, Lock } from "lucide-react"
import { useState } from "react"

const InnovationCard = ({
  id,
  title,
  badge,
  desc,
  how,
  Demo,
  badgeColor = "bg-blue-500",
}: {
  id: string
  title: string
  badge?: string
  desc: string
  how: string
  Demo: React.FC
  badgeColor?: string
}) => {
  const [showDemo, setShowDemo] = useState(false)

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <CardTitle className="text-lg leading-tight mb-2">{title}</CardTitle>
            {badge && <Badge className={`${badgeColor} text-white text-xs mb-2`}>{badge}</Badge>}
          </div>
        </div>
        <p className="text-sm text-muted-foreground">{desc}</p>
        <p className="text-xs text-muted-foreground italic">How: {how}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="block md:hidden">
          <Button variant="outline" size="sm" onClick={() => setShowDemo(!showDemo)} className="w-full">
            {showDemo ? "Hide Demo" : "Show Demo"}
          </Button>
        </div>
        <div className={`${showDemo ? "block" : "hidden md:block"}`}>
          <Demo />
        </div>
        <Accordion type="single" collapsible>
          <AccordionItem value="details">
            <AccordionTrigger className="text-xs">Process • Working • Limits</AccordionTrigger>
            <AccordionContent className="text-xs space-y-1">
              <p>• Process: {getProcessDetails(id)}</p>
              <p>• Working: {getWorkingDetails(id)}</p>
              <p>• Limits: {getLimitDetails(id)}</p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  )
}

// Helper functions for accordion content
const getProcessDetails = (id: string) => {
  const details: Record<string, string> = {
    zk_geofence: "GPS→H3 grid→ZK proof generation",
    shadowcheck: "Solar position calc→shadow analysis→physics match",
    motion_imu: "IMU sensors→motion template→optical flow verification",
    trust_ledger: "Action scoring→threshold check→VC minting",
    merkle_evidence: "Daily batch→Merkle tree→blockchain anchor",
    semantic_progress: "Image segmentation→change detection→coverage calc",
    psi_radar: "Document hash→Bloom filter→intersection check",
  }
  return details[id] || "Multi-step verification process"
}

const getWorkingDetails = (id: string) => {
  const details: Record<string, string> = {
    zk_geofence: "Client-side proof, server verification only",
    shadowcheck: "Astronomical data + computer vision analysis",
    motion_imu: "Real-time sensor fusion with video analysis",
    trust_ledger: "Blockchain-based scoring with user control",
    merkle_evidence: "Cryptographic integrity with audit trails",
    semantic_progress: "AI-powered progress measurement",
    psi_radar: "Privacy-preserving duplicate detection",
  }
  return details[id] || "AI-powered verification system"
}

const getLimitDetails = (id: string) => {
  const details: Record<string, string> = {
    zk_geofence: "Requires GPS signal, H3 precision limits",
    shadowcheck: "Outdoor photos only, clear shadows needed",
    motion_imu: "Device-dependent, requires steady hands",
    trust_ledger: "Threshold-based, manual review for edge cases",
    merkle_evidence: "Daily batching, blockchain dependency",
    semantic_progress: "Visual progress only, weather dependent",
    psi_radar: "Hash collisions possible, periodic updates needed",
  }
  return details[id] || "Standard AI model limitations apply"
}

// Demo Components
const ZKGeofenceDemo = () => {
  const [isInside, setIsInside] = useState(true)
  const [proofGenerated, setProofGenerated] = useState(false)

  const generateProof = () => {
    setProofGenerated(true)
    setTimeout(() => setProofGenerated(false), 3000)
  }

  return (
    <div className="space-y-3 p-3 bg-muted rounded-lg">
      <div className="aspect-video bg-background rounded border-2 border-dashed flex items-center justify-center relative">
        <div className="absolute inset-2 border-2 border-blue-400 rounded-lg">
          <div className="absolute top-1 left-1 text-xs text-blue-600">Allowed Zone</div>
        </div>
        <div className={`w-3 h-3 rounded-full ${isInside ? "bg-green-500" : "bg-red-500"} animate-pulse`} />
      </div>
      <div className="flex items-center justify-between">
        <Switch checked={isInside} onCheckedChange={setIsInside} />
        <span className="text-xs">{isInside ? "Inside" : "Outside"}</span>
      </div>
      <Button size="sm" onClick={generateProof} className="w-full">
        Generate Proof
      </Button>
      {proofGenerated && (
        <Badge className={isInside ? "bg-green-500" : "bg-red-500"}>{isInside ? "ZK-Verified" : "ZK-Failed"}</Badge>
      )}
      <p className="text-xs text-muted-foreground">Device: GPS→H3→proof • Server: verify</p>
    </div>
  )
}

const ShadowCheckDemo = () => {
  const [timeSlider, setTimeSlider] = useState([12])
  const [result, setResult] = useState<"match" | "mismatch" | null>(null)

  const analyzePhoto = () => {
    // Mock analysis based on time
    const isMatch = timeSlider[0] >= 10 && timeSlider[0] <= 14
    setResult(isMatch ? "match" : "mismatch")
  }

  return (
    <div className="space-y-3 p-3 bg-muted rounded-lg">
      <div className="aspect-video bg-background rounded border flex items-center justify-center">
        <img
          src="/outdoor-photo-with-shadows.jpg"
          alt="Sample outdoor photo"
          className="max-w-full max-h-full object-contain rounded"
        />
      </div>
      <div className="space-y-2">
        <label className="text-xs font-medium">Time: {timeSlider[0]}:00</label>
        <Slider value={timeSlider} onValueChange={setTimeSlider} max={24} min={6} step={1} className="w-full" />
      </div>
      <Button size="sm" onClick={analyzePhoto} className="w-full">
        Analyze Shadow
      </Button>
      {result && (
        <Badge className={result === "match" ? "bg-green-500" : "bg-red-500"}>
          {result === "match" ? "Match" : "Mismatch"}
        </Badge>
      )}
    </div>
  )
}

const MotionIMUDemo = () => {
  const [selectedClip, setSelectedClip] = useState<"live" | "replay">("live")
  const [validated, setValidated] = useState<boolean | null>(null)

  const validateMotion = () => {
    setValidated(selectedClip === "live")
  }

  return (
    <div className="space-y-3 p-3 bg-muted rounded-lg">
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant={selectedClip === "live" ? "default" : "outline"}
          size="sm"
          onClick={() => setSelectedClip("live")}
        >
          Live Clip
        </Button>
        <Button
          variant={selectedClip === "replay" ? "default" : "outline"}
          size="sm"
          onClick={() => setSelectedClip("replay")}
        >
          Replay Clip
        </Button>
      </div>
      <div className="aspect-video bg-background rounded border flex items-center justify-center">
        <div className="text-center space-y-2">
          <Video className="w-8 h-8 mx-auto text-muted-foreground" />
          <p className="text-xs">{selectedClip === "live" ? "Live Motion" : "Screen Replay"}</p>
        </div>
      </div>
      <div className="h-8 bg-background rounded border flex items-center px-2">
        <div className="text-xs text-muted-foreground">IMU: {selectedClip === "live" ? "📈 Active" : "📊 Static"}</div>
      </div>
      <Button size="sm" onClick={validateMotion} className="w-full">
        Validate
      </Button>
      {validated !== null && (
        <Badge className={validated ? "bg-green-500" : "bg-red-500"}>{validated ? "Motion-Verified" : "Redo"}</Badge>
      )}
    </div>
  )
}

const TrustLedgerDemo = () => {
  const [score, setScore] = useState(650)
  const [vcMinted, setVcMinted] = useState(false)

  const addPoints = (points: number, action: string) => {
    const newScore = Math.min(1000, score + points)
    setScore(newScore)
    if (newScore >= 800 && !vcMinted) {
      setVcMinted(true)
    }
  }

  return (
    <div className="space-y-3 p-3 bg-muted rounded-lg">
      <div className="text-center">
        <div className="text-2xl font-bold text-blue-600">{score}</div>
        <div className="text-xs text-muted-foreground">Trust Score</div>
        <div className="w-full bg-background rounded-full h-2 mt-2">
          <div className="bg-blue-500 h-2 rounded-full transition-all" style={{ width: `${(score / 1000) * 100}%` }} />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-2">
        <Button size="sm" onClick={() => addPoints(50, "on-time")} variant="outline">
          On-time Proof (+50)
        </Button>
        <Button size="sm" onClick={() => addPoints(30, "clear")} variant="outline">
          Clear Images (+30)
        </Button>
        <Button size="sm" onClick={() => addPoints(-20, "late")} variant="outline">
          Late (-20)
        </Button>
      </div>
      {vcMinted && <Badge className="bg-purple-500 w-full justify-center">🎉 VC Minted</Badge>}
    </div>
  )
}

const MerkleEvidenceDemo = () => {
  const [packGenerated, setPackGenerated] = useState(false)
  const [verified, setVerified] = useState<boolean | null>(null)

  const generatePack = () => {
    setPackGenerated(true)
    // Mock download
    const mockData = { case_id: "L-78231", merkle_proof: "0x1234...", timestamp: Date.now() }
    console.log("Evidence pack:", mockData)
  }

  const verifyPack = () => {
    setVerified(Math.random() > 0.2) // 80% success rate
  }

  return (
    <div className="space-y-3 p-3 bg-muted rounded-lg">
      <Button size="sm" onClick={generatePack} className="w-full">
        <Download className="w-4 h-4 mr-2" />
        Generate Pack
      </Button>
      {packGenerated && (
        <div className="text-xs text-green-600 text-center">✓ evidence_pack_L78231.json downloaded</div>
      )}
      <Button size="sm" onClick={verifyPack} variant="outline" className="w-full bg-transparent">
        Verify Pack
      </Button>
      {verified !== null && (
        <Badge className={verified ? "bg-green-500" : "bg-red-500"}>{verified ? "OK" : "Fail"}</Badge>
      )}
    </div>
  )
}

const SemanticProgressDemo = () => {
  const [coverage, setCoverage] = useState(0)
  const [computed, setComputed] = useState(false)

  const computeProgress = () => {
    setComputed(true)
    // Animate coverage calculation
    let current = 0
    const target = Math.floor(Math.random() * 40) + 60 // 60-100%
    const interval = setInterval(() => {
      current += 2
      setCoverage(current)
      if (current >= target) {
        clearInterval(interval)
        setCoverage(target)
      }
    }, 50)
  }

  return (
    <div className="space-y-3 p-3 bg-muted rounded-lg">
      <div className="grid grid-cols-2 gap-2">
        <div className="text-center">
          <div className="aspect-square bg-background rounded border flex items-center justify-center">
            <img
              src="/construction-before.jpg"
              alt="Before"
              className="max-w-full max-h-full object-contain rounded"
            />
          </div>
          <div className="text-xs mt-1">Before</div>
        </div>
        <div className="text-center">
          <div className="aspect-square bg-background rounded border flex items-center justify-center">
            <img
              src="/construction-after.jpg"
              alt="After"
              className="max-w-full max-h-full object-contain rounded"
            />
          </div>
          <div className="text-xs mt-1">After</div>
        </div>
      </div>
      <Button size="sm" onClick={computeProgress} className="w-full">
        Compute Progress
      </Button>
      {computed && (
        <div className="space-y-2">
          <div className="text-center">
            <div className="text-xl font-bold text-green-600">{coverage}%</div>
            <div className="text-xs text-muted-foreground">Coverage</div>
          </div>
          <div className="aspect-video bg-background rounded border relative overflow-hidden">
            <div className="absolute inset-0 bg-green-500 opacity-30" style={{ width: `${coverage}%` }} />
            <div className="absolute inset-0 flex items-center justify-center text-xs">Progress Overlay</div>
          </div>
        </div>
      )}
    </div>
  )
}

const PSIRadarDemo = () => {
  const [formData, setFormData] = useState({
    gstin: "",
    invoice: "",
    date: "",
    total: "",
  })
  const [risk, setRisk] = useState<"High" | "Med" | "Low" | null>(null)

  const checkDuplicate = () => {
    // Mock PSI check
    const risks = ["High", "Med", "Low"] as const
    setRisk(risks[Math.floor(Math.random() * risks.length)])
  }

  return (
    <div className="space-y-3 p-3 bg-muted rounded-lg">
      <div className="grid grid-cols-2 gap-2">
        <Input
          placeholder="GSTIN"
          value={formData.gstin}
          onChange={(e) => setFormData({ ...formData, gstin: e.target.value })}
          className="text-xs"
        />
        <Input
          placeholder="Invoice #"
          value={formData.invoice}
          onChange={(e) => setFormData({ ...formData, invoice: e.target.value })}
          className="text-xs"
        />
        <Input
          placeholder="Date"
          value={formData.date}
          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          className="text-xs"
        />
        <Input
          placeholder="Total"
          value={formData.total}
          onChange={(e) => setFormData({ ...formData, total: e.target.value })}
          className="text-xs"
        />
      </div>
      <Button size="sm" onClick={checkDuplicate} className="w-full">
        Check Duplicates
      </Button>
      {risk && (
        <Badge className={risk === "High" ? "bg-red-500" : risk === "Med" ? "bg-yellow-500" : "bg-green-500"}>
          Risk: {risk}
        </Badge>
      )}
    </div>
  )
}

const innovations = [
  {
    id: "zk_geofence",
    title: "Zero-Knowledge Geofence Proof",
    badge: "ZK-Verified",
    badgeColor: "bg-green-500",
    desc: "Prove capture is inside the allowed zone without exposing exact GPS; privacy with integrity.",
    how: "H3 spatial indexing + zero-knowledge proof; server verifies proof.",
    Demo: ZKGeofenceDemo,
  },
  {
    id: "shadowcheck",
    title: "ShadowCheck",
    badge: "Physics-Verified",
    badgeColor: "bg-yellow-500",
    desc: "Catch re-dated photos by comparing sun/shadow physics to claimed time & location.",
    how: "Predicted solar azimuth vs detected shadow edge vector.",
    Demo: ShadowCheckDemo,
  },
  {
    id: "motion_imu",
    title: "Live Motion + IMU Path-Lock",
    badge: "Motion-Verified",
    badgeColor: "bg-purple-500",
    desc: 'Defeats replay/screen fraud using a guided "pan→tilt→hold" choreo tied to phone sensors.',
    how: "Gyro/accel trace + optical-flow shape must match template.",
    Demo: MotionIMUDemo,
  },
  {
    id: "trust_ledger",
    title: "Gamified Trust Ledger",
    badge: "Trust Score: 850",
    badgeColor: "bg-blue-500",
    desc: "Points for timely/clear proofs build a portable Trust Score; mint as a DID verifiable credential the user controls.",
    how: "Event→score rules; VC issued at threshold.",
    Demo: TrustLedgerDemo,
  },
  {
    id: "merkle_evidence",
    title: "Merkle-Anchored Evidence Pack",
    badge: "Tamper-Evident",
    badgeColor: "bg-indigo-500",
    desc: "Daily Merkle root anchored on chain; each case exports a pack with proof path for irrefutable audits.",
    how: "Batch→merkleRoot; verify pack vs root.",
    Demo: MerkleEvidenceDemo,
  },
  {
    id: "semantic_progress",
    title: "Semantic Progress Verifier (Repairs)",
    badge: "Progress %",
    badgeColor: "bg-orange-500",
    desc: 'Turn "looks done" into measurable coverage % for milestone gating.',
    how: "Before/After segmentation (mock) → change mask → % coverage.",
    Demo: SemanticProgressDemo,
  },
  {
    id: "psi_radar",
    title: "PSI Duplicate-Invoice Radar",
    badge: "Risk: —",
    badgeColor: "bg-red-500",
    desc: "Detect reused invoices/UTRs across districts without sharing raw documents.",
    how: "HMAC/Bloom tokens + private set intersection.",
    Demo: PSIRadarDemo,
  },
]

export function AITrustTab() {
  const [sahayakActive, setSahayakActive] = useState(false)
  const [marketplaceUnlocked, setMarketplaceUnlocked] = useState(false)

  const playSahayakDemo = () => {
    setSahayakActive(true)
    setTimeout(() => setSahayakActive(false), 3000)
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold text-balance">AI & Trust — Live Demo Cards</h2>
        <p className="text-xl text-muted-foreground text-pretty">Interactive AI Lab with 7 live demo widgets</p>
      </div>

      {/* AI Innovations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {innovations.map((innovation) => (
          <InnovationCard key={innovation.id} {...innovation} />
        ))}
      </div>

      {/* Mini Empowerment Row */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold">Beneficiary Empowerment</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4 text-center space-y-3">
              <Mic className="w-8 h-8 text-accent mx-auto" />
              <div>
                <h4 className="font-medium">AI "Sahayak" Assistant</h4>
                <p className="text-sm text-muted-foreground">Voice guidance in local dialect</p>
              </div>
              <Button size="sm" onClick={playSahayakDemo} className={sahayakActive ? "animate-pulse" : ""}>
                {sahayakActive ? "🎤 Playing..." : "Demo Voice Q&A"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center space-y-3">
              <ShoppingCart className="w-8 h-8 text-accent mx-auto" />
              <div>
                <h4 className="font-medium">Marketplace Linkage</h4>
                <p className="text-sm text-muted-foreground">Connect with suppliers post-verification</p>
              </div>
              <Badge
                className={marketplaceUnlocked ? "bg-green-500" : "bg-gray-400"}
                onClick={() => setMarketplaceUnlocked(!marketplaceUnlocked)}
              >
                {marketplaceUnlocked ? "🔓 Unlocked" : "🔒 Locked"}
              </Badge>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center space-y-3">
              <GraduationCap className="w-8 h-8 text-accent mx-auto" />
              <div>
                <h4 className="font-medium">Federated Learning</h4>
                <p className="text-sm text-muted-foreground">On-device model updates only</p>
              </div>
              <div className="group relative">
                <Badge variant="outline" className="cursor-help">
                  <Lock className="w-3 h-3 mr-1" />
                  Privacy-First
                </Badge>
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                  No raw media leaves device
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
