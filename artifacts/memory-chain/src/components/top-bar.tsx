import { cn } from "@/lib/utils";
import { Link2, ArrowLeft, Check, Copy, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusChip } from "./status-chip";
import { useState, useEffect } from "react";
import { trustedCoworkReturnUrl } from "@/lib/cowork";

interface TopBarProps {
  stateType: string;
  shareId: string | null;
  roundCount?: number;
}

export function TopBar({ stateType, shareId, roundCount }: TopBarProps) {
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

  return (
    <div className="grid grid-cols-3 items-center h-14 px-6 border-b bg-card">
      <div className="flex items-center gap-3 min-w-[160px]">
        <div className="flex items-center justify-center w-8 h-8 rounded bg-primary/10 text-primary">
          <Link2 className="w-4 h-4" />
        </div>
        <div>
          <div className="font-serif text-[17px] font-semibold tracking-tight text-foreground leading-none">
            Memory Chain
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">
            {shareId ? (
              <span className="flex items-center gap-1.5">
                <span className="px-1.5 py-0.5 rounded-sm bg-muted/20 text-[10px] uppercase font-medium tracking-wider">
                  Protected
                </span>
                {roundCount !== undefined && <span>· {roundCount} rounds</span>}
              </span>
            ) : (
              <span>Demo Mode</span>
            )}
          </div>
        </div>
      </div>
      
      <div className="flex justify-center">
        <StatusChip type={stateType} />
      </div>
      
      <div className="flex justify-end gap-2 min-w-[220px]">
        <Button variant="outline" size="sm" onClick={handleBack} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
        <Button variant="secondary" size="sm" onClick={handleCopy} className="w-[120px]">
          {copyState === 'copied' ? (
            <>
              <Check className="w-4 h-4 mr-2 text-chart-2" />
              Link copied
            </>
          ) : copyState === 'failed' ? (
            <>
              <AlertCircle className="w-4 h-4 mr-2 text-destructive" />
              Failed
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 mr-2" />
              Copy link
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
