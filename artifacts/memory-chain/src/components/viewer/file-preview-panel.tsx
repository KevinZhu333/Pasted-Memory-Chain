import { X, Lock, AlertCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { Markdown } from "../ui/markdown";

interface FilePreviewPanelProps {
  filePath: string;
  shareId: string | null;
  onClose: () => void;
  chainFiles: any[];
}

export function FilePreviewPanel({ filePath, shareId, onClose, chainFiles }: FilePreviewPanelProps) {
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fileMeta = chainFiles.find(f => f.path === filePath) || { 
    name: filePath.split('/').pop() || filePath, 
    kind: 'UNKNOWN',
    media_type: 'unknown'
  };

  useEffect(() => {
    setLoading(true);
    setError(null);
    setContent(null);

    const fetchFile = async () => {
      try {
        const url = shareId 
          ? `/api/chains/by-session/${shareId}/files?path=${encodeURIComponent(filePath)}`
          : `/sample-files/${filePath.split('/').pop()}`; // demo mode fallback

        const res = await fetch(url);
        if (!res.ok) {
          if (res.status === 401 || res.status === 403) throw new Error("You do not have access to preview this registered file.");
          if (res.status === 404) throw new Error("This registered file is unavailable.");
          if (res.status === 413) throw new Error("This file is too large to preview.");
          throw new Error("Could not load this preview.");
        }
        
        if (fileMeta.kind === 'IMG') {
          setContent(url);
        } else {
          const text = await res.text();
          setContent(text);
        }
      } catch (err: any) {
        if (!shareId) {
          setContent(`// Simulated file content for ${filePath}\n\nexport const example = "Demo mode content";`);
        } else {
          setError(err.message || "Could not load this preview.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchFile();
  }, [filePath, shareId]);

  const renderContent = () => {
    if (loading) {
      return <div className="p-8 text-center text-sm text-muted-foreground animate-pulse">Loading preview...</div>;
    }
    if (error) {
      return (
        <div className="p-8 flex flex-col items-center justify-center text-center h-full">
          <AlertCircle className="w-8 h-8 text-destructive mb-3" />
          <div className="text-sm text-destructive">{error}</div>
        </div>
      );
    }
    if (fileMeta.kind === 'MD') {
      return <div className="p-6"><Markdown content={content || ''} /></div>;
    }
    if (fileMeta.kind === 'TEXT') {
      return (
        <pre className="p-4 text-[13px] font-mono leading-relaxed text-foreground overflow-x-auto min-w-full inline-block">
          <code>{content}</code>
        </pre>
      );
    }
    if (fileMeta.kind === 'HTML') {
      return (
        <iframe 
          sandbox="" 
          srcDoc={content || ''} 
          className="w-full h-full border-0 bg-white"
          title="HTML Preview"
        />
      );
    }
    if (fileMeta.kind === 'IMG') {
      return (
        <div className="w-full h-full flex items-center justify-center bg-muted/10 p-8">
          <img 
            src={content || ''} 
            alt={fileMeta.name} 
            className="max-w-full max-h-full object-contain shadow-sm border bg-white"
            onError={() => setError("Image failed to load.")}
          />
        </div>
      );
    }
    
    return <div className="p-8 text-center text-sm text-muted-foreground">Preview is not available for this file type.</div>;
  };

  return (
    <div className="flex flex-col h-full bg-background border-l relative">
      <div className="shrink-0 border-b bg-card">
        {/* Scope Note */}
        <div className="px-4 py-1.5 bg-[#f3efe6] border-b border-[#e5d9c8] flex items-center gap-2 text-[11px] font-medium text-body">
          <Lock className="w-3 h-3 text-primary" />
          Limited to this protected Memory Chain
        </div>
        
        {/* Header */}
        <div className="px-4 py-3 flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="px-1.5 py-0.5 rounded-[4px] bg-muted/15 border text-[10px] font-mono text-muted-foreground uppercase font-bold tracking-wider">
                {fileMeta.kind}
              </span>
              <span className="text-[11px] text-muted-foreground uppercase tracking-wider">{fileMeta.media_type || 'registered file'}</span>
            </div>
            <h3 className="text-sm font-semibold text-foreground truncate" title={fileMeta.name}>
              {fileMeta.name}
            </h3>
          </div>
          <button 
            onClick={onClose}
            aria-label="Close file preview"
            className="w-7 h-7 shrink-0 flex items-center justify-center rounded-md hover:bg-destructive/10 hover:text-destructive text-muted-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        
        {/* Metadata strip */}
        <div className="px-4 py-2 border-t bg-background/50 flex items-center gap-2 overflow-hidden">
          <span className="text-[11px] text-muted-foreground font-medium shrink-0 uppercase tracking-wider">Registered path</span>
          <code className="text-[11px] text-foreground font-mono truncate" title={filePath}>{filePath}</code>
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-card relative">
        {renderContent()}
      </div>
    </div>
  );
}