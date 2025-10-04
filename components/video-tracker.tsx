"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Video, Play, Pause, RotateCcw, CheckCircle, AlertTriangle } from "lucide-react"

interface VideoTrackerProps {
  onVerificationComplete: (verified: boolean) => void
  motionPattern?: "pan" | "tilt" | "hold"
  duration?: number
}

export function VideoTracker({ onVerificationComplete, motionPattern = "pan", duration = 8 }: VideoTrackerProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [currentPhase, setCurrentPhase] = useState<"ready" | "recording" | "processing" | "complete">("ready")
  const [motionScore, setMotionScore] = useState(0)
  const [timeRemaining, setTimeRemaining] = useState(duration)
  const [verified, setVerified] = useState(false)

  useEffect(() => {
    let interval: NodeJS.Timeout

    if (isRecording && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsRecording(false)
            setCurrentPhase("processing")
            // Simulate processing delay
            setTimeout(() => {
              const success = Math.random() > 0.3 // 70% success rate
              setVerified(success)
              setCurrentPhase("complete")
              onVerificationComplete(success)
            }, 2000)
            return 0
          }
          return prev - 1
        })

        // Simulate motion tracking score
        setMotionScore((prev) => Math.min(100, prev + Math.random() * 15))
      }, 1000)
    }

    return () => clearInterval(interval)
  }, [isRecording, timeRemaining, onVerificationComplete])

  const startRecording = () => {
    setIsRecording(true)
    setCurrentPhase("recording")
    setMotionScore(0)
    setTimeRemaining(duration)
    setVerified(false)
  }

  const resetCapture = () => {
    setIsRecording(false)
    setCurrentPhase("ready")
    setMotionScore(0)
    setTimeRemaining(duration)
    setVerified(false)
  }

  const getMotionGuide = () => {
    switch (motionPattern) {
      case "pan":
        return "Pan left → right slowly"
      case "tilt":
        return "Tilt up → down slowly"
      case "hold":
        return "Hold steady for 3 seconds"
      default:
        return "Follow the motion guide"
    }
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Video Preview Area */}
          <div className="aspect-video bg-muted rounded-lg flex items-center justify-center relative overflow-hidden">
            {currentPhase === "ready" && (
              <div className="text-center space-y-4">
                <Video className="w-12 h-12 text-muted-foreground mx-auto" />
                <p className="text-sm text-muted-foreground">{getMotionGuide()}</p>
                <Button onClick={startRecording}>
                  <Play className="w-4 h-4 mr-2" />
                  Start Recording
                </Button>
              </div>
            )}

            {currentPhase === "recording" && (
              <div className="w-full h-full relative">
                {/* Recording indicator */}
                <div className="absolute top-4 left-4 flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                  <span className="text-red-600 font-medium text-sm">REC {timeRemaining}s</span>
                </div>

                {/* Motion guide overlay */}
                <div className="absolute inset-4 border-2 border-yellow-400 rounded-lg">
                  <div className="absolute top-2 left-2 text-yellow-600 text-xs font-medium">{getMotionGuide()}</div>

                  {/* Motion tracking visualization */}
                  <div className="absolute bottom-2 right-2">
                    <Badge variant={motionScore > 60 ? "default" : "secondary"}>
                      Motion: {Math.round(motionScore)}%
                    </Badge>
                  </div>
                </div>

                {/* Simulated camera feed */}
                <div className="w-full h-full bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <Video className="w-8 h-8 mx-auto mb-2" />
                    <p className="text-xs">Live Camera Feed</p>
                  </div>
                </div>
              </div>
            )}

            {currentPhase === "processing" && (
              <div className="text-center space-y-4">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-sm text-muted-foreground">Processing motion data...</p>
              </div>
            )}

            {currentPhase === "complete" && (
              <div className="text-center space-y-4">
                {verified ? (
                  <>
                    <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
                    <p className="text-green-600 font-medium">Live capture verified!</p>
                    <Badge className="bg-green-100 text-green-800">Motion Pattern Confirmed</Badge>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-12 h-12 text-orange-500 mx-auto" />
                    <p className="text-orange-600 font-medium">Motion verification failed</p>
                    <p className="text-sm text-muted-foreground">Please try again with clearer motion</p>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex space-x-2">
            {currentPhase === "recording" && (
              <Button variant="outline" onClick={() => setIsRecording(false)}>
                <Pause className="w-4 h-4 mr-2" />
                Stop
              </Button>
            )}

            {currentPhase === "complete" && !verified && (
              <Button onClick={resetCapture} className="flex-1">
                <RotateCcw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
            )}

            {currentPhase === "ready" && (
              <Button onClick={startRecording} className="flex-1">
                <Play className="w-4 h-4 mr-2" />
                Start Recording
              </Button>
            )}
          </div>

          {/* IMU Status */}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>IMU Path-Lock: Active</span>
            <Badge variant="outline" className="text-xs">
              Device Attestation ✓
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
