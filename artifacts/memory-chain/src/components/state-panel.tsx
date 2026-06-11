import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { StatusChip } from "./status-chip";
import { AlertCircle, Lock, Loader2, RefreshCcw, FileQuestion, ServerOff, Copy, Check } from "lucide-react";
import { useState, useEffect } from "react";
import { trustedCoworkReturnUrl } from "@/lib/cowork";

interface StatePanelProps {
  state: any;
  onRetry?: () => void;
  retrying?: boolean;
}

export function StatePanel({ state, onRetry, retrying }: StatePanelProps) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (copyState !== 'idle') {
      const timeout = setTimeout(() => setCopyState('idle'), copyState === 'copied' ? 1600 : 2200);
      return () => clearTimeout(timeout);
    }
  }, [copyState]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
  };

  const handleBack = () => {
    window.location.href = trustedCoworkReturnUrl();
  };

  let title = "";
  let desc = "";
  let Icon = Loader2;
  let iconClass = "text-muted-foreground";
  let iconBg = "bg-muted/10";

  switch (state.type) {
    case 'loading':
      title = "Loading Memory Chain";
      desc = "Checking the latest protected snapshot.";
      Icon = Loader2;
      iconClass = "text-muted-foreground animate-spin";
      break;
    case 'processing':
      title = "Memory Chain is being prepared";
      desc = "This page will refresh automatically while the snapshot is being prepared.";
      Icon = RefreshCcw;
      iconClass = "text-chart-3 animate-spin";
      iconBg = "bg-chart-3/10";
      break;
    case 'generated':
      title = "Memory Chain generated";
      desc = "The chain has been generated and will be available shortly. Refreshing automatically.";
      Icon = RefreshCcw;
      iconClass = "text-chart-3 animate-spin";
      iconBg = "bg-chart-3/10";
      break;
    case 'failed':
      title = "Memory Chain generation failed";
      desc = state.message || "An error occurred while generating the Memory Chain.";
      Icon = AlertCircle;
      iconClass = "text-destructive";
      iconBg = "bg-destructive/10";
      break;
    case 'unavailable':
      title = "Memory Chain unavailable";
      desc = state.message || "Memory Chain integration is not configured or available.";
      Icon = ServerOff;
      iconClass = "text-destructive";
      iconBg = "bg-destructive/10";
      break;
    case 'missing':
      title = "Snapshot not found";
      desc = "The protected share or generated chain was not found.";
      Icon = FileQuestion;
      iconClass = "text-muted-foreground";
      break;
    case 'unauthorized':
      title = "Access restricted";
      desc = "You are not signed in or do not have access to this protected share.";
      Icon = Lock;
      iconClass = "text-muted-foreground";
      break;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-56px)] bg-background p-4">
      <div className="w-full max-w-[560px] bg-card border rounded-xl shadow-sm p-8 flex flex-col items-center text-center">
        <div className={`w-[42px] h-[42px] rounded-full flex items-center justify-center mb-6 ${iconBg}`}>
          <Icon className={`w-5 h-5 ${iconClass}`} />
        </div>
        
        <StatusChip type={state.type} />
        
        <h2 className="mt-4 font-serif text-2xl text-foreground font-medium">{title}</h2>
        <p className="mt-2 text-body text-muted-foreground max-w-[400px]">
          {desc}
        </p>

        <div className="mt-8 flex items-center gap-3">
          <Button variant="outline" onClick={handleBack}>
            Back
          </Button>
          <Button variant="secondary" onClick={handleCopy} className="min-w-[120px]">
            {copyState === 'copied' ? (
              <><Check className="w-4 h-4 mr-2 text-chart-2" />Copied</>
            ) : copyState === 'failed' ? (
              <><AlertCircle className="w-4 h-4 mr-2 text-destructive" />Failed</>
            ) : (
              <><Copy className="w-4 h-4 mr-2" />Copy link</>
            )}
          </Button>
          {state.retryable && onRetry && (
            <Button variant="default" onClick={onRetry} disabled={retrying}>
              {retrying && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Retry
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
