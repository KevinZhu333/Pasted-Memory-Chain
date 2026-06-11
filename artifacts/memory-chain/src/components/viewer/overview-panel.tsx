import { cn } from "@/lib/utils";
import type { ChainData } from "@workspace/api-client-react";
import { FileText, Image as ImageIcon, FileCode, File } from "lucide-react";

interface OverviewPanelProps {
  chain: ChainData;
  onOpenFile: (path: string) => void;
}

function FileKindIcon({ kind, className }: { kind: string, className?: string }) {
  switch (kind?.toUpperCase()) {
    case 'MD': return <FileText className={className} />;
    case 'IMG': return <ImageIcon className={className} />;
    case 'HTML': return <FileCode className={className} />;
    case 'TEXT': return <FileCode className={className} />;
    default: return <File className={className} />;
  }
}

export function OverviewPanel({ chain, onOpenFile }: OverviewPanelProps) {
  const formatDate = (ds: string) => {
    try {
      return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(ds));
    } catch {
      return ds;
    }
  };

  const lastNode = chain.nodes?.[chain.nodes.length - 1];
  const displayFiles = chain.all_files?.slice(0, 7) || [];
  const remainingFiles = (chain.all_files?.length || 0) - displayFiles.length;

  return (
    <div className="h-full overflow-y-auto bg-card border-l">
      <div className="max-w-[520px] mx-auto p-6 md:p-8 space-y-6">
        
        {/* Snapshot Card */}
        <div className="bg-background border rounded-lg p-5 shadow-2xs">
          <div className="text-[10px] uppercase font-bold tracking-[0.05em] text-muted-foreground mb-3">Protected snapshot</div>
          <h2 className="text-xl font-serif text-foreground font-semibold mb-2">Review the shared Memory Chain</h2>
          <p className="text-sm text-body leading-relaxed mb-6">Open a round to inspect the raw conversation, then preview only files registered to this chain.</p>
          
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-card border rounded-md p-3 min-h-[76px] flex flex-col justify-center">
              <div className="text-2xl font-semibold text-foreground">{chain.round_count}</div>
              <div className="text-xs text-muted-foreground mt-0.5">Rounds</div>
            </div>
            <div className="bg-card border rounded-md p-3 min-h-[76px] flex flex-col justify-center">
              <div className="text-2xl font-semibold text-foreground">{chain.all_files?.length || 0}</div>
              <div className="text-xs text-muted-foreground mt-0.5">Files</div>
            </div>
            <div className="bg-card border rounded-md p-3 min-h-[76px] flex flex-col justify-center">
              <div className="text-lg font-mono font-medium text-foreground truncate" title={chain.source_hash}>
                {chain.source_hash?.substring(0, 8)}&hellip;
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">Hash</div>
            </div>
          </div>
        </div>

        {/* Session Details */}
        <div className="bg-background border rounded-lg p-5 shadow-2xs">
          <h3 className="text-sm font-semibold text-foreground mb-4">Session details</h3>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground shrink-0">Session ID</dt>
              <dd className="font-mono text-xs text-foreground truncate">{chain.session_id}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground shrink-0">Generated</dt>
              <dd className="text-foreground text-right">{formatDate(chain.generated_at)}</dd>
            </div>
            {chain.workspace && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground shrink-0">Workspace</dt>
                <dd className="font-mono text-xs text-foreground truncate">{chain.workspace}</dd>
              </div>
            )}
          </dl>
        </div>

        {/* Key Session Points */}
        {chain.session_points?.length > 0 && (
          <div className="bg-background border rounded-lg p-5 shadow-2xs">
            <h3 className="text-sm font-semibold text-foreground mb-4">Key session points</h3>
            <ul className="space-y-4">
              {chain.session_points.map((pt, i) => (
                <li key={i}>
                  <span className="inline-block px-1.5 py-0.5 rounded-sm bg-muted/10 text-muted-foreground text-[10px] uppercase font-bold tracking-wider mb-1.5">
                    {pt.label}
                  </span>
                  <p className="text-sm text-foreground leading-snug">{pt.text}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Latest Round */}
        {lastNode && (
          <div className="bg-background border rounded-lg p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-foreground">Latest round</h3>
              <span className="text-xs text-muted-foreground font-mono">#{lastNode.round}</span>
            </div>
            <p className="text-sm text-foreground font-medium mb-1 truncate">{lastNode.user_question}</p>
            <p className="text-sm text-muted-foreground truncate">{lastNode.assistant_summary}</p>
          </div>
        )}

        {/* Registered Files */}
        <div className="bg-background border rounded-lg p-5 shadow-2xs">
          <h3 className="text-sm font-semibold text-foreground mb-4">Registered files</h3>
          {displayFiles.length === 0 ? (
            <p className="text-sm text-muted-foreground">No files are registered in this chain.</p>
          ) : (
            <div className="space-y-2">
              {displayFiles.map((file) => (
                <button
                  key={file.id}
                  onClick={() => onOpenFile(file.path)}
                  className="w-full flex items-center gap-3 p-2 -mx-2 rounded-md hover:bg-muted/10 transition-colors text-left group"
                >
                  <FileKindIcon kind={file.kind} className="w-4 h-4 text-muted-foreground" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-foreground font-medium truncate group-hover:text-primary transition-colors">
                      {file.name}
                    </div>
                  </div>
                  <div className="text-[10px] font-mono text-muted-foreground uppercase px-1.5 py-0.5 bg-card border rounded-sm">
                    {file.kind}
                  </div>
                </button>
              ))}
              {remainingFiles > 0 && (
                <div className="text-xs text-muted-foreground pt-2 pl-2">
                  + {remainingFiles} more registered files
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="h-4" />
      </div>
    </div>
  );
}