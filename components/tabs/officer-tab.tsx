"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Label } from "@/components/ui/label"
import { CaseDrawer } from "@/components/case-drawer"
import demoCase from "@/data/demo_case.json"
import type React from "react"
import Video from "@/components/video" // Import Video component
import Download from "@/components/download" // Import Download component
import User from "@/components/user" // Import User component
import { Progress } from "@/components/ui/progress" // import Progress
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import seedCases from "@/data/seed_cases.json"
import {
  Plus, Eye, CheckCircle, MessageCircle, XCircle,
  Search, Calendar, SlidersHorizontal, Play, RotateCcw,
  Bot, ShoppingCart, ShieldCheck, UserPlus,
} from "lucide-react"
const getLatestUtilization = (loanId: string) => {
  try {
    const raw = localStorage.getItem(`luv-utilization-latest-${loanId}`)
    return raw ? Number(raw) : 0
  } catch {
    return 0
  }
}
const getVerifiedTotal = (loanId: string) => {
  try {
    const raw = localStorage.getItem(`luv-verified-total-${loanId}`)
    return raw ? Number(raw) : 0
  } catch {
    return 0
  }
}

const SCHEME_CATEGORIES: Record<string, string[]> = {
  NBCFDC: ["Term Loan", "Microfinance Loan", "Skill Development Loan", "Education Loan", "Livelihood Loan"],
  NSFDC: [
    "General Term Loan",
    "Micro-Credit Loan",
    "Education Loan",
    "Skill Development Loan",
    "Entrepreneurial Development Loan",
  ],
  NSKFDC: [
    "Self-Employment Scheme for Liberation & Rehabilitation of Safai Karamcharis (SRMS)",
    "Loans for Sanitation Equipment",
    "Loans for Small Businesses",
    "Skill Development Loan",
  ],
} // scheme to loan-type options mapping

const mockCases = [
  {
    ...demoCase,
    id: "L-78231",
    beneficiary: "Rajesh Kumar",
    category: "Physical Asset",
    risk: "LOW",
    due: "2024-01-22",
    status: "pending_review",
    ai_score: 92,
    media: [
      {
        type: "photo",
        url: "/duke-390-motorcycle-front-view.jpg",
        timestamp: "2024-01-20T10:30:00Z",
        gps_verified: true,
        motion_verified: true,
      },
    ],
  },
  {
    id: "L-78232",
    beneficiary: "Priya Sharma",
    category: "Home Repair",
    risk: "MEDIUM",
    due: "2024-01-20",
    status: "pending_review",
    amount: "₹8,50,000",
    asset: "Kitchen Renovation",
    ai_score: 78,
    media: [
      {
        type: "photo",
        url: "/kitchen-renovation-before.png",
        timestamp: "2024-01-19T14:15:00Z",
        gps_verified: true,
        motion_verified: false,
      },
    ],
  },
  {
    id: "L-78233",
    beneficiary: "Amit Singh",
    category: "Education Fees",
    risk: "LOW",
    due: "2024-01-25",
    status: "approved",
    amount: "₹2,50,000",
    asset: "MBA Fees - IIM",
    ai_score: 95,
    media: [
      {
        type: "document",
        url: "/mba-admission-letter.jpg",
        timestamp: "2024-01-18T09:00:00Z",
        gps_verified: true,
        motion_verified: true,
      },
    ],
  },
  {
    id: "L-78234",
    beneficiary: "Sunita Devi",
    category: "Physical Asset",
    risk: "HIGH",
    due: "2024-01-18",
    status: "query_sent",
    amount: "₹15,00,000",
    asset: "Tractor - Mahindra 575",
    ai_score: 65,
    media: [
      {
        type: "photo",
        url: "/mahindra-tractor-in-field.jpg",
        timestamp: "2024-01-17T16:45:00Z",
        gps_verified: false,
        motion_verified: true,
      },
    ],
  },
]

type CaseStatus = "pending_review" | "approved" | "rejected" | "query_sent" | "pending_citizen_submission"
type RiskLevel = "LOW" | "MEDIUM" | "HIGH"

