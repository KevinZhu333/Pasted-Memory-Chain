import { cn } from "@/lib/utils";
import type { ChainNode } from "@workspace/api-client-react";
import { NodeCard } from "./node-card";
import { Lock } from "lucide-react";

interface TimelineProps {
  nodes: ChainNode[];
  activeNodeId: string | null;
  onSelectNode: (id: string) => void;
  onContinue?: (round: number) => void;
  continuingRound: number | null;
  shareMode: boolean;
}

export function Timeline({ nodes, activeNodeId, onSelectNode, onContinue, continuingRound, shareMode }: TimelineProps) {
  if (!nodes?.length) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center text-muted-foreground text-sm">
        No Memory Chain nodes are available yet.
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-background/50">
      <div className="p-4 md:p-6 pb-2">
        <div className="flex items-start gap-3 p-3 bg-[#f3efe6] border border-[#e5d9c8] rounded-md text-[13px] text-body mb-2 shadow-2xs">
          <Lock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <p>You are viewing a protected, read-only snapshot of a shared Cowork session. Files are limited to this chain.</p>
        </div>
      </div>

      <div className="relative px-4 md:px-6 pb-12">
        <div className="absolute left-[30px] md:left-[38px] top-4 bottom-12 w-px bg-border/80" />
        
        <div className="space-y-[18px] relative z-10">
          {nodes.map((node) => (
            <div key={node.id} className="flex gap-4 md:gap-5">
              <div className="flex flex-col items-center pt-2 w-[28px] shrink-0">
                <div className={cn(
                  "w-[28px] h-[28px] rounded-full flex items-center justify-center text-[11px] font-bold z-10 border-[1.5px] transition-colors relative bg-background",
                  activeNodeId === node.id 
                    ? "border-primary text-primary" 
                    : "border-muted-foreground/30 text-muted-foreground"
                )}>
                  {node.round}
                </div>
              </div>
              <div className="flex-1 min-w-0 pb-1">
                <NodeCard 
                  node={node}
                  isActive={activeNodeId === node.id}
                  onClick={() => onSelectNode(node.id)}
                  onContinue={() => onContinue?.(node.round)}
                  isContinuing={continuingRound === node.round}
                  shareMode={shareMode}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}