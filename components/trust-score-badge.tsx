import { Badge } from "@/components/ui/badge"
import { Shield, Award, Star } from "lucide-react"

interface TrustScoreBadgeProps {
  score: number
  showDID?: boolean
}

export function TrustScoreBadge({ score, showDID = false }: TrustScoreBadgeProps) {
  const getLevel = (score: number) => {
    if (score >= 800) return { level: "Platinum", color: "bg-purple-500", icon: Award }
    if (score >= 600) return { level: "Gold", color: "bg-yellow-500", icon: Star }
    if (score >= 400) return { level: "Silver", color: "bg-gray-400", icon: Shield }
    return { level: "Bronze", color: "bg-orange-600", icon: Shield }
  }

  const { level, color, icon: Icon } = getLevel(score)

  return (
    <div className="flex items-center space-x-2">
      <Badge className={`${color} text-white`}>
        <Icon className="w-3 h-3 mr-1" />
        {level} {score}
      </Badge>
      {showDID && (
        <Badge variant="outline" className="text-xs">
          <Shield className="w-3 h-3 mr-1" />
          DID VC
        </Badge>
      )}
    </div>
  )
}
