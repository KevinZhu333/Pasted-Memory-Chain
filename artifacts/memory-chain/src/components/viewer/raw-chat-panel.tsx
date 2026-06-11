import { cn } from "@/lib/utils";
import type { ChainNode } from "@workspace/api-client-react";
import { X, ChevronLeft, ChevronRight, File } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Markdown } from "../ui/markdown";

interface RawChatPanelProps {
  node: ChainNode;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev: boolean;
  hasNext: boolean;
  activeFilePath: string | null;
  onOpenFile: (path: string) => void;
}

export function RawChatPanel({ node, onClose, onPrev, onNext, hasPrev, hasNext, activeFilePath, onOpenFile }: RawChatPanelProps) {
  
  const renderFileChips = (files: any[], title: string) => {
    if (!files?.length) return null;
    return (
      <div className="mt-6 pt-4 border-t">
        <div className="text-xs font-semibold text-foreground mb-3 flex items-center gap-2">
          {title}
          <span className="px-1.5 py-0.5 rounded-full bg-muted/20 text-[10px] text-muted-foreground">{files.length}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {files.map(f => {
            const isActive = activeFilePath === f.path;
            return (
              <button
                key={f.id}
                onClick={() => onOpenFile(f.path)}
                aria-pressed={isActive}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors",
                  isActive 
                    ? "bg-primary text-primary-foreground border-primary" 
                    : "bg-background text-foreground border-border hover:border-primary/40 hover:bg-muted/5"
                )}
              >
                <File className={cn("w-3.5 h-3.5", isActive ? "text-primary-foreground/80" : "text-muted-foreground")} />
                <span className="truncate max-w-[200px]">{f.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-card border-l relative">
      {/* Header */}
      <div className="shrink-0 border-b bg-background px-4 py-3 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            Raw conversation
            <span className="text-muted-foreground font-normal">· Round {node.round}</span>
          </div>
          <button 
            onClick={onClose}
            aria-label="Close raw conversation"
            className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-destructive/10 hover:text-destructive text-muted-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center justify-between">
          <div className="text-xs text-muted-foreground font-mono truncate mr-4">
            Node {node.id} — final response and registered files
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button variant="outline" size="icon" className="w-7 h-7" disabled={!hasPrev} onClick={onPrev}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="icon" className="w-7 h-7" disabled={!hasNext} onClick={onNext}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-8">
        
        {/* User Message */}
        <div className="flex gap-4">
          <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold text-sm shrink-0 border border-primary/20">
            U
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-sm font-semibold text-foreground">User</span>
              <span className="text-xs text-muted-foreground">· Round {node.round}</span>
            </div>
            <div className="bg-background border rounded-lg p-4 text-sm text-foreground leading-relaxed shadow-sm">
              {node.user_question}
            </div>
          </div>
        </div>

        {/* Assistant Message */}
        <div className="flex gap-4">
          <div className="w-8 h-8 rounded-full bg-chart-3/10 text-chart-3 flex items-center justify-center font-semibold text-sm shrink-0 border border-chart-3/20">
            AI
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-sm font-semibold text-foreground">Assistant response</span>
              <span className="text-xs text-muted-foreground">· Verified context</span>
            </div>
            <div className="bg-background border rounded-lg p-5 shadow-sm">
              {node.assistant_response ? (
                <Markdown content={node.assistant_response} />
              ) : (
                <div className="text-sm text-muted-foreground italic">No assistant response was captured for this round.</div>
              )}
              
              {renderFileChips(node.referenced_files, "Referenced files")}
              {renderFileChips(node.generated_files, "Generated files")}
              
              {(!node.referenced_files?.length && !node.generated_files?.length) && (
                <div className="mt-6 pt-4 border-t text-xs text-muted-foreground">
                  No files in this section.
                </div>
              )}
            </div>
          </div>
        </div>
        
        <div className="h-8" />
      </div>
    </div>
  );
}