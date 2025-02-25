import { ExperimentCard } from "@/components/experiment-card"

export default function ExperimentsPage() {
  return (
    <div className="space-y-6">
      <p className="text-neutral-400 text-sm leading-relaxed">
        As we continue testing components of our software, we'll periodically release experiments to test different
        parts of the workflow.
      </p>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <ExperimentCard
          title="Storyboard Designer"
          description="Generate a storyboard for a playable ad from a simple prompt. Test our AI-powered storyboard generation capabilities."
          status="alpha"
          href="/experiments/storyboard"
          features={[
            "AI-powered storyboard generation",
            "Multiple game style templates",
            "Customizable output parameters",
            "Real-time preview and editing",
          ]}
        />
      </div>
    </div>
  )
}