const InnovationCard = ({
  id,
  title,
  badge,
  desc,
  how,
  Demo,
  badgeColor = "bg-blue-500",
  onPass,
  onFail,
}: {
  id: string
  title: string
  badge?: string
  desc: string
  how: string
  Demo: React.FC<{ onPass?: () => void; onFail?: () => void }>
  badgeColor?: string
  onPass?: () => void
  onFail?: () => void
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
          <Demo onPass={onPass} onFail={onFail} />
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

const getProcessDetails = (id: string) => {
  const details: Record<string, string> = {
    zk_geofence: "GPS→H3 grid→ZK proof generation",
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
    motion_imu: "Device-dependent, requires steady hands",
    trust_ledger: "Threshold-based, manual review for edge cases",
    merkle_evidence: "Daily batching, blockchain dependency",
    semantic_progress: "Visual progress only, weather dependent",
    psi_radar: "Hash collisions possible, periodic updates needed",
  }
  return details[id] || "Standard AI model limitations apply"
}

const ZKGeofenceDemo = ({ onPass, onFail }: { onPass?: () => void; onFail?: () => void }) => {
  const [isInside, setIsInside] = useState(true)
  const [proofGenerated, setProofGenerated] = useState(false)

  const generateProof = () => {
    setProofGenerated(true)
    if (isInside) {
      onPass?.()
    } else {
      onFail?.()
    }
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


const MotionIMUDemo = ({ onPass, onFail }: { onPass?: () => void; onFail?: () => void }) => {
  const [selectedClip, setSelectedClip] = useState<"live" | "replay">("live")
  const [validated, setValidated] = useState<boolean | null>(null)

  const validateMotion = () => {
    const isValid = selectedClip === "live"
    setValidated(isValid)
    if (isValid) {
      onPass?.()
    } else {
      onFail?.()
    }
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

const TrustLedgerDemo = ({ onPass, onFail }: { onPass?: () => void; onFail?: () => void }) => {
  const [score, setScore] = useState(650)
  const [vcMinted, setVcMinted] = useState(false)

  const addPoints = (points: number, action: string) => {
    const newScore = Math.min(1000, score + points)
    setScore(newScore)
    if (newScore >= 800 && !vcMinted) {
      setVcMinted(true)
      onPass?.()
    } else if (points < 0) {
      onFail?.()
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

const MerkleEvidenceDemo = ({ onPass, onFail }: { onPass?: () => void; onFail?: () => void }) => {
  const [packGenerated, setPackGenerated] = useState(false)
  const [verified, setVerified] = useState<boolean | null>(null)

  const generatePack = () => {
    setPackGenerated(true)
    const mockData = { case_id: "L-78231", merkle_proof: "0x1234...", timestamp: Date.now() }
    console.log("Evidence pack:", mockData)
  }

  const verifyPack = () => {
    const isValid = Math.random() > 0.2
    setVerified(isValid)
    if (isValid) {
      onPass?.()
    } else {
      onFail?.()
    }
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

const SemanticProgressDemo = ({ onPass, onFail }: { onPass?: () => void; onFail?: () => void }) => {
  const [coverage, setCoverage] = useState(0)
  const [computed, setComputed] = useState(false)

  const computeProgress = () => {
    setComputed(true)
    let current = 0
    const target = Math.floor(Math.random() * 40) + 60
    const interval = setInterval(() => {
      current += 2
      setCoverage(current)
      if (current >= target) {
        clearInterval(interval)
        setCoverage(target)
        if (target >= 80) {
          onPass?.()
        } else {
          onFail?.()
        }
      }
    }, 50)
  }

  return (
    <div className="space-y-3 p-3 bg-muted rounded-lg">
      <div className="grid grid-cols-2 gap-2">
        <div className="text-center">
          <div className="aspect-square bg-background rounded border flex items-center justify-center">
            <img src="/construction-before.jpg" alt="Before" className="max-w-full max-h-full object-contain rounded" />
          </div>
          <div className="text-xs mt-1">Before</div>
        </div>
        <div className="text-center">
          <div className="aspect-square bg-background rounded border flex items-center justify-center">
            <img src="/construction-after.jpg" alt="After" className="max-w-full max-h-full object-contain rounded" />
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

const PSIRadarDemo = ({ onPass, onFail }: { onPass?: () => void; onFail?: () => void }) => {
  const [formData, setFormData] = useState({
    gstin: "",
    invoice: "",
    date: "",
    total: "",
  })
  const [risk, setRisk] = useState<"High" | "Med" | "Low" | null>(null)

  const checkDuplicate = () => {
    const risks = ["High", "Med", "Low"] as const
    const selectedRisk = risks[Math.floor(Math.random() * risks.length)]
    setRisk(selectedRisk)
    if (selectedRisk === "Low") {
      onPass?.()
    } else {
      onFail?.()
    }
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

const getCitizenMedia = (loanId: string) => {
  try {
    const raw = localStorage.getItem(`luv-media-${loanId}`)
    const items: Array<{ type: string; dataUrl: string; ts: number }> = raw ? JSON.parse(raw) : []
    return items.map((m) => ({
      type: m.type,
      url: m.dataUrl,
      timestamp: new Date(m.ts).toISOString(),
      gps_verified: false,
      motion_verified: false,
    }))
  } catch {
    return []
  }
}


export function OfficerTab() {
  const reloadBeneficiaries = () => {
  try {
    const saved = localStorage.getItem("luv-beneficiaries")
    setBeneficiaries(saved ? JSON.parse(saved) : [])
  } catch {
    setBeneficiaries([])
  }
}
  const [selectedCase, setSelectedCase] = useState<any>(null)
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [filterRisk, setFilterRisk] = useState<string>("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [queryMessage, setQueryMessage] = useState("")
  const [isQueryDialogOpen, setIsQueryDialogOpen] = useState(false)
  const [queryForCaseId, setQueryForCaseId] = useState<string | null>(null);
  // const [cases, setCases] = useState(mockCases)
  const [cases, setCases] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState("verification")
  const [demoResults, setDemoResults] = useState({
    zk: null as boolean | null,
    imu: null as boolean | null,
    trust: null as boolean | null,
    merkle: null as boolean | null,
    progress: null as boolean | null,
    psi: null as boolean | null,
  })
  const [sahayakActive, setSahayakActive] = useState(false)
  const [marketplaceUnlocked, setMarketplaceUnlocked] = useState(false)
  const [showBeneficiaryForm, setShowBeneficiaryForm] = useState(false)
  const [beneficiaryForm, setBeneficiaryForm] = useState({
    loanId: "",
    phoneNumber: "",
    name: "",
    scheme: "", // added field
    category: "",
    amount: "", 
    loanAgreement: null as File | null,
  }) // add scheme to beneficiary form state
  const [beneficiaries, setBeneficiaries] = useState<any[]>([])
const buildCaseForDrawer = (c: any) => {
  const base: any = demoCase; // guarantees deep sections exist

  const media =
    (c.media && c.media.length ? c.media : base.media || []).concat(getCitizenMedia(c.id));

  return {
    ...base,            // start with full demo structure
    ...c,               // overlay row-specific fields
    id: c.id,
    beneficiary: c.beneficiary ?? base.beneficiary ?? "",
    status: c.status ?? base.status ?? "pending_review",
    risk: c.risk ?? base.risk ?? "LOW",
    ai_score: typeof c.ai_score === "number" ? c.ai_score : (base.ai_score ?? 0),
    due: c.due ?? base.due ?? "",
    amount: c.amount ?? base.amount ?? "",
    asset: c.asset ?? base.asset ?? "",
    scheme: c.scheme ?? base.scheme ?? "",
    loanType: c.loanType ?? c.category ?? base.loanType ?? base.category ?? "",
    category: c.category ?? base.category ?? "",
    media,              // ensure array and add citizen uploads
  };
};


  const saveCases = (list: any[]) => {
    try {
      localStorage.setItem("luv-officer-cases", JSON.stringify(list))
    } catch {}
  }

  const mergeByIdPreferIncoming = (base: any[], additions: any[]) => {
    const map = new Map<string, any>()
    for (const c of base) map.set(c.id, { ...c })
    for (const add of additions) {
      const prev = map.get(add.id)
      if (!prev) {
        map.set(add.id, { ...add })
      } else {
        const merged: any = { ...prev }
        Object.keys(add).forEach((k) => {
          const v = (add as any)[k]
          if (v !== null && v !== undefined && v !== "") merged[k] = v
        })
        map.set(add.id, merged)
      }
    }
    return Array.from(map.values())
  }

  useEffect(() => {
    try {
      const raw = localStorage.getItem("luv-officer-cases")
      if (!raw) {
        // initialize from seed
        setCases(seedCases as any[])
        saveCases(seedCases as any[])
        // initialize utilization keys if provided in seed
        ;(seedCases as any[]).forEach((c) => {
          const id = c.id
          if (typeof c.verifiedInvoiceTotal === "number") {
            const key = `luv-verified-total-${id}`
            if (localStorage.getItem(key) === null) localStorage.setItem(key, String(c.verifiedInvoiceTotal))
          }
          if (typeof c.beneficiaryUtilizationAmount === "number") {
            const key2 = `luv-utilization-latest-${id}`
            if (localStorage.getItem(key2) === null) localStorage.setItem(key2, String(c.beneficiaryUtilizationAmount))
          }
        })
      } else {
        const persisted = JSON.parse(raw) as any[]
        // ensure seed present but don't duplicate; prefer persisted values
        const merged = mergeByIdPreferIncoming(seedCases as any[], persisted)
        setCases(merged)
        saveCases(merged)
        // seed verified/utilization if missing keys
        ;(seedCases as any[]).forEach((c) => {
          const id = c.id
          const vk = `luv-verified-total-${id}`
          const uk = `luv-utilization-latest-${id}`
          if (localStorage.getItem(vk) === null && typeof c.verifiedInvoiceTotal === "number") {
            localStorage.setItem(vk, String(c.verifiedInvoiceTotal))
          }
          if (localStorage.getItem(uk) === null && typeof c.beneficiaryUtilizationAmount === "number") {
            localStorage.setItem(uk, String(c.beneficiaryUtilizationAmount))
          }
        })
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const savedBeneficiaries = localStorage.getItem("luv-beneficiaries")
    if (savedBeneficiaries) {
      setBeneficiaries(JSON.parse(savedBeneficiaries))
    }
  }, [])
// Re-render OfficerTab whenever beneficiary updates localStorage
const [lsVersion, setLsVersion] = useState(0)
useEffect(() => {
  const bump = () => setLsVersion(v => v + 1)

  const onStorage = (e: StorageEvent) => {
    if (!e.key) return
    // util/verified amounts → just bump % bar
    if (e.key.startsWith("luv-utilization-latest-") || e.key.startsWith("luv-verified-total-")) {
      bump()
    }
    // beneficiaries list/status updated by citizen → reload it
    if (e.key === "luv-beneficiaries") {
      reloadBeneficiaries()
    }
  }

  // custom event you dispatch from CitizenTab after upload
  const onCustom = () => reloadBeneficiaries()

  window.addEventListener("storage", onStorage)
  window.addEventListener("luv-storage-updated", onCustom)
  document.addEventListener("visibilitychange", onCustom)

  return () => {
    window.removeEventListener("storage", onStorage)
    window.removeEventListener("luv-storage-updated", onCustom)
    document.removeEventListener("visibilitychange", onCustom)
  }
}, [])


  // const allCases = useMemo(() => {
  //   const beneficiaryCases = beneficiaries.map((b) => ({
  //     id: b.loanId,
  //     beneficiary: b.name || `+91-${b.phoneNumber}`,
  //     category: b.category,
  //     ai_score: 0,
  //     risk: "LOW" as const,
  //     due: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
  //     status: "pending_citizen_submission" as const,
  //     created: new Date(b.createdAt).toLocaleDateString(),
  //   }))
  //   return [...cases, ...beneficiaryCases]
  // }, [beneficiaries])
const allCases = useMemo(() => {
  const beneficiaryCases = beneficiaries.map((b) => ({
    id: b.loanId,
    beneficiary: b.name || `+91-${b.phoneNumber}`,
    category: b.category,
    ai_score: 0,
    risk: "LOW" as const,
    due: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
    status: (b.status as any) || "pending_citizen_submission",
    created: new Date(b.createdAt).toLocaleDateString(),
  }))
  return [...cases, ...beneficiaryCases]
}, [beneficiaries, cases, lsVersion])


  const filteredCases = allCases.filter((case_) => {
    const matchesSearch =
      case_.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      case_.beneficiary.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === "all" || case_.status === filterStatus
    const matchesRisk = filterRisk === "all" || case_.risk === filterRisk
    return matchesSearch && matchesStatus && matchesRisk
  })

  const getRiskBadgeColor = (risk: RiskLevel) => {
    switch (risk) {
      case "LOW":
        return "bg-green-100 text-green-800 border-green-200"
      case "MEDIUM":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "HIGH":
        return "bg-red-100 text-red-800 border-red-200"
    }
  }

  const getStatusBadgeColor = (status: CaseStatus) => {
    switch (status) {
      case "pending_review":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "approved":
        return "bg-green-100 text-green-800 border-green-200"
      case "rejected":
        return "bg-red-100 text-red-800 border-red-200"
      case "query_sent":
        return "bg-orange-100 text-orange-800 border-orange-200"
      case "pending_citizen_submission":
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

const writeBeneficiaries = (next: any[]) =>
  localStorage.setItem("luv-beneficiaries", JSON.stringify(next))

const handleApprove = (caseId: string) => {
  setCases(prev => prev.map(c => c.id === caseId ? { ...c, status: "approved" as CaseStatus } : c))
  setBeneficiaries(prev => {
    const next = prev.map(b => b.loanId === caseId ? { ...b, status: "approved" } : b)
    writeBeneficiaries(next)
    return next
  })
}

const handleReject = (caseId: string) => {
  setCases(prev => prev.map(c => c.id === caseId ? { ...c, status: "rejected" as CaseStatus } : c))
  setBeneficiaries(prev => {
    const next = prev.map(b => b.loanId === caseId ? { ...b, status: "rejected" } : b)
    writeBeneficiaries(next)
    return next
  })
}

const handleSendQuery = (caseId: string) => {
  setCases(prev => prev.map(c => c.id === caseId ? { ...c, status: "query_sent" as CaseStatus } : c))
  setBeneficiaries(prev => {
    const next = prev.map(b => b.loanId === caseId ? { ...b, status: "query_sent" } : b)
    writeBeneficiaries(next)
    return next
  })
  setIsQueryDialogOpen(false)
  setQueryMessage("")
}


  const handleDemoPass = (demoId: keyof typeof demoResults) => {
    setDemoResults((prev) => ({ ...prev, [demoId]: true }))
  }

  const handleDemoFail = (demoId: keyof typeof demoResults) => {
    setDemoResults((prev) => ({ ...prev, [demoId]: false }))
  }

  const runAllDemos = () => {
    // Simulate running all demos with random results
    const results = {
      zk: Math.random() > 0.3,
      imu: Math.random() > 0.3,
      trust: Math.random() > 0.3,
      merkle: Math.random() > 0.3,
      progress: Math.random() > 0.3,
      psi: Math.random() > 0.3,
    }
    setDemoResults(results)
  }

  const resetDemos = () => {
    setDemoResults({
      zk: null,
      imu: null,
      trust: null,
      merkle: null,
      progress: null,
      psi: null,
    })
  }

  const playSahayakDemo = () => {
    setSahayakActive(true)
    setTimeout(() => setSahayakActive(false), 3000)
  }

  const innovations = [
    {
      id: "zk_geofence",
      title: "Zero-Knowledge Geofence Proof",
      badge: "ZK-Verified",
      badgeColor: "bg-green-500",
      desc: "Prove capture is inside the allowed zone without exposing exact GPS; privacy with integrity.",
      how: "H3 spatial indexing + zero-knowledge proof; server verifies proof.",
      Demo: (props: any) => (
        <ZKGeofenceDemo {...props} onPass={() => handleDemoPass("zk")} onFail={() => handleDemoFail("zk")} />
      ),
    },
    {
      id: "motion_imu",
      title: "Live Motion + IMU Path-Lock",
      badge: "Motion-Verified",
      badgeColor: "bg-purple-500",
      desc: 'Defeats replay/screen fraud using a guided "pan→tilt→hold" choreo tied to phone sensors.',
      how: "Gyro/accel trace + optical-flow shape must match template.",
      Demo: (props: any) => (
        <MotionIMUDemo {...props} onPass={() => handleDemoPass("imu")} onFail={() => handleDemoFail("imu")} />
      ),
    },
    {
      id: "trust_ledger",
      title: "Gamified Trust Ledger",
      badge: "Trust Score: 850",
      badgeColor: "bg-blue-500",
      desc: "Points for timely/clear proofs build a portable Trust Score; mint as a DID verifiable credential the user controls.",
      how: "Event→score rules; VC issued at threshold.",
      Demo: (props: any) => (
        <TrustLedgerDemo {...props} onPass={() => handleDemoPass("trust")} onFail={() => handleDemoFail("trust")} />
      ),
    },
    {
      id: "merkle_evidence",
      title: "Merkle-Anchored Evidence Pack",
      badge: "Tamper-Evident",
      badgeColor: "bg-indigo-500",
      desc: "Daily Merkle root anchored on chain; each case exports a pack with proof path for irrefutable audits.",
      how: "Batch→merkleRoot; verify pack vs root.",
      Demo: (props: any) => (
        <MerkleEvidenceDemo
          {...props}
          onPass={() => handleDemoPass("merkle")}
          onFail={() => handleDemoFail("merkle")}
        />
      ),
    },
    {
      id: "semantic_progress",
      title: "Semantic Progress Verifier (Repairs)",
      badge: "Progress %",
      badgeColor: "bg-orange-500",
      desc: 'Turn "looks done" into measurable coverage % for milestone gating.',
      how: "Before/After segmentation (mock) → change mask → % coverage.",
      Demo: (props: any) => (
        <SemanticProgressDemo
          {...props}
          onPass={() => handleDemoPass("progress")}
          onFail={() => handleDemoFail("progress")}
        />
      ),
    },
    {
      id: "psi_radar",
      title: "PSI Duplicate-Invoice Radar",
      badge: "Risk: —",
      badgeColor: "bg-red-500",
      desc: "Detect reused invoices/UTRs across districts without sharing raw documents.",
      how: "HMAC/Bloom tokens + private set intersection.",
      Demo: (props: any) => (
        <PSIRadarDemo {...props} onPass={() => handleDemoPass("psi")} onFail={() => handleDemoFail("psi")} />
      ),
    },
  ]

  const getSummaryChips = () => {
    const chips = []
    Object.entries(demoResults).forEach(([key, result]) => {
      if (result !== null) {
        chips.push(
          <Badge key={key} className={result ? "bg-green-500" : "bg-red-500"} variant="outline">
            {key.toUpperCase()}: {result ? "✓" : "✗"}
          </Badge>,
        )
      }
    })
    return chips
  }

  const handleCreateBeneficiary = () => {
    if (
      !beneficiaryForm.loanId ||
      !beneficiaryForm.phoneNumber ||
      !beneficiaryForm.scheme ||
      !beneficiaryForm.category
    ) {
      return
    }

    const newBeneficiary = {
      ...beneficiaryForm,
      createdAt: new Date().toISOString(),
      amount: beneficiaryForm.amount,
      id: Date.now().toString(),
    }

    const updatedBeneficiaries = [...beneficiaries, newBeneficiary]
    setBeneficiaries(updatedBeneficiaries)
    localStorage.setItem("luv-beneficiaries", JSON.stringify(updatedBeneficiaries))

    // Reset form
    setBeneficiaryForm({
      loanId: "",
      phoneNumber: "",
      name: "",
      scheme: "", // reset scheme
      category: "",
      amount: "",
      loanAgreement: null,
    })
    setShowBeneficiaryForm(false)
  }

  const renderBeneficiaryForm = () => (
    <Dialog open={showBeneficiaryForm} onOpenChange={setShowBeneficiaryForm}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create Beneficiary Loan Verification</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="loanId">Loan ID</Label>
            <Input
              id="loanId"
              value={beneficiaryForm.loanId}
              onChange={(e) => setBeneficiaryForm((prev) => ({ ...prev, loanId: e.target.value }))}
              placeholder="Enter loan ID"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phoneNumber">Phone Number</Label>
            <div className="flex">
              <div className="flex items-center px-3 border border-r-0 rounded-l-md bg-muted text-sm">+91</div>
              <Input
                id="phoneNumber"
                type="tel"
                value={beneficiaryForm.phoneNumber}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "").slice(0, 10)
                  setBeneficiaryForm((prev) => ({ ...prev, phoneNumber: value }))
                }}
                placeholder="10-digit number"
                className="rounded-l-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Name (Optional)</Label>
            <Input
              id="name"
              value={beneficiaryForm.name}
              onChange={(e) => setBeneficiaryForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Beneficiary name"
            />
          </div>
<div className="space-y-2">
  <Label htmlFor="amount">Sanctioned Amount (₹)</Label>
  <Input
    id="amount"
    type="number"
    min={0}
    value={beneficiaryForm.amount}
    onChange={(e) => setBeneficiaryForm(prev => ({ ...prev, amount: e.target.value }))}
    placeholder="e.g., 250000"
  />
</div>

          <div className="space-y-2">
            <Label htmlFor="scheme">Type of Scheme</Label>
            <Select
              value={beneficiaryForm.scheme}
              onValueChange={(value) => {
                setBeneficiaryForm((prev) => ({
                  ...prev,
                  scheme: value,
                  category: "", // reset category when scheme changes
                }))
              }}
            >
              
              <SelectTrigger id="scheme">
                <SelectValue placeholder="Select scheme" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NBCFDC">NBCFDC</SelectItem>
                <SelectItem value="NSFDC">NSFDC</SelectItem>
                <SelectItem value="NSKFDC">NSKFDC</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category of Loan</Label>
            <Select
              value={beneficiaryForm.category}
              onValueChange={(value) => setBeneficiaryForm((prev) => ({ ...prev, category: value }))}
              // disabled state gates interaction; shadcn SelectTrigger respects disabled attr
            >
              <SelectTrigger id="category" disabled={!beneficiaryForm.scheme}>
                <SelectValue placeholder={beneficiaryForm.scheme ? "Select loan type" : "Select scheme first"} />
              </SelectTrigger>
              <SelectContent>
                {(SCHEME_CATEGORIES[beneficiaryForm.scheme] || []).map((opt) => (
                  <SelectItem key={opt} value={opt}>
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="loanAgreement">Loan Agreement (PDF)</Label>
            <Input
              id="loanAgreement"
              type="file"
              accept=".pdf"
              onChange={(e) => setBeneficiaryForm((prev) => ({ ...prev, loanAgreement: e.target.files?.[0] || null }))}
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={() => setShowBeneficiaryForm(false)} className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={handleCreateBeneficiary}
              disabled={
                !beneficiaryForm.loanId ||
                !beneficiaryForm.phoneNumber ||
                !beneficiaryForm.scheme ||
                !beneficiaryForm.category
              }
              className="flex-1"
            >
              Create
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )

  const parseRupees = (val?: string) => {
    if (!val) return 0
    const cleaned = val.replace(/[^\d]/g, "")
    return Number.parseInt(cleaned || "0", 10)
  }
  const formatRupees = (num: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(num)

const utilizationForCase = (case_: any) => {
  const total = parseRupees(case_.amount)
  const verified = getVerifiedTotal(case_.id)
  const beneficiaryUtil = getLatestUtilization(case_.id)
  const rawSpent = (verified || 0) + (beneficiaryUtil || 0)

  if (!total || total <= 0) {
    // Show the raw ₹ used even if sanctioned total is unknown
    return { total: 0, spent: rawSpent, remaining: 0, percent: 0, provisional: !verified || verified === 0 }
  }

  const spent = Math.min(total, rawSpent)
  const percent = Math.max(0, Math.min(100, Math.round((spent / total) * 100)))
  const remaining = Math.max(0, total - spent)
  return { total, spent, remaining, percent, provisional: !verified || verified === 0 }
}


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Officer Dashboard</h2>
          <p className="text-muted-foreground">Review and manage loan verification cases</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={() => setShowBeneficiaryForm(true)} className="mr-2">
            <UserPlus className="w-4 h-4 mr-2" />
            Create Beneficiary
          </Button>
          <Badge variant="outline">
            <User className="w-3 h-3 mr-1" />
            Officer: Suresh Patel
          </Badge>
        </div>
      </div>

      {getSummaryChips().length > 0 && (
        <div className="flex flex-wrap gap-2 p-3 bg-muted rounded-lg">
          <span className="text-xs font-medium text-muted-foreground mr-2">Demo Results:</span>
          {getSummaryChips()}
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="verification">Verification Cases</TabsTrigger>
          <TabsTrigger value="ai-trust">AI & Trust</TabsTrigger>
        </TabsList>

        <TabsContent value="verification" className="space-y-6">
          {/* Filters and Search */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-4 items-center">
                <div className="flex items-center space-x-2">
                  <Search className="w-4 h-4 text-muted-foreground" />

                  <Input
                    placeholder="Search by Loan ID or Beneficiary..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64"
                  />
                </div>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending_review">Pending Review</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                    <SelectItem value="query_sent">Query Sent</SelectItem>
                    <SelectItem value="pending_citizen_submission">Pending Citizen Submission</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterRisk} onValueChange={setFilterRisk}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Risk" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Risk</SelectItem>
                    <SelectItem value="LOW">Low</SelectItem>
                    <SelectItem value="MEDIUM">Medium</SelectItem>
                    <SelectItem value="HIGH">High</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm">
                  <SlidersHorizontal className="w-4 h-4 mr-2" />
                  More Filters
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Cases Table */}
          <Card>
            <CardHeader>
              <CardTitle>Verification Cases ({filteredCases.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Loan ID</TableHead>
                    <TableHead>Beneficiary</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>AI Score</TableHead>
                    <TableHead>Risk</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Utilization</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCases.map((case_) => {
                    const util = utilizationForCase(case_)
                    const citizenMedia = getCitizenMedia(case_.id)
                    const thumbs = citizenMedia.slice(0, 3)
                    return (
                      <TableRow key={case_.id} className="cursor-pointer hover:bg-muted/50">
                        <TableCell className="font-medium">{case_.id}</TableCell>
                        <TableCell>
                          {/* Beneficiary name + tiny thumbnails of uploaded photos */}
                          <div>{case_.beneficiary}</div>
                          {thumbs.length > 0 && (
                            <div className="mt-1 flex gap-1">
                              {thumbs.map((m, i) => (
                                <img
                                  key={i}
                                  src={m.url || "/placeholder.svg?height=24&width=24&query=beneficiary uploaded photo"}
                                  alt={`Media ${i + 1}`}
                                  className="w-6 h-6 rounded border object-cover"
                                />
                              ))}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>{case_.category}</TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              case_.ai_score >= 90
                                ? "bg-green-100 text-green-800"
                                : case_.ai_score >= 75
                                  ? "bg-yellow-100 text-yellow-800"
                                  : "bg-red-100 text-red-800"
                            }
                          >
                            {case_.ai_score}%
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getRiskBadgeColor(case_.risk as RiskLevel)}>
                            {case_.risk}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-3 h-3" />

                            <span>{case_.due}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getStatusBadgeColor(case_.status as CaseStatus)}>
                            {case_.status.replace("_", " ")}
                          </Badge>
                        </TableCell>
                        <TableCell className="min-w-[180px]">
                          {/* show "spent of total used" with percentage instead of spent/left */}
                          <div className="space-y-1">
                            <Progress value={util.percent} />
                            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                           <span>
  {util.total
    ? `${formatRupees(util.spent)} of ${formatRupees(util.total)} used`
    : `${formatRupees(util.spent)} used`}
</span>

                              <span>
                                {util.total ? `${util.percent}%` : ""}
                                {util.provisional ? " • Provisional" : ""}
                              </span>
                            </div>
                          </div>
                          {/* </CHANGE> */}
                        </TableCell>
                     <TableCell>
<TooltipProvider>
    <div className="flex space-x-1">
<Dialog>
  <DialogTrigger asChild>
    <div>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedCase(buildCaseForDrawer(case_))}
          >
            <Eye className="w-4 h-4 text-black" />
          </Button>
        </TooltipTrigger>
        <TooltipContent><p>View</p></TooltipContent>
      </Tooltip>
    </div>
  </DialogTrigger>

  <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
    <DialogHeader>
      <DialogTitle>Case Details - {case_.id}</DialogTitle>
    </DialogHeader>

    {selectedCase && (
      <div className="space-y-4">
        <CaseDrawer
          case={selectedCase}
          onApprove={handleApprove}
          onReject={handleReject}
          onQuery={handleSendQuery}
        />
        <div className="flex justify-center pt-4 border-t">
          <Button variant="outline" size="sm" onClick={() => setActiveTab("ai-trust")}>
            Open AI & Trust tab
          </Button>
        </div>
      </div>
    )}
  </DialogContent>
</Dialog>

      {/* APPROVE / QUERY / REJECT – only when pending_review */}
      {case_.status === "pending_review" && (
        <>
          {/* APPROVE */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleApprove(case_.id)}
                className="text-green-600 hover:text-green-700"
              >
                <CheckCircle className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Approve</p>
            </TooltipContent>
          </Tooltip>

{/* SEND QUERY (dialog) */}
<Dialog
  open={isQueryDialogOpen}
  onOpenChange={(open) => {
    setIsQueryDialogOpen(open)
    if (!open) setQueryForCaseId(null) // optional: clear on close
  }}
>
  <DialogTrigger asChild>
    <div>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="text-orange-600 hover:text-orange-700"
            onClick={() => {
              setQueryForCaseId(case_.id)   // ⬅️ capture the row’s ID
              setIsQueryDialogOpen(true)    // ⬅️ open the dialog
            }}
          >
            <MessageCircle className="w-4 h-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Send Query</p>
        </TooltipContent>
      </Tooltip>
    </div>
  </DialogTrigger>

  <DialogContent>
    <DialogHeader>
      <DialogTitle>Send Query - {queryForCaseId ?? case_.id}</DialogTitle>
    </DialogHeader>

    <div className="space-y-4">
      <div>
        <label className="text-sm font-medium">Query Message</label>
        <Textarea
          value={queryMessage}
          onChange={(e) => setQueryMessage(e.target.value)}
          placeholder="Please provide additional documentation for..."
          className="mt-1"
          rows={4}
        />
      </div>
      <div className="flex space-x-2">
        <Button onClick={() => handleSendQuery(queryForCaseId ?? case_.id)} className="flex-1">
          Send Query
        </Button>
        <Button variant="outline" onClick={() => setIsQueryDialogOpen(false)}>
          Cancel
        </Button>
      </div>
    </div>
  </DialogContent>
</Dialog>


          {/* REJECT */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleReject(case_.id)}
                className="text-red-600 hover:text-red-700"
              >
                <XCircle className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Reject</p>
            </TooltipContent>
          </Tooltip>
        </>
      )}
    </div>
  </TooltipProvider>
</TableCell>

                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {cases.filter((c) => c.status === "pending_review").length}
                </div>
                <div className="text-sm text-muted-foreground">Pending Review</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">
                  {cases.filter((c) => c.status === "approved").length}
                </div>
                <div className="text-sm text-muted-foreground">Approved Today</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {cases.filter((c) => c.status === "query_sent").length}
                </div>
                <div className="text-sm text-muted-foreground">Queries Sent</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-red-600">{cases.filter((c) => c.risk === "HIGH").length}</div>
                <div className="text-sm text-muted-foreground">High Risk Cases</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="ai-trust" className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold">AI & Trust — Live Demo Cards</h3>
              <p className="text-muted-foreground">Interactive AI Lab with 6 live demo widgets</p>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={runAllDemos}>
                <Play className="w-4 h-4 mr-2" />
                Run All Demos
              </Button>
              <Button variant="outline" size="sm" onClick={resetDemos}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
            </div>
          </div>

          {/* AI Innovations Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {innovations.map((innovation) => (
              <InnovationCard key={innovation.id} {...innovation} />
            ))}
          </div>

          {/* Mini Empowerment Row */}
          <div className="space-y-4">
            <h4 className="text-xl font-semibold">Beneficiary Empowerment</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4 text-center space-y-3">
                  <Bot className="w-8 h-8 text-accent mx-auto" />

                  <div>
                    <h5 className="font-medium">AI "Sahayak" Assistant</h5>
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
                    <h5 className="font-medium">Marketplace Linkage</h5>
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
                  <ShieldCheck className="w-8 h-8 text-accent mx-auto" />
                  <div>
                    <h5 className="font-medium">Federated Learning</h5>
                    <p className="text-sm text-muted-foreground">On-device model updates only</p>
                  </div>
                  <div className="group relative">
                    <Badge variant="outline" className="cursor-help">
                      <Plus className="w-3 h-3 mr-1" />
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
        </TabsContent>
      </Tabs>

      {/* Beneficiary Form Dialog */}
      {renderBeneficiaryForm()}
    </div>
  )
}
