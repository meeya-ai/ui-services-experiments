import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface AlphaWarningProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AlphaWarning({ open, onOpenChange }: AlphaWarningProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-neutral-900 border-neutral-800">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-white">Alpha Software Warning</AlertDialogTitle>
          <AlertDialogDescription className="text-neutral-400">
            This feature is currently in alpha phase. It may be unstable, contain bugs, or undergo significant changes.
            Use with caution and expect potential issues during testing.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction className="bg-neutral-800 text-white hover:bg-neutral-700">Continue</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

