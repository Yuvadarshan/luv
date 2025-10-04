import { Badge } from "@/components/ui/badge"
import { CheckCircle, AlertTriangle, XCircle, Info } from "lucide-react"

interface ReasonChip {
  type: "success" | "warning" | "error" | "info"
  label: string
}

interface ReasonChipsProps {
  chips: ReasonChip[]
}

export function ReasonChips({ chips }: ReasonChipsProps) {
  const getChipStyles = (type: ReasonChip["type"]) => {
    switch (type) {
      case "success":
        return {
          className: "bg-green-100 text-green-800 border-green-200 dark:bg-green-900 dark:text-green-100",
          icon: CheckCircle,
        }
      case "warning":
        return {
          className: "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900 dark:text-yellow-100",
          icon: AlertTriangle,
        }
      case "error":
        return {
          className: "bg-red-100 text-red-800 border-red-200 dark:bg-red-900 dark:text-red-100",
          icon: XCircle,
        }
      case "info":
        return {
          className: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900 dark:text-blue-100",
          icon: Info,
        }
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {chips.map((chip, index) => {
        const { className, icon: Icon } = getChipStyles(chip.type)
        return (
          <Badge key={index} variant="outline" className={className}>
            <Icon className="w-3 h-3 mr-1" />
            {chip.label}
          </Badge>
        )
      })}
    </div>
  )
}
