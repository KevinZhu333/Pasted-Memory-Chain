import { cn } from "@/lib/utils";

interface StatusChipProps {
  type: string;
}

export function StatusChip({ type }: StatusChipProps) {
  let label = "Loading";
  let dotColor = "bg-muted-foreground";
  let bgColor = "bg-muted/10";
  let textColor = "text-muted-foreground";

  switch (type) {
    case 'loading':
      label = "Loading";
      dotColor = "bg-muted-foreground animate-pulse";
      break;
    case 'processing':
    case 'generated':
      label = "Processing";
      dotColor = "bg-chart-3 animate-pulse";
      bgColor = "bg-chart-3/10";
      textColor = "text-chart-3";
      break;
    case 'ready':
      label = "Ready";
      dotColor = "bg-chart-2";
      bgColor = "bg-chart-2/10";
      textColor = "text-chart-2";
      break;
    case 'warning':
      label = "Warning";
      dotColor = "bg-chart-4";
      bgColor = "bg-chart-4/10";
      textColor = "text-chart-4";
      break;
    case 'failed':
    case 'unavailable':
    case 'missing':
      label = "Failed";
      dotColor = "bg-destructive";
      bgColor = "bg-destructive/10";
      textColor = "text-destructive";
      break;
    case 'unauthorized':
      label = "Unauthorized";
      dotColor = "bg-muted-foreground";
      break;
  }

  return (
    <div className={cn("inline-flex items-center gap-2 px-3 py-1 rounded-full min-h-[26px]", bgColor)}>
      <div className={cn("w-1.5 h-1.5 rounded-full", dotColor)} />
      <span className={cn("text-xs font-bold uppercase tracking-wider", textColor)}>{label}</span>
    </div>
  );
}
