import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FlaskRoundIcon as Flask, CheckCircle2 } from "lucide-react"

interface ExperimentCardProps {
  title: string
  description: string
  status: "alpha" | "beta" | "stable"
  href: string
  features: string[]
}

export function ExperimentCard({ title, description, status, href, features }: ExperimentCardProps) {
  const statusColors = {
    alpha: "bg-yellow-500/20 text-yellow-500 border-yellow-500/20",
    beta: "bg-blue-500/20 text-blue-500 border-blue-500/20",
    stable: "bg-green-500/20 text-green-500 border-green-500/20",
  }

  return (
    <Link href={href}>
      <Card
        className="group transition-all duration-200 border-white/[0.08] bg-neutral-900/50 
        backdrop-blur-xl hover:bg-neutral-900/70 hover:border-white/[0.2] hover:transform 
        hover:translate-y-[-2px] hover:shadow-lg hover:shadow-white/[0.05]"
      >
        <CardHeader className="border-b border-white/[0.08] group-hover:border-white/[0.2] transition-colors duration-200 p-4">
          <CardTitle className="flex items-center justify-between text-base text-white">
            <div className="flex items-center space-x-2">
              <Flask className="h-4 w-4 text-white" />
              <span>{title}</span>
            </div>
            <Badge variant="outline" className={`ml-2 text-xs px-1.5 py-0.5 ${statusColors[status]}`}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 space-y-3">
          <p className="text-neutral-300 text-sm leading-relaxed">{description}</p>
          <div className="space-y-2">
            <h4 className="text-xs font-medium text-neutral-400">Key Features:</h4>
            <ul className="space-y-1">
              {features.map((feature, index) => (
                <li key={index} className="flex items-center space-x-2 text-xs text-neutral-300">
                  <CheckCircle2 className="h-3 w-3 text-green-500 flex-shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}