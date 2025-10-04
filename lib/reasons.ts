Build
a
responsive
Citizen
app
mock
for LUV — Loan Utilization
Verifier(MoSJE)
using Next
.js (App Router) + TypeScript + Tailwind + shadcn/ui + dark mode. Mobile-first, WCAG AA. Accent: indigo→purple. No flowcharts, no admin.
Scope
Post-disbursal verification only. App shows tasks, capture flow (photos/video/docs), offline queue & sync, recapture, docs upload, status/history, consent & privacy, AI Sahayak (voice), language toggle, Trust Score mini.
Global
Top bar: “LUV Citizen App”. Right: Online/Offline toggle (simulates connectivity).
State store (Zustand or Context): loan, categoryConfig, queue, submissions, queries, trustScore, online.
Badge styles: Queued, Syncing, Submitted, Awaiting Review, Approved, Query Requested, Rejected.
Bottom Nav (5 tabs only)
Home · Re-capture · Documents · History · Help
Screens & Interactions
0) One-time Consent\
First run modal
with checkbox + short text (“I consent to capture & verification;
data
minimized
can
withdraw
anytime
”). Button “I Agree” enables app.
1) Home (Tasks)
Greeting (“Welcome, Rajesh Kumar · Loan L-78231”) + Online/Offline chip.
Two task cards rendered from Category Config:
Physical Asset (4 steps): photo_front, photo_serial, photo_context, video_pan.
Home Repair (Milestones) (5 steps): baseline_set(3), materials_invoice, midwork_video, completion_set(3), final_bill.\
Each card shows: Due in X days, small chips
for AI checks (object, serial_ocr, geo_time, tamper_duplicate / progress_semantic, doc_ocr…).\
Start
Verification
opens
the
Capture
Flow
for that category.\
2
) Capture Flow (per step)\
Step header shows prompt (e.g., “Serial/VIN close-up”).
Camera/Video placeholder (no real camera): choose sample image/clip.\
AI Video Tracker
for video steps
: overlay guide
for pan→tilt
→hold
with Validate button
→ shows Motion-Verified / Redo (mock IMU graph).
On Save:
Attach badges: GPS + Timestamp + Device Attestation (text only, no raw coords).\
If Offline, push to queue
with status QUEUED_OFFLINE;
else UPLOADING → SUBMITTED
with toast.
\
Bottom sticky bar: Save & Next · Skip this step (shows warning).
3) Re-capture (Queries)
List of officer queries (preloaded mock): “Re-capture VIN close-up”, “Show wide shot from street”.
Tap → launches relevant capture step
when
saved, mark
query as Resolved
(Pending
Sync
).\
4) Documents\
Upload placeholders
for Invoice, RC, Insurance, Final Bill (accept “pdf/jpg”).\
OCR
result(mock)
appears in a
side
panel(merchant / date / amount)
with ReasonChips (DOC_OK, DOC_TOTAL_MISMATCH).
\
5) History\
Cards timeline: each submission
with status badge, AI
score (e.g., 0.89 LOW RISK), reason
chips (ASSET_MATCH, VIN_OK, GEO_OK, TIME_WINDOW_OK, …).Tap
card
→ read-only detail (media thumbnails, metadata).\
6) Help (AI Sahayak)
Mic button (stub) + two canned Q&As in Hindi/English:
“मेरी अगली verification कब है?” → “आपकी देय तिथि 72 घंटे में है…”
“Serial plate कैसे शूट करें?” → 3 short tips.
Language toggle EN/HI (dictionary-based).
7) Sync & Simulation Bar (persistent at bottom of app)
When Offline: show Queued N and Sync disabled.
When Online: buttons Sync Now, Simulate AI Result (Pass/Fail), Simulate Officer Query.
State machine updates:
DRAFT → QUEUED_OFFLINE → UPLOADING → SUBMITTED → VALIDATING_AI → AWAITING_REVIEW → (APPROVED | QUERY_REQUESTED | REJECTED)
8) Trust Score mini
Small gauge on Home. Increment on APPROVED (+50), Clear Images (+30), decrement on Late (−20).
When threshold reached, show “VC Minted” badge (DID icon). Purely visual.
Components to Implement
TaskCard (title, due chip, aiChecks chips, Start button)
CaptureStep (media picker, prompts, GPS/time/device badges, Save)
VideoTracker (live guide, Validate → Motion-Verified/Redo
with mock IMU
lines
)
ReasonChips (success/warn/danger: ASSET_MATCH, VIN_OK, GEO_OK, DOC_TOTAL_MISMATCH, PROGRESS_OK, etc.)
QueueBar / SyncBar (shows counts
Sync
Now
simulate
toggles
)\
HistoryItem (status, score, chips)
SahayakCard (mic stub + canned Q&A, language
switch)
ConsentModal
Sample
Data(put in /data/)
categoryConfig.json
[
  {\
    "id":\"PHYSICAL_ASSET","label":"Physical Asset",
    "steps":[
      {"id":"photo_front","type":"photo",\"prompt":\"Front view of the asset"},
      {"id":"photo_serial","type":\"photo",\"prompt":\"Serial/VIN close-up"},
      {"id":"photo_context","type":"photo","prompt":\"Asset in room/work site context"},
      {"id\":"video_pan","type":"video",\"duration\":8,\"prompt":\"Pan left→right"}\
    ],
    "ai_checks":["object","serial_ocr","geo_time",\"tamper_duplicate"]
  },
  {
    "id":"HOME_REPAIR","label":"Home Repair (Milestones)",
    "steps":[
      {"id":"baseline_set","type":"photo_set","count":3,"prompt":"Take 3 baseline photos"},
      {"id":"materials_invoice","type":"doc","accept":["pdf","jpg"],"prompt":"Upload materials invoice"},
      {"id":"midwork_video","type":"video","duration":8,"prompt":"Record mid-work video"},
      {"id":"completion_set","type":"photo_set","count":3,"prompt":"Take 3 completion photos"},
      {"id":"final_bill","type":"doc","accept":["pdf","jpg"],"prompt":"Upload final bill"}
    ],
    "ai_checks":["progress_semantic","doc_ocr","geo_time","tamper_duplicate"]
  }
]
loan.json
{
  ;("loan_id")
  :"L-78231",
  "beneficiary":
  ;("name")
  :"Rajesh Kumar","phone":"+91-98XXXXXXX"
  ,
  "address":"Ward 14, Village X, District Y",
  "geofence_m":"300",
  "category":"PHYSICAL_ASSET",
  "expected_asset":"Motorcycle – Duke 390 ABS",
  "proof_window_hours":72,
  "language_pref":"hi"
}
queries.json (preloaded officer requests)
[
  {"id":"Q1","loan_id":"L-78231","step_id":"photo_serial","message":"Please re-capture VIN close-up; previous unreadable","status":"OPEN"},
  {"id":"Q2","loan_id":"L-78231","step_id":"photo_context","message":"Need wide shot from street side","status":"OPEN"}
]
reasons.ts(enum)
export const REASONS = {
  ASSET_MATCH: "Asset detected",
  VIN_OK: "VIN/Serial matched",
  GEO_OK: "Inside geofence",
  TIME_WINDOW_OK: "Captured within window",
  NO_TAMPER: "No tamper detected",
  DOC_OK: "Invoice/RC parsed",
  DOC_TOTAL_MISMATCH: "Invoice total mismatch",
  PROGRESS_OK: "Sufficient progress",
  DUPLICATE_FOUND: "Possible duplicate media",
} as const
Acceptance
Notes
Everything
client - side
with mock data;
no
real
camera, GPS, blockchain, or
server
calls.Accessibility
: focus rings, aria labels on all interactive elements, readable contrast.
Mobile first: cards stack
sticky
actions
all
text
comfortable
at
16px+.
No loan origination, EMI, or payments. Strictly verification UX.
Footer: “Ministry of Social Justice & Empowerment · Samajik Nyay Aur Shashaktikaran Vibhag”.
