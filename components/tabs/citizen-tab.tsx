"use client"
import { useState, useRef, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import {
  CheckCircle,
  Clock,
  Camera,
  Video,
  FileText,
  MapPin,
  Upload,
  Home,
  RefreshCw,
  FolderOpen,
  History,
  HelpCircle,
  Mic,
  Languages,
  Shield,
  X,
  AlertTriangle,
  LogOut,
  AlertCircle,
  Circle,
} from "lucide-react"

// Utility to read a File as DataURL (base64)
const readFileAsDataURL = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })

// Save image thumbnails of uploads for this loan into localStorage (append-only)
const persistFilesForOfficer = async (loanId: string, files: UploadedFile[]) => {
  try {
    const key = `luv-media-${loanId}`
    const existingRaw = localStorage.getItem(key)
    const existing: Array<{ type: string; dataUrl: string; ts: number }> = existingRaw ? JSON.parse(existingRaw) : []
    // Only persist images (photos); skip video/docs
    const imageFiles = files.filter((f) => f.type?.startsWith("image/"))
    const dataUrls = await Promise.all(imageFiles.map((f) => readFileAsDataURL(f.file)))
    const additions = dataUrls.map((dataUrl) => ({ type: "photo", dataUrl, ts: Date.now() }))
    const updated = [...existing, ...additions]
    localStorage.setItem(key, JSON.stringify(updated))
  } catch (e) {
    // Silently ignore for demo; no change in UX if persistence fails
  }
}

type Step = {
  id: string
  type: "photo" | "video" | "doc" | "photo_set"
  prompt: string
  duration?: number
  count?: number
  accept?: string[]
  helper?: string // helper text for the header
}

type Category = {
  id: string
  label: string
  steps: Step[]
  ai_checks: string[]
  due_days: number
}

type UploadedFile = {
  id: string
  file: File
  preview: string
  type: string
  geo?: { lat: number; lng: number } 
}

type VerificationItem = {
  id: string
  category_id: string
  step_id: string
  status:
    | "draft"
    | "queued"
    | "uploading"
    | "submitted"
    | "validating_ai"
    | "awaiting_review"
    | "approved"
    | "query_requested"
    | "rejected"
  ai_score?: number
  reason_chips: string[]
  timestamp: Date
  media_type?: string
  files?: UploadedFile[]
}

type Query = {
  id: string
  step_id: string
  message: string
  status: "open" | "resolved_pending_sync"
}

type DocumentUpload = {
  id: string
  name: string
  file?: File
  preview?: string
  ocr_summary?: {
    merchant: string
    date: string
    amount: string
  }
  reason_chips: string[]
}

const getStepCompletionMap = (loanId: string) => {
  try {
    const raw = localStorage.getItem(`luv-step-completion-${loanId}`)
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {}
  } catch {
    return {}
  }
}
// CHANGE: rename the utility function to persistStepCompletion
const persistStepCompletion = (loanId: string, stepId: string, complete: boolean) => {
  try {
    const map = getStepCompletionMap(loanId)
    map[stepId] = complete
    localStorage.setItem(`luv-step-completion-${loanId}`, JSON.JSON.stringify(map))
  } catch {}
}

const getLatestUtilization = (loanId: string) => {
  try {
    const raw = localStorage.getItem(`luv-utilization-latest-${loanId}`)
    return raw ? Number(raw) : 0
  } catch {
    return 0
  }
}
// CHANGE: fix JSON parse/stringify in utilization log
const appendUtilizationLog = (loanId: string, value: number) => {
  try {
    const raw = localStorage.getItem(`luv-utilization-log-${loanId}`)
    const log: Array<{ ts: number; value: number }> = raw ? JSON.parse(raw) : []
    const entry = { ts: Date.now(), value }
    const updated = [...log, entry]
    localStorage.setItem(`luv-utilization-log-${loanId}`, JSON.stringify(updated))
    localStorage.setItem(`luv-utilization-latest-${loanId}`, String(value))
  } catch {}
}

const getVerifiedTotal = (loanId: string) => {
  // If backend verified invoice/UTR total exists, it should be synced into this local key
  try {
    const raw = localStorage.getItem(`luv-verified-total-${loanId}`)
    return raw ? Number(raw) : 0
  } catch {
    return 0
  }
}

const SAMPLE_USER = {
  name: "Rajesh Kumar",
  loan_id: "L-78231",
  geofence_radius: 300,
  expected_asset: "Motorcycle – Duke 390 ABS",
  proof_window_hours: 72,
  language_pref: "HI",
}

const CATEGORIES: Category[] = [
  {
    id: "physical_asset",
    label: "Physical Asset",
    due_days: 2,
    steps: [
      { id: "front_photo", type: "photo", prompt: "Take front photo of asset" },
      { id: "serial_vin", type: "photo", prompt: "Serial/VIN close-up" },
      { id: "context_photo", type: "photo", prompt: "Context photo with surroundings" },
      { id: "pan_video", type: "video", prompt: "8s pan video left to right", duration: 8 },
    ],
    ai_checks: ["object", "serial_ocr", "geo_time", "tamper_duplicate"],
  },
  {
    id: "home_repair",
    label: "Home Repair (Milestones)",
    due_days: 5,
    steps: [
      { id: "baseline_photos", type: "photo_set", prompt: "3 baseline photos", count: 3 },
      { id: "materials_invoice", type: "doc", prompt: "Materials invoice", accept: ["image/*", "application/pdf"] },
      { id: "mid_work_video", type: "video", prompt: "Mid-work progress video" },
      { id: "completion_photos", type: "photo_set", prompt: "3 completion photos", count: 3 },
      { id: "final_bill", type: "doc", prompt: "Final bill", accept: ["image/*", "application/pdf"] },
    ],
    ai_checks: ["progress_semantic", "doc_ocr"],
  },
]

const LOAN_TASKS_MAP: Record<string, Record<string, Step[]>> = {
  NBCFDC: {
    "Term Loan": [
      { id: "loan_doc", type: "doc", prompt: "Upload sanctioned loan invoice/UTR", helper: "Photo/PDF accepted." },
      { id: "asset_id", type: "photo", prompt: "Serial/VIN/Unique ID", helper: "Capture the readable unique ID." },
      { id: "site_proof", type: "photo", prompt: "Site/Work proof photo", helper: "Show the item at the site." },
    ],
  },
  NSFDC: {
    "General Term Loan": [
      { id: "utr_invoice", type: "doc", prompt: "Invoice + UTR proof", helper: "Ensure amount/date are clear." },
      { id: "inst_proof", type: "photo", prompt: "Institution/Worksite proof", helper: "Front gate or signage proof." },
      { id: "id_check", type: "photo", prompt: "Asset/Receipt identifier", helper: "Match with documents." },
    ],
  },
  NSKFDC: {
    "Loans for Sanitation Equipment": [
      { id: "dealer_doc", type: "doc", prompt: "Dealer invoice + UTR", helper: "Upload original bill or PDF." },
      { id: "equipment_serial", type: "photo", prompt: "Equipment serial close-up", helper: "Sharp, well-lit photo." },
      { id: "in_use_photo", type: "photo", prompt: "Equipment-in-use photo", helper: "Show at work location." },
    ],
  },
}

const buildVerificationSteps = (scheme?: string, loanType?: string): Step[] => {
  const core: Step[] = [
    {
      id: "geo_capture",
      type: "photo",
      prompt: "Geo-tagged, time-stamped capture at the site",
      helper: "Ensure GPS is ON; capture a clear photo at the actual site.",
    },
    {
      id: "live_motion",
      type: "video",
      prompt: "Live motion clip — pan → tilt → hold",
      helper: "Record a short live clip to prove it’s not a replay.",
      duration: 6,
    },
  ]

  const loanSpecific = (scheme && loanType && LOAN_TASKS_MAP[scheme]?.[loanType]) || [
    // fallback generic 3 tasks if specific mapping is not defined
    { id: "doc_invoice", type: "doc", prompt: "Invoice/Receipt + UTR", helper: "Upload legible photo/PDF." },
    { id: "unique_id", type: "photo", prompt: "Serial/VIN/Unique ID", helper: "Ensure the code is readable." },
    { id: "site_context", type: "photo", prompt: "Worksite/Institution context", helper: "Show where it is used." },
  ]

  return [...core, ...loanSpecific.slice(0, 3)]
}

const SAMPLE_QUERIES: Query[] = [
  { id: "q1", step_id: "serial_vin", message: "Re-capture VIN close-up", status: "open" },
  { id: "q2", step_id: "context_photo", message: "Need wide shot from street side", status: "open" },
]

const REASON_CHIP_LABELS: Record<string, string> = {
  ASSET_MATCH: "Asset Match",
  VIN_OK: "VIN OK",
  GEO_OK: "Geo OK",
  TIME_WINDOW_OK: "Time Window OK",
  NO_TAMPER: "No Tamper",
  DOC_OK: "Doc OK",
  DOC_TOTAL_MISMATCH: "Doc Total Mismatch",
  PROGRESS_OK: "Progress OK",
  DUPLICATE_FOUND: "Duplicate Found",
  MOTION_VERIFIED: "Motion Verified",
  CLEAR_IMAGE: "Clear Image",
}

const HELP_QA = {
  EN: [
    {
      q: "When is my next verification due?",
      a: "Your due date is in 72 hours. Please complete verification before the deadline.",
    },
    {
      q: "How to shoot serial plate?",
      a: "1. Ensure good lighting 2. Keep camera steady 3. Fill the frame with serial number",
    },
  ],
  HI: [
    {
      q: "मेरी अगली verification कब है?",
      a: "आपकी देय तिथि 72 घंटे में है। कृपया समय सीमा से पहले सत्यापन पूरा करें।",
    },
    {
      q: "Serial plate कैसे शूट करें?",
      a: "1. अच्छी रोशनी सुनिश्चित करें 2. कैमरा स्थिर रखें 3. सीरियल नंबर से फ्रेम भरें",
    },
  ],
}

