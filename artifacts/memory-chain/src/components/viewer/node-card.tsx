import { cn } from "@/lib/utils";
import type { ChainNode } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";

interface NodeCardProps {
  node: ChainNode;
  isActive: boolean;
  onClick: () => void;
  onContinue?: () => void;
  isContinuing?: boolean;
  shareMode: boolean;
}

export function NodeCard({ node, isActive, onClick, onContinue, isContinuing, shareMode }: NodeCardProps) {
  const fileCount = (node.referenced_files?.length || 0) + (node.generated_files?.length || 0);

  return (
    <div 
      role="button"
      tabIndex={0}
      className={cn(
        "relative text-left w-full rounded-lg border transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isActive ? "bg-card border-primary/30 shadow-sm" : "bg-card/50 border-border hover:border-primary/20 hover:bg-card"
      )}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } }}
    >
      {isActive && <div className="absolute left-[-1px] top-[-1px] bottom-[-1px] w-1 bg-primary rounded-l-lg" />}
      
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase font-bold tracking-[0.05em] text-muted-foreground">
            Round {node.round}
          </span>
          {fileCount > 0 && (
            <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-sm bg-muted/10 text-muted-foreground text-[10px] font-medium border">
              {fileCount} {fileCount === 1 ? 'file' : 'files'}
            </span>
          )}
        </div>
        
        <h4 className="text-[15px] font-medium text-foreground leading-snug line-clamp-2 mb-1.5">
          {node.user_question}
        </h4>
        
        <p className="text-[13px] text-muted-foreground truncate">
          {node.assistant_summary}
        </p>
      </div>

      {shareMode && (
        <div className={cn("px-4 pb-4 pt-1", isActive ? "block" : "hidden md:block")}>
          <Button 
            variant="secondary" 
            size="sm" 
            className={cn("w-full h-8 bg-background border shadow-2xs hover:bg-muted/10 hover:text-primary transition-colors text-xs")}
            onClick={(e) => { e.stopPropagation(); onContinue?.(); }}
            disabled={isContinuing}
          >
            <Play className="w-3 h-3 mr-1.5" />
            {isContinuing ? 'Continuing...' : 'Continue from here'}
          </Button>
        </div>
      )}
    </div>
  );
}