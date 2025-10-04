import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Upload, Camera, Brain, UserCheck, FileText, Package } from "lucide-react"

export function OverviewTab() {
  const categories = [
    { label: "Physical Asset", icon: Package },
    { label: "Home Repair (milestones)", icon: CheckCircle },
    { label: "Education Fees (docs)", icon: FileText },
  ]

  const processSteps = [
    { icon: Upload, label: "Ingest loan (CSV/API)" },
    { icon: Camera, label: "Citizen capture (photos/video/docs with GPS+time)" },
    { icon: Brain, label: "AI validation (object/scene, OCR, geo-time, tamper/duplicate)" },
    { icon: UserCheck, label: "Officer review (Approve/Query/Reject)" },
    { icon: CheckCircle, label: "Status back to bank" },
    { icon: FileText, label: "Audit bundle" },
  ]

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-balance">
          AI-assisted, offline-first verification of loan utilization (post-disbursal)
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty">
          Streamline loan verification with advanced AI technology, ensuring transparency and efficiency in the
          post-disbursal process.
        </p>
      </div>

      {/* Categories */}
      <div className="flex flex-wrap justify-center gap-2">
        {categories.map((category, index) => (
          <Badge key={index} variant="secondary" className="px-3 py-1">
            <category.icon className="w-4 h-4 mr-2" />
            {category.label}
          </Badge>
        ))}
      </div>

      {/* Process Flow */}
      <Card>
        <CardHeader>
          <CardTitle>Verification Process</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {processSteps.map((step, index) => (
              <div key={index} className="flex items-start space-x-3 p-4 rounded-lg bg-muted/50">
                <div className="flex-shrink-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <step.icon className="w-4 h-4 text-primary-foreground" />
                </div>
                <div>
                  <p className="font-medium text-sm">{step.label}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Key Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Brain className="w-5 h-5 text-primary" />
              <span>AI-Powered</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Advanced machine learning algorithms for object detection, OCR, and fraud prevention.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-primary" />
              <span>Offline-First</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Works seamlessly without internet connectivity, syncing when connection is available.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="w-5 h-5 text-primary" />
              <span>Audit Ready</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Complete audit trails with tamper-evident evidence packs and blockchain anchoring.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