const getCategoryTasks = (category: string): Category[] => {
  const coreTasks = {
    id: "core",
    name: "Core Verification",
    icon: "📋",
    steps: [
      { id: "invoice", name: "Upload Invoice/Receipt + UTR", type: "photo" as const, required: true },
      { id: "geo_photo", name: "Geo-tagged Photo/Video", type: "photo" as const, required: true },
      { id: "serial_id", name: "Serial/VIN/Unique ID", type: "photo" as const, required: true },
      { id: "motion_video", name: "Live Motion Video", type: "video" as const, required: true },
    ],
  }

  const categorySpecificTasks: Record<string, Category> = {
    "House Construction/Repair": {
      id: "house",
      name: "House Construction/Repair",
      icon: "🏠",
      steps: [
        { id: "before_after", name: "Before/After Photos", type: "photo" as const, required: true },
        { id: "progress", name: "Progress % Documentation", type: "photo" as const, required: true },
        { id: "stage_invoice", name: "Stage Invoice + UTR", type: "photo" as const, required: true },
        { id: "site_integrity", name: "Site Integrity (GPS + ShadowCheck)", type: "photo" as const, required: true },
      ],
    },
    Vehicle: {
      id: "vehicle",
      name: "Vehicle Verification",
      icon: "🚗",
      steps: [
        { id: "vin_plate", name: "VIN/Plate OCR vs Invoice/RC", type: "photo" as const, required: true },
        { id: "dealer_invoice", name: "Dealer Invoice + UTR", type: "photo" as const, required: true },
        {
          id: "vehicle_motion",
          name: "Geo-time + Motion Video Around Vehicle",
          type: "video" as const,
          required: true,
        },
      ],
    },
    "Machine/Equipment": {
      id: "machine",
      name: "Machine/Equipment",
      icon: "⚙️",
      steps: [
        { id: "serial_plate", name: "Serial Plate OCR", type: "photo" as const, required: true },
        { id: "installation", name: "Installation Proof (Geo Photo/Video)", type: "photo" as const, required: true },
        { id: "machine_invoice", name: "Machine Invoice + UTR", type: "photo" as const, required: true },
      ],
    },
    Education: {
      id: "education",
      name: "Education Verification",
      icon: "🎓",
      steps: [
        { id: "admission", name: "Admission/Fee Schedule", type: "photo" as const, required: true },
        {
          id: "fee_receipts",
          name: "Fee Receipts (OCR Institution/Date/Amount)",
          type: "photo" as const,
          required: true,
        },
        { id: "direct_payment", name: "UTR Direct-to-Institution Payment", type: "photo" as const, required: true },
      ],
    },
    Agriculture: {
      id: "agriculture",
      name: "Agriculture Verification",
      icon: "🌾",
      steps: [
        { id: "input_invoice", name: "Input/Asset Invoice + UTR", type: "photo" as const, required: true },
        { id: "field_photos", name: "Field/Site Photos (Geo + ShadowCheck)", type: "photo" as const, required: true },
        { id: "livestock_tag", name: "Livestock Ear-tag UID or Pump Serial", type: "photo" as const, required: true },
      ],
    },
  }

  const tasks = [coreTasks]
  if (categorySpecificTasks[category]) {
    tasks.push(categorySpecificTasks[category])
  }
  return tasks
}
// Add these functions before the component
const fetchAddress = async (lat: number, lng: number): Promise<string> => {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`)
    const data = await res.json()
    return data.display_name || "Unknown location"
  } catch {
    return "Unknown location"
  }
}

const addMapOverlayToImage = async (
  file: File,
  location: { lat: number; lng: number },
  address: string,
  mapImageUrl: string
): Promise<File> => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const reader = new FileReader()

    reader.onload = (e) => {
      img.src = e.target?.result as string
    }
    reader.onerror = () => reject(new Error("Failed to read file"))
    reader.readAsDataURL(file)

    img.onload = () => {
      try {
        const canvas = document.createElement("canvas")
        const ctx = canvas.getContext("2d")!
        canvas.width = img.width
        canvas.height = img.height
        ctx.drawImage(img, 0, 0)

        const cardHeight = Math.min(200, img.height * 0.25)
        ctx.fillStyle = "rgba(0,0,0,0.75)"
        ctx.fillRect(0, canvas.height - cardHeight, canvas.width, cardHeight)

        const fontSize = Math.max(16, Math.min(28, canvas.width / 30))
        ctx.fillStyle = "white"
        ctx.font = `${fontSize}px Arial`

        const drawOverlay = () => {
          const maxWidth = canvas.width - 200
          const words = address.split(" ")
          const lines: string[] = []
          let currentLine = ""
          
          for (let word of words) {
            const testLine = currentLine + word + " "
            if (ctx.measureText(testLine).width > maxWidth && currentLine) {
              lines.push(currentLine.trim())
              currentLine = word + " "
            } else {
              currentLine = testLine
            }
          }
          if (currentLine) lines.push(currentLine.trim())

          const startY = canvas.height - cardHeight + 40
          lines.slice(0, 4).forEach((line, i) => {
            ctx.fillText(line, 190, startY + i * (fontSize + 4))
          })

          const coordText = `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`
          ctx.fillText(coordText, 190, canvas.height - 20)

          const timestamp = new Date().toLocaleString()
          ctx.font = `${Math.max(12, fontSize * 0.7)}px Arial`
          ctx.fillText(timestamp, 190, canvas.height - 45)

          canvas.toBlob((blob) => {
            if (blob) {
              resolve(new File([blob], file.name, { type: file.type }))
            } else {
              reject(new Error("Failed to create blob"))
            }
          }, file.type, 0.95)
        }

        const mapImg = new Image()
        mapImg.crossOrigin = "anonymous"
        
        mapImg.onload = () => {
          const mapSize = Math.min(150, cardHeight - 50)
          ctx.drawImage(mapImg, 20, canvas.height - cardHeight + 25, mapSize, mapSize)
          drawOverlay()
        }

        mapImg.onerror = () => {
          drawOverlay()
        }

        mapImg.src = mapImageUrl

        setTimeout(() => {
          if (!mapImg.complete) {
            drawOverlay()
          }
        }, 5000)

      } catch (error) {
        reject(error)
      }
    }

    img.onerror = () => reject(new Error("Failed to load image"))
  })
}
export function CitizenTab() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [phoneNumber, setPhoneNumber] = useState("")
  const [otp, setOtp] = useState("")
  const [generatedOtp, setGeneratedOtp] = useState("")
  const [otpSent, setOtpSent] = useState(false)
  const [otpTimer, setOtpTimer] = useState(0)
  const [rememberSession, setRememberSession] = useState(false)
  const [loginData, setLoginData] = useState<{ phone: string; loginTime: Date } | null>(null)
  const [hasConsented, setHasConsented] = useState(false)
  const [showConsentModal, setShowConsentModal] = useState(false)
  const [consentChecked, setConsentChecked] = useState(false)
  const [showLightbox, setShowLightbox] = useState(false)
  const [lightboxImage, setLightboxImage] = useState("")
  const [assignedLoan, setAssignedLoan] = useState<any>(null)
  const [utilAmount, setUtilAmount] = useState<number>(0)
  const [stepCompletion, setStepCompletion] = useState<Record<string, boolean>>({})

  const [isOnline, setIsOnline] = useState(true)
  const [activeSubTab, setActiveSubTab] = useState<"home" | "recapture" | "documents" | "history" | "help">("home")
  const [language, setLanguage] = useState<"EN" | "HI">("EN")
  const [trustScore, setTrustScore] = useState(650)
  const [verificationItems, setVerificationItems] = useState<VerificationItem[]>([])
  const [queries, setQueries] = useState<Query[]>(SAMPLE_QUERIES)
  const [queuedItems, setQueuedItems] = useState(0)
  const [showCaptureFlow, setShowCaptureFlow] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [uploadedMedia, setUploadedMedia] = useState<Record<string, UploadedFile[]>>({})
  const [motionVerified, setMotionVerified] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [showSkipWarning, setShowSkipWarning] = useState(false)
  const [documents, setDocuments] = useState<DocumentUpload[]>([
    { id: "invoice", name: "Invoice", reason_chips: [] },
    { id: "rc", name: "RC", reason_chips: [] },
    { id: "insurance", name: "Insurance", reason_chips: [] },
    { id: "final_bill", name: "Final Bill", reason_chips: [] },
  ])
  const allDocsUploaded = useMemo(() => documents.every(d => !!d.file), [documents])

  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const randomPhone = `9${Math.floor(Math.random() * 900000000 + 100000000)}`
    setPhoneNumber(randomPhone)

    // Check for remembered session
    const savedSession = sessionStorage.getItem("luv-session")
    if (savedSession) {
      const session = JSON.parse(savedSession)
      setIsLoggedIn(true)
      setLoginData(session)
    }
  }, [])

  // CHANGE: fix JSON parse when loading beneficiaries
  useEffect(() => {
    if (isLoggedIn && phoneNumber) {
      const savedBeneficiaries = localStorage.getItem("luv-beneficiaries")
      if (savedBeneficiaries) {
        const beneficiaries = JSON.parse(savedBeneficiaries)
        const userLoan = beneficiaries.find((b: any) => b.phoneNumber === phoneNumber)
        if (userLoan) {
          setAssignedLoan(userLoan)
          const latest = getLatestUtilization(userLoan.loanId)
          setUtilAmount(latest)
          setStepCompletion(getStepCompletionMap(userLoan.loanId))
        }
      }
    }
  }, [isLoggedIn, phoneNumber])

  useEffect(() => {
    if (otpTimer > 0) {
      const timer = setTimeout(() => setOtpTimer(otpTimer - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [otpTimer])
useEffect(() => {
  if (!assignedLoan) return
  if (allDocsUploaded && utilAmount > 0) {
    localStorage.setItem(`luv-verified-total-${assignedLoan.loanId}`, String(utilAmount))
    window.dispatchEvent(new Event("luv-storage-updated"))
  } else {
    localStorage.removeItem(`luv-verified-total-${assignedLoan.loanId}`)
    window.dispatchEvent(new Event("luv-storage-updated"))
  }
}, [allDocsUploaded, utilAmount, assignedLoan])



  const sendOtp = () => {
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString()
    setGeneratedOtp(newOtp)
    setOtpSent(true)
    setOtpTimer(30)
    setOtp("")
  }

  // CHANGE: fix JSON stringify when persisting session
  const verifyOtp = () => {
    if (otp === generatedOtp) {
      const loginInfo = { phone: `+91-${phoneNumber}`, loginTime: new Date() }
      setIsLoggedIn(true)
      setLoginData(loginInfo)

      if (rememberSession) {
        sessionStorage.setItem("luv-session", JSON.stringify(loginInfo))
      }
    }
  }

  const logout = () => {
    setIsLoggedIn(false)
    setLoginData(null)
    setHasConsented(false)
    sessionStorage.removeItem("luv-session")
    setOtpSent(false)
    setOtp("")
    setGeneratedOtp("")
    setAssignedLoan(null) // Clear assigned loan on logout
  }

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || !selectedCategory) return
  
    const currentStep = selectedCategory.steps[currentStepIndex]
    const stepKey = `${selectedCategory.id}_${currentStep.id}`
  
    // Process each file
    for (let file of Array.from(files)) {
      try {
        // Get geolocation first
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            resolve,
            reject,
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
          )
        })
  
        const geo = { 
          lat: position.coords.latitude, 
          lng: position.coords.longitude 
        }
  
        let processedFile = file
        let preview = URL.createObjectURL(file)
  
        // Add map overlay if it's an image
        if (file.type.startsWith("image/")) {
          try {
            const address = await fetchAddress(geo.lat, geo.lng)
            const mapImageUrl = `https://api.mapbox.com/styles/v1/mapbox/streets-v11/static/pin-s+ff0000(${geo.lng},${geo.lat})/${geo.lng},${geo.lat},15/300x300?access_token=pk.eyJ1IjoieXV2YWRhcnNoYW4iLCJhIjoiY21maDEwNGplMDZ3dzJtczl6bzJvbThybyJ9.MKoAP7SFszLllaIeUSc1Hw`
            
            const stampedFile = await addMapOverlayToImage(file, geo, address, mapImageUrl)
            processedFile = stampedFile
            preview = URL.createObjectURL(stampedFile)
          } catch (mapError) {
            console.warn("Failed to add map overlay:", mapError)
          }
        }
  
        const newFile: UploadedFile = {
          id: `${Date.now()}_${Math.random()}`,
          file: processedFile,
          preview: preview,
          type: file.type,
          geo: geo
        }
  
        // Update uploaded media
        if (currentStep.type === "photo_set") {
          setUploadedMedia((prev) => ({
            ...prev,
            [stepKey]: [...(prev[stepKey] || []), newFile].slice(0, currentStep.count || 1),
          }))
        } else {
          setUploadedMedia((prev) => ({
            ...prev,
            [stepKey]: [newFile],
          }))
        }
  
        if (assignedLoan) {
          const logicalStepId = currentStep.id
          setStepCompletion((prev) => {
            const next = { ...prev, [logicalStepId]: true }
            persistStepCompletion(assignedLoan.loanId, logicalStepId, true)
            return next
          })
        }
  
      } catch (geoError) {
        console.warn("Geolocation failed:", geoError)
        
        // Fallback without geo data
        const newFile: UploadedFile = {
          id: `${Date.now()}_${Math.random()}`,
          file,
          preview: URL.createObjectURL(file),
          type: file.type,
        }
  
        if (currentStep.type === "photo_set") {
          setUploadedMedia((prev) => ({
            ...prev,
            [stepKey]: [...(prev[stepKey] || []), newFile].slice(0, currentStep.count || 1),
          }))
        } else {
          setUploadedMedia((prev) => ({
            ...prev,
            [stepKey]: [newFile],
          }))
        }
  
        alert("Location access denied. Photo saved without GPS data.")
      }
    }
  }

  const removeFile = (stepKey: string, fileId: string) => {
    setUploadedMedia((prev) => {
      const next = {
        ...prev,
        [stepKey]: prev[stepKey]?.filter((f) => f.id !== fileId) || [],
      }
      const stepId = stepKey.split("_").slice(1).join("_")
      // CHANGE: update call site in removeFile to use persistStepCompletion (not the state setter)
      if (assignedLoan && (!next[stepKey] || next[stepKey].length === 0)) {
        persistStepCompletion(assignedLoan.loanId, stepId, false)
        setStepCompletion((prevMap) => ({ ...prevMap, [stepId]: false }))
      }
      return next
    })
  }

  const startVerification = (category: any) => {
    if (!hasConsented) {
      setShowConsentModal(true)
      setSelectedCategory(category)
      return
    }

    const steps = buildVerificationSteps(assignedLoan?.scheme, assignedLoan?.category)
    setSelectedCategory({
      id: "assigned",
      label: `${assignedLoan?.category || "Loan Verification"}`,
      steps,
      ai_checks: [],
      due_days: 0,
    } as any)
    setCurrentStepIndex(0)
    setShowCaptureFlow(true)
    setMotionVerified(false)
  }

  const handleConsentApproval = () => {
    if (consentChecked) {
      setHasConsented(true)
      setShowConsentModal(false)
      setConsentChecked(false)

      if (selectedCategory) {
        setCurrentStepIndex(0)
        setShowCaptureFlow(true)
        setMotionVerified(false)
      }
    }
  }

  const completeStep = async () => {
    if (!selectedCategory) return

    const currentStep = selectedCategory.steps[currentStepIndex]
    const stepKey = `${selectedCategory.id}_${currentStep.id}`
    const stepFiles = uploadedMedia[stepKey] || []

    // Persist images for officer visibility if we have an assigned loan
    if (assignedLoan?.loanId && stepFiles.length > 0) {
      await persistFilesForOfficer(assignedLoan.loanId, stepFiles)
    }

    const newItem: VerificationItem = {
      id: `item_${Date.now()}`,
      category_id: selectedCategory.id,
      step_id: currentStep.id,
      status: isOnline ? "submitted" : "queued",
      reason_chips: ["GEO_OK", "TIME_WINDOW_OK", "CLEAR_IMAGE"],
      timestamp: new Date(),
      media_type: currentStep.type,
      files: stepFiles,
    }

    if (currentStep.type === "video" && motionVerified) {
      newItem.reason_chips.push("MOTION_VERIFIED")
    }

    setVerificationItems((prev) => [...prev, newItem])

    if (!isOnline) {
      setQueuedItems((prev) => prev + 1)
    }

    setTrustScore((prev) => prev + 30)

    if (currentStepIndex < selectedCategory.steps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1)
      setMotionVerified(false)
    } else {
      setShowCaptureFlow(false)
      setSelectedCategory(null)
      setCurrentStepIndex(0)
      setTrustScore((prev) => prev + 50) // Bonus for completing category
    }
  }

  const simulateVideoValidation = () => {
    setIsRecording(true)
    setTimeout(() => {
      setMotionVerified(Math.random() > 0.3) // 70% success rate
      setIsRecording(false)
    }, 3000)
  }

  const simulateSync = () => {
    if (queuedItems > 0) {
      setVerificationItems((prev) =>
        prev.map((item) =>
          item.status === "queued"
            ? {
                ...item,
                status: Math.random() > 0.5 ? "approved" : "awaiting_review",
                ai_score: Math.random() * 0.4 + 0.6, // 0.6-1.0 range
              }
            : item,
        ),
      )
      setQueuedItems(0)
      setTrustScore((prev) => prev + 50)
    }
  }

  const uploadDocument = (docId: string, file: File) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === docId
          ? {
              ...doc,
              file,
              preview: URL.createObjectURL(file),
              ocr_summary: {
                merchant: "ABC Traders",
                date: "15/01/2025",
                amount: "₹25,000",
              },
              reason_chips: Math.random() > 0.8 ? ["DOC_TOTAL_MISMATCH"] : ["DOC_OK"],
            }
          : doc,
      ),
    )
  }

  const renderHomeTab = () => {
    if (!assignedLoan) {
      return (
        <div className="space-y-4">
          <Card>
            <CardContent className="p-6 text-center">
              <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Loan Assignment</h3>
              <p className="text-muted-foreground">
                No loan verification has been assigned to your phone number. Please contact your loan officer.
              </p>
            </CardContent>
          </Card>
        </div>
      )
    }

    // Spent % = min((Verified invoice/UTR total + Beneficiary Utilization Amount) / Sanctioned Amount, 100%)
    const parseRupees = (val?: string) => {
      if (!val) return 0
      const cleaned = val.replace(/[^\d]/g, "")
      return Number.parseInt(cleaned || "0", 10)
    }
    const formatRupees = (num: number) =>
      new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(num)

    const sanctioned = parseRupees(assignedLoan.amount)
    const verified = getVerifiedTotal(assignedLoan.loanId)
    const beneficiaryUtil = getLatestUtilization(assignedLoan.loanId)
    const spent = Math.min((verified || 0) + (beneficiaryUtil || 0), sanctioned || 0)
    // const remaining = sanctioned ? Math.max(0, sanctioned - spent) : 0
    const percent = sanctioned > 0 ? Math.min(100, Math.round((spent / sanctioned) * 100)) : 0
    const isProvisional = !verified || verified === 0

    return (
      <div className="space-y-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-semibold">Loan Utilization</h3>
              <span className="text-xs text-muted-foreground">
                {percent}%{isProvisional ? " • Provisional" : ""}
              </span>
            </div>
            <Progress value={percent} />
            {/* CHANGE: show "spent of total used" with percentage instead of spent/remaining */}
            <div className="flex items-center justify-between text-xs text-muted-foreground mt-2">
              <span>
  {sanctioned
    ? `${formatRupees(spent)} of ${formatRupees(sanctioned)} used`
    : allDocsUploaded && utilAmount > 0
      ? `${formatRupees(utilAmount)} used`
      : "Amount N/A"}
</span>

              <span>{sanctioned ? `${percent}%${isProvisional ? " • Provisional" : ""}` : ""}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">Assigned Loan</h3>
              <Badge variant="outline" className="bg-blue-100">
                {assignedLoan.category}
              </Badge>
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Scheme:</span>
                <span>{assignedLoan.scheme || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Loan Type:</span>
                <span>{assignedLoan.category || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Loan ID:</span>
                <span className="font-mono">{assignedLoan.loanId}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Verification Tasks</h3>
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="font-semibold">{assignedLoan.category || "Loan Verification"}</h4>
                  <p className="text-sm text-muted-foreground">5 steps: Core (2) + Loan-specific (3)</p>
                </div>
                <Button onClick={() => startVerification(null)} size="sm" className="bg-blue-600 hover:bg-blue-700">
                  Start
                </Button>
              </div>

              {/* step indicators with persisted completion status */}
              <div className="space-y-2">
                {buildVerificationSteps(assignedLoan.scheme, assignedLoan.category).map((step) => {
                  const done = !!stepCompletion[step.id]
                  return (
                    <div key={step.id} className="flex items-center gap-2 text-sm">
                      {done ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      ) : (
                        <Circle className="w-4 h-4 text-red-500" />
                      )}
                      <span className={done ? "text-green-700" : "text-muted-foreground"}>{step.prompt}</span>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Queue Status (unchanged) */}
        {queuedItems > 0 && (
          <Card className="border-orange-200 bg-orange-50">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-orange-600" />
                <div>
                  <h4 className="font-semibold text-orange-800">Offline Queue</h4>
                  <p className="text-sm text-orange-700">{queuedItems} items waiting to sync</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    )
  }

  const renderRecaptureTab = () => (
    <div className="space-y-4">
      <h3 className="font-semibold">Officer Queries</h3>
      {queries.length === 0 ? (
        <Card>
          <CardContent className="p-4 text-center text-muted-foreground">No pending queries</CardContent>
        </Card>
      ) : (
        queries.map((query) => (
          <Card key={query.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <p className="text-sm flex-1">{query.message}</p>
                <Badge variant={query.status === "open" ? "destructive" : "secondary"}>
                  {query.status === "open" ? "Open" : "Resolved"}
                </Badge>
              </div>
              {query.status === "open" && (
                <Button
                  size="sm"
                  onClick={() => {
                    const category = CATEGORIES.find((c) => c.steps.some((s) => s.id === query.step_id))
                    if (category) {
                      const stepIndex = category.steps.findIndex((s) => s.id === query.step_id)
                      setSelectedCategory(category)
                      setCurrentStepIndex(stepIndex)
                      setShowCaptureFlow(true)
                    }
                  }}
                  className="w-full"
                >
                  Re-capture Now
                </Button>
              )}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  )

  const renderDocumentsTab = () => (
    <div className="space-y-4">
      <h3 className="font-semibold">Documents</h3>
      {documents.map((doc) => (
        <Card key={doc.id}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium">{doc.name}</span>
              {doc.file ? <Badge variant="default">Uploaded</Badge> : <Badge variant="outline">Pending</Badge>}
            </div>

            {doc.file ? (
              <div className="space-y-2">
                {doc.preview && (
                  <div className="w-16 h-16 bg-muted rounded border overflow-hidden">
                    <img
                      src={doc.preview || "/placeholder.svg"}
                      alt={doc.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                {doc.ocr_summary && (
                  <div className="text-xs text-muted-foreground bg-muted p-2 rounded">
                    <strong>OCR Summary:</strong>
                    <br />
                    Merchant: {doc.ocr_summary.merchant}
                    <br />
                    Date: {doc.ocr_summary.date}
                    <br />
                    Amount: {doc.ocr_summary.amount}
                  </div>
                )}
                <div className="flex flex-wrap gap-1">
                  {doc.reason_chips.map((chip) => (
                    <Badge
                      key={chip}
                      variant={chip === "DOC_TOTAL_MISMATCH" ? "destructive" : "secondary"}
                      className="text-xs"
                    >
                      {REASON_CHIP_LABELS[chip] || chip}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) uploadDocument(doc.id, file)
                  }}
                  className="hidden"
                  id={`doc-${doc.id}`}
                />
                <label htmlFor={`doc-${doc.id}`}>
                  <Button size="sm" variant="outline" className="w-full bg-transparent" asChild>
                    <span>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload {doc.name}
                    </span>
                  </Button>
                </label>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )

  const renderHistoryTab = () => (
    <div className="space-y-4">
      <h3 className="font-semibold">Submission History</h3>
      {verificationItems.length === 0 ? (
        <Card>
          <CardContent className="p-4 text-center text-muted-foreground">No submissions yet</CardContent>
        </Card>
      ) : (
        verificationItems.map((item) => (
          <Card key={item.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <p className="font-medium text-sm capitalize">{item.step_id.replace(/_/g, " ")}</p>
                  <p className="text-xs text-muted-foreground">{item.timestamp.toLocaleString()}</p>
                  {item.ai_score && (
                    <p className="text-xs mt-1">
                      AI Score: {item.ai_score.toFixed(2)}{" "}
                      <span className={item.ai_score > 0.8 ? "text-green-600" : "text-yellow-600"}>
                        {item.ai_score > 0.8 ? "LOW RISK" : "MEDIUM RISK"}
                      </span>
                    </p>
                  )}
                </div>
                <Badge
                  variant={
                    item.status === "approved" ? "default" : item.status === "rejected" ? "destructive" : "secondary"
                  }
                  className="text-xs"
                >
                  {item.status.replace(/_/g, " ").toUpperCase()}
                </Badge>
              </div>

              {item.files && item.files.length > 0 && (
                <div className="flex gap-2 mb-2">
                  {item.files.slice(0, 3).map((file) => (
                    <div key={file.id} className="w-12 h-12 bg-muted rounded border overflow-hidden">
                      <img
                        src={file.preview || "/placeholder.svg"}
                        alt="Upload"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                  {item.files.length > 3 && (
                    <div className="w-12 h-12 bg-muted rounded border flex items-center justify-center text-xs">
                      +{item.files.length - 3}
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-1">
                {item.reason_chips.map((chip) => (
                  <Badge key={chip} variant="outline" className="text-xs">
                    {REASON_CHIP_LABELS[chip] || chip}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  )

  const renderHelpTab = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">AI Sahayak</h3>
        <div className="flex items-center gap-2">
          <span className="text-xs">Language:</span>
          <Button variant="outline" size="sm" onClick={() => setLanguage(language === "EN" ? "HI" : "EN")}>
            <Languages className="w-3 h-3 mr-1" />
            {language}
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          <Button variant="outline" className="w-full mb-4 bg-transparent">
            <Mic className="w-4 h-4 mr-2" />
            Ask Question (Voice)
          </Button>

          <div className="space-y-3">
            {HELP_QA[language].map((qa, index) => (
              <div key={index} className="border rounded-lg p-3">
                <p className="font-medium text-sm mb-2">{qa.q}</p>
                <p className="text-xs text-muted-foreground">{qa.a}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderLoginScreen = () => (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-center">LUV Beneficiary Login</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="phone">Mobile Number</Label>
            <div className="flex">
              <div className="flex items-center px-3 border border-r-0 rounded-l-md bg-muted text-sm">+91</div>
              <Input
                id="phone"
                type="tel"
                value={phoneNumber}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "").slice(0, 10)
                  setPhoneNumber(value)
                }}
                placeholder="Enter 10-digit number"
                className="rounded-l-none"
                aria-label="10-digit mobile number"
              />
            </div>
            {phoneNumber.length > 0 && phoneNumber.length !== 10 && (
              <p className="text-xs text-red-500">Please enter exactly 10 digits</p>
            )}
          </div>

          {!otpSent ? (
            <Button onClick={sendOtp} className="w-full" disabled={phoneNumber.length !== 10}>
              Send OTP
            </Button>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otp">Enter OTP</Label>
                <Input
                  id="otp"
                  type="text"
                  value={otp}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "").slice(0, 6)
                    setOtp(value)
                  }}
                  placeholder="6-digit OTP"
                  maxLength={6}
                  aria-label="6-digit OTP"
                />
                <p className="text-xs text-muted-foreground">
                  Demo OTP: <span className="font-mono font-bold">{generatedOtp}</span>
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="remember"
                  checked={rememberSession}
                  onCheckedChange={(checked) => setRememberSession(checked as boolean)}
                />
                <Label htmlFor="remember" className="text-sm">
                  Remember this session
                </Label>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={sendOtp} disabled={otpTimer > 0} className="flex-1">
                  {otpTimer > 0 ? `Resend (${otpTimer}s)` : "Resend OTP"}
                </Button>
                <Button onClick={verifyOtp} disabled={otp.length !== 6} className="flex-1">
                  Verify
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )

  const renderConsentModal = () => (
    <Dialog open={showConsentModal} onOpenChange={setShowConsentModal}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Verification Consent</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2 text-sm">
            <p>I agree to:</p>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
              <li>Submit photos/videos for verification</li>
              <li>Allow GPS & time tagging</li>
              <li>Device attestation for verification</li>
            </ul>
            <p className="text-xs text-muted-foreground">Data minimized; used only for MoSJE scheme compliance.</p>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="consent"
              checked={consentChecked}
              onCheckedChange={(checked) => setConsentChecked(checked as boolean)}
            />
            <Label htmlFor="consent" className="text-sm">
              I understand and agree
            </Label>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowConsentModal(false)
                setConsentChecked(false)
                setSelectedCategory(null)
              }}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button onClick={handleConsentApproval} disabled={!consentChecked} className="flex-1">
              I Agree
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )

  const renderEnhancedUploadArea = (currentStep: Step, stepKey: string, stepFiles: UploadedFile[]) => {
    const isStepComplete = () => {
      if (currentStep.type === "photo_set") {
        return stepFiles.length === (currentStep.count || 1)
      }
      if (currentStep.type === "video") {
        return stepFiles.length > 0 && motionVerified
      }
      return stepFiles.length > 0
    }

    const getAcceptTypes = () => {
      if (currentStep.accept) return currentStep.accept.join(",")
      if (currentStep.type === "video") return "video/*"
      if (currentStep.type === "doc") return "image/*,application/pdf"
      return "image/*"
    }

    return (
      <div className="space-y-4">
        {/* Enhanced Upload Container */}
        <div className="relative">
          <div
            className={`border-2 border-dashed rounded-lg transition-colors cursor-pointer overflow-hidden ${
              stepFiles.length > 0
                ? "border-primary/50 bg-primary/5"
                : "border-muted-foreground/25 hover:border-primary/50"
            }`}
            style={{
              maxHeight: window.innerWidth < 768 ? "280px" : "420px",
              minHeight: stepFiles.length > 0 ? "auto" : "200px",
            }}
            onClick={() => fileInputRef.current?.click()}
          >
            {stepFiles.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center h-full">
                <Upload className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="text-sm font-medium mb-2">
                  Tap to {currentStep.type === "video" ? "select video" : "capture/select"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {currentStep.type === "photo_set" && `Need ${currentStep.count} photos`}
                  {currentStep.type === "video" && `${currentStep.duration}s video required`}
                  {currentStep.type === "doc" && "Images or PDF supported"}
                </p>
              </div>
            ) : (
              <div className="relative" style={{ objectFit: "contain" }}>
                {/* Preview Area */}
                <div
                  className="grid gap-2 p-4"
                  style={{
                    gridTemplateColumns:
                      stepFiles.length === 1 ? "1fr" : stepFiles.length === 2 ? "repeat(2, 1fr)" : "repeat(3, 1fr)",
                  }}
                >
                  {stepFiles.map((file, index) => (
                    <div key={file.id} className="relative group">
                      <div
                        className="aspect-square bg-muted rounded border overflow-hidden cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation()
                          if (file.type.startsWith("image/")) {
                            setLightboxImage(file.preview)
                            setShowLightbox(true)
                          }
                        }}
                      >
                        {file.type.startsWith("video/") ? (
                          <video
                            src={file.preview}
                            className="w-full h-full object-cover"
                            controls={false}
                            poster={file.preview}
                          />
                        ) : file.type === "application/pdf" ? (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-red-50 dark:bg-red-900/20">
                            <FileText className="w-8 h-8 text-red-600 mb-2" />
                            <span className="text-xs text-center px-2">{file.file.name}</span>
                          </div>
                        ) : (
                          <img
                            src={file.preview || "/placeholder.svg"}
                            alt={`Upload ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>

                      {/* Remove Button */}
                      <Button
                        size="sm"
                        variant="destructive"
                        className="absolute -top-2 -right-2 w-6 h-6 p-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => {
                          e.stopPropagation()
                          removeFile(stepKey, file.id)
                        }}
                        title="Remove"
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>

                {/* File Info */}
                {stepFiles.length > 0 && (
                  <div className="px-4 pb-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        {stepFiles[0].file.name} • {(stepFiles[0].file.size / 1024 / 1024).toFixed(1)}MB
                      </span>
                      {currentStep.type === "photo_set" && (
                        <Badge variant="secondary" className="text-xs">
                          {stepFiles.length}/{currentStep.count}
                        </Badge>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Replace Button */}
          {stepFiles.length > 0 && (
            <div className="mt-2 flex justify-center">
              <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()}>
                Replace
              </Button>
            </div>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept={getAcceptTypes()}
          multiple={currentStep.type === "photo_set"}
          onChange={(e) => handleFileUpload(e.target.files)}
          className="hidden"
        />
      </div>
    )
  }

  const renderLightbox = () => (
    <Dialog open={showLightbox} onOpenChange={setShowLightbox}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0">
        <div className="relative">
          <img
            src={lightboxImage || "/placeholder.svg"}
            alt="Full size preview"
            className="w-full h-auto max-h-[90vh] object-contain"
          />
          <Button
            size="sm"
            variant="secondary"
            className="absolute top-2 right-2"
            onClick={() => setShowLightbox(false)}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )

  const renderCaptureFlow = () => {
    if (!selectedCategory) return null

    const currentStep = selectedCategory.steps[currentStepIndex]
    const stepKey = `${selectedCategory.id}_${currentStep.id}`
    const stepFiles = uploadedMedia[stepKey] || []
    const progress = ((currentStepIndex + 1) / selectedCategory.steps.length) * 100
    const isCompleteNow =
      currentStep.type === "photo_set"
        ? stepFiles.length === (currentStep.count || 1)
        : currentStep.type === "video"
          ? stepFiles.length > 0 && motionVerified
          : stepFiles.length > 0

    return (
      <Sheet open={showCaptureFlow} onOpenChange={setShowCaptureFlow}>
        <SheetContent side="bottom" className="h-[90vh] overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="flex items-center justify-between">
              <span>
                {assignedLoan?.scheme || "-"} • {assignedLoan?.category || "Loan Verification"}
              </span>
              <Badge variant="outline">
                Step {currentStepIndex + 1} of {selectedCategory.steps.length}
              </Badge>
            </SheetTitle>
          </SheetHeader>

          <div className="space-y-4 mt-4" style={{ paddingBottom: "100px" }}>
            <Progress value={progress} />

            {assignedLoan?.loanId && (
              <Card>
                <CardContent className="p-3">
                  <div className="flex items-end gap-2">
                    <div className="flex-1">
                      <Label htmlFor="utilAmount">Utilization Amount (₹)</Label>
                      <div className="flex">
                        <div className="flex items-center px-3 border border-r-0 rounded-l-md bg-muted text-sm">₹</div>
                        <Input
                          id="utilAmount"
                          type="number"
                          inputMode="numeric"
                          min={0}
                          value={Number.isNaN(utilAmount) ? 0 : utilAmount}
                          onChange={(e) => {
                            const n = Math.max(0, Number(e.target.value || 0))
                            setUtilAmount(n)
                            appendUtilizationLog(assignedLoan.loanId, n)
                            window.dispatchEvent(new Event("luv-storage-updated"))

                          }}
                          className="rounded-l-none"
                          aria-label="Enter amount already spent from the sanctioned loan"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Enter amount already spent from the sanctioned loan.
                      </p>
                    </div>
                    {/* Provisional badge if no verified total yet */}
                    {getVerifiedTotal(assignedLoan.loanId) === 0 && (
                      <Badge variant="outline" className="self-start">
                        Provisional
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  {currentStep.type === "photo" && <Camera className="w-4 h-4" />}
                  {currentStep.type === "photo_set" && <Camera className="w-4 h-4" />}
                  {currentStep.type === "video" && <Video className="w-4 h-4" />}
                  {currentStep.type === "doc" && <FileText className="w-4 h-4" />}
                  {currentStep.prompt}
                  <Badge variant={isCompleteNow ? "default" : "destructive"} className="ml-auto text-xs">
                    {isCompleteNow ? "Complete" : "Pending"}
                  </Badge>
                </CardTitle>
                {currentStep.helper && <p className="text-sm text-muted-foreground">{currentStep.helper}</p>}
              </CardHeader>
              <CardContent className="space-y-4">
                {renderEnhancedUploadArea(currentStep, stepKey, stepFiles)}

                {/* Video Validation */}
                {currentStep.type === "video" && stepFiles.length > 0 && (
                  <Card className="bg-muted/50">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">AI Video Tracker</span>
                        {motionVerified ? (
                          <Badge variant="default" className="text-xs">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Motion-Verified
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs">
                            Validation Required
                          </Badge>
                        )}
                      </div>

                      {!motionVerified && (
                        <Button size="sm" onClick={simulateVideoValidation} disabled={isRecording} className="w-full">
                          {isRecording ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                              Validating Motion...
                            </>
                          ) : (
                            "Validate Motion"
                          )}
                        </Button>
                      )}

                      {motionVerified === false && !isRecording && stepFiles.length > 0 && (
                        <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 rounded text-xs text-red-600 dark:text-red-400">
                          <AlertTriangle className="w-3 h-3 inline mr-1" />
                          Redo required - insufficient motion detected
                        </div>
                      )}

                      {motionVerified && (
                        <div className="mt-2 h-8 bg-green-100 dark:bg-green-900/20 rounded flex items-center justify-center">
                          <span className="text-xs text-green-700 dark:text-green-400">
                            IMU Data: Pan ✓ Tilt ✓ Stability ✓
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* Metadata badges */}
                {stepFiles.length > 0 && (
                  <div className="flex flex-wrap gap-2 text-xs">
                    <Badge variant="secondary">
                      <MapPin className="w-3 h-3 mr-1" />
                      GPS
                    </Badge>
                    <Badge variant="secondary">
                      <Clock className="w-3 h-3 mr-1" />
                      Timestamp
                    </Badge>
                    <Badge variant="secondary">
                      <Shield className="w-3 h-3 mr-1" />
                      Device Attestation
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="absolute bottom-0 left-0 right-0 bg-background border-t p-4">
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1 bg-transparent" onClick={() => setShowSkipWarning(true)}>
                Skip
              </Button>
              <Button variant="outline" className="flex-1 bg-transparent" onClick={() => setShowCaptureFlow(false)}>
                Save & Exit
              </Button>
              <Button onClick={completeStep} className="flex-1" disabled={!isCompleteNow}>
                {isOnline ? "Upload & Next" : "Save & Next"}
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    )
  }

  const renderBottomNav = () => (
    <div className="border-t bg-background p-2">
      <div className="flex justify-around">
        {[
          { id: "home", icon: Home, label: "Home" },
          { id: "recapture", icon: RefreshCw, label: "Re-capture" },
          { id: "documents", icon: FolderOpen, label: "Documents" },
          { id: "history", icon: History, label: "History" },
          { id: "help", icon: HelpCircle, label: "Help" },
        ].map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setActiveSubTab(id as any)}
            className={`flex flex-col items-center p-2 rounded-lg transition-colors min-w-0 ${
              activeSubTab === id ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground"
            }`}
            aria-label={label}
          >
            <Icon className="w-5 h-5" />
            <span className="text-xs mt-1 truncate">{label}</span>
          </button>
        ))}
      </div>
    </div>
  )

  const renderSyncBar = () => (
    <div className="border-t bg-muted/30 p-3">
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          {!isOnline && queuedItems > 0 && <Badge variant="outline">Queued: {queuedItems}</Badge>}
          {isOnline && queuedItems === 0 && <span className="text-muted-foreground">All synced</span>}
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={simulateSync} disabled={!isOnline || queuedItems === 0}>
            Sync Now
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const randomResult = Math.random() > 0.5 ? "approved" : "query_requested"
              setVerificationItems((prev) =>
                prev.map((item) =>
                  item.status === "awaiting_review"
                    ? { ...item, status: randomResult as any, ai_score: Math.random() * 0.4 + 0.6 }
                    : item,
                ),
              )
            }}
          >
            Simulate AI
          </Button>
        </div>
      </div>
    </div>
  )

  const renderSkipWarning = () => (
    <Dialog open={showSkipWarning} onOpenChange={setShowSkipWarning}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-yellow-500" />
            Skip Step?
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Skipping this step may delay your verification process. Are you sure you want to continue?
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowSkipWarning(false)} className="flex-1">
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setShowSkipWarning(false)
                completeStep()
              }}
              className="flex-1"
            >
              Skip Anyway
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )

  if (!isLoggedIn) {
    return renderLoginScreen()
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky Header */}
      <div className="sticky top-0 z-10 bg-background border-b p-4">
        <div className="flex items-center justify-between max-w-md mx-auto">
          <h2 className="text-xl font-bold">LUV Beneficiary App</h2>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={logout} className="text-xs">
              <LogOut className="w-3 h-3 mr-1" />
              Logout
            </Button>
            <span className="text-sm">Online/Offline:</span>
            <Switch checked={isOnline} onCheckedChange={setIsOnline} />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-md mx-auto bg-background min-h-[calc(100vh-140px)]">
        <div className="p-4 pb-24">
          {activeSubTab === "home" && renderHomeTab()}
          {activeSubTab === "recapture" && renderRecaptureTab()}
          {activeSubTab === "documents" && renderDocumentsTab()}
          {activeSubTab === "history" && renderHistoryTab()}
          {activeSubTab === "help" && renderHelpTab()}
        </div>
      </div>

      {/* Bottom Navigation */}
      {renderBottomNav()}

      {/* Sync Bar */}
      {renderSyncBar()}

      {/* Modals */}
      {renderCaptureFlow()}
      {renderSkipWarning()}
      {renderConsentModal()}
      {renderLightbox()}
    </div>
  )
}
