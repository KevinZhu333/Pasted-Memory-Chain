import { useEffect, useState } from "react";
import { useRoute } from "wouter";
import { getChainLatest, getShareStatus, getMemoryStatus, useContinueShare, useRetryShare } from "@workspace/api-client-react";
import { TopBar } from "@/components/top-bar";
import { StatePanel } from "@/components/state-panel";
import { Timeline } from "@/components/viewer/timeline";
import { OverviewPanel } from "@/components/viewer/overview-panel";
import { RawChatPanel } from "@/components/viewer/raw-chat-panel";
import { FilePreviewPanel } from "@/components/viewer/file-preview-panel";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { AlertCircle, X } from "lucide-react";

type ViewerState =
  | { type: 'loading' }
  | { type: 'processing', status: string, polling: boolean }
  | { type: 'generated', polling: boolean }
  | { type: 'ready', chain: any }
  | { type: 'failed', message: string, retryable: boolean }
  | { type: 'unavailable', message: string, retryable: boolean }
  | { type: 'missing' }
  | { type: 'unauthorized' };

export default function ViewerPage() {
  const [match, params] = useRoute("/shares/:shareId");
  const shareId = match ? params?.shareId : null;
  
  const [state, setState] = useState<ViewerState>({ type: 'loading' });
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [activeFilePath, setActiveFilePath] = useState<string | null>(null);
  
  const [continuingRound, setContinuingRound] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  
  const continueShare = useContinueShare();
  const retryShare = useRetryShare();

  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    const searchParams = new URLSearchParams(hash);
    const roundParam = searchParams.get('round');
    const fileParam = searchParams.get('file');
    
    if (state.type === 'ready' && state.chain) {
      if (roundParam) {
        const node = state.chain.nodes?.find((n: any) => n.id === roundParam || n.round.toString() === roundParam);
        if (node) setActiveNodeId(node.id);
      }
      if (fileParam) {
        setActiveFilePath(fileParam);
      }
    }
  }, [state.type]);

  useEffect(() => {
    if (state.type !== 'ready') return;
    const searchParams = new URLSearchParams();
    if (activeNodeId) {
      const node = state.chain.nodes?.find((n: any) => n.id === activeNodeId);
      if (node) searchParams.set('round', node.id);
    }
    if (activeFilePath) {
      searchParams.set('file', activeFilePath);
    }
    
    const newHash = searchParams.toString();
    window.history.replaceState(null, '', newHash ? `#${newHash}` : window.location.pathname);
  }, [activeNodeId, activeFilePath, state.type]);

  useEffect(() => {
    let mounted = true;
    let pollTimer: NodeJS.Timeout;

    const loadData = async () => {
      if (!shareId) {
        try {
          const res = await fetch('/sample-chain.json');
          const data = await res.json();
          if (mounted) setState({ type: 'ready', chain: data });
        } catch {
          if (mounted) setState({ type: 'failed', message: 'Failed to load demo data', retryable: true });
        }
        return;
      }

      try {
        const chain = await getChainLatest(shareId);
        if (mounted) setState({ type: 'ready', chain });
      } catch (err: any) {
        if (err.status === 401 || err.status === 403) {
          if (mounted) setState({ type: 'unauthorized' });
          return;
        }
        
        try {
          const status = await getShareStatus(shareId);
          if (status.status === 'processing') {
            if (mounted) setState({ type: 'processing', status: status.status, polling: true });
          } else if (status.status === 'generated') {
            if (mounted) setState({ type: 'generated', polling: true });
          } else {
            if (mounted) setState({ type: 'failed', message: status.detail || 'Failed', retryable: status.retryable });
          }
        } catch (err2: any) {
          if (err2.status === 404) {
             if (mounted) setState({ type: 'missing' });
             return;
          }
          try {
            const memStatus = await getMemoryStatus(shareId);
            if (mounted) setState({ type: 'unavailable', message: memStatus.detail || 'Unavailable', retryable: memStatus.retryable });
          } catch (err3) {
            if (mounted) setState({ type: 'missing' });
          }
        }
      }
    };

    if (state.type === 'loading' || (state as any).polling) {
       loadData();
       if ((state as any).polling) {
         pollTimer = setTimeout(loadData, 5000);
       }
    }

    return () => {
      mounted = false;
      clearTimeout(pollTimer);
    };
  }, [shareId, state.type]);

  const handleRetry = async () => {
    if (!shareId) {
      setState({ type: 'loading' });
      return;
    }
    try {
      await retryShare.mutateAsync({ shareId });
      setState({ type: 'loading' });
    } catch (err: any) {
      setActionError(err.message || 'Retry failed');
    }
  };

  const handleContinue = async (round: number) => {
    if (!shareId) return;
    setContinuingRound(round);
    setActionError(null);
    try {
      const result = await continueShare.mutateAsync({ shareId, data: { upToTurn: round } });
      if (result.url) {
        window.location.href = result.url;
      }
    } catch (err: any) {
      setActionError(err.message || 'Could not continue from this round');
      setContinuingRound(null);
    }
  };

  if (state.type !== 'ready') {
    return (
      <div className="flex flex-col h-[100dvh] overflow-hidden bg-background">
        <TopBar stateType={state.type} shareId={shareId} />
        <StatePanel state={state} onRetry={handleRetry} retrying={retryShare.isPending} />
      </div>
    );
  }

  const chain = state.chain;
  const activeNodeIndex = activeNodeId ? chain.nodes?.findIndex((n: any) => n.id === activeNodeId) : -1;
  const activeNode = activeNodeIndex >= 0 ? chain.nodes[activeNodeIndex] : null;

  const hasPrev = activeNodeIndex > 0;
  const hasNext = activeNodeIndex >= 0 && activeNodeIndex < chain.nodes.length - 1;

  return (
    <div className="flex flex-col h-[100dvh] overflow-hidden bg-background font-sans text-body">
      <TopBar stateType="ready" shareId={shareId} roundCount={chain.round_count} />
      
      {actionError && (
        <div className="bg-destructive/10 border-b border-destructive/20 px-6 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-medium text-destructive">
            <AlertCircle className="w-4 h-4" />
            {actionError}
          </div>
          <button onClick={() => setActionError(null)} className="text-destructive/70 hover:text-destructive">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal" className="h-full">
          
          <ResizablePanel defaultSize={25} minSize={20} maxSize={40} className="bg-background">
            <Timeline 
              nodes={chain.nodes || []}
              activeNodeId={activeNodeId}
              onSelectNode={(id) => { setActiveNodeId(id); setActiveFilePath(null); }}
              onContinue={shareId ? handleContinue : undefined}
              continuingRound={continuingRound}
              shareMode={!!shareId}
            />
          </ResizablePanel>

          <ResizableHandle className="w-1 bg-border/50 hover:bg-primary/20 transition-colors hidden xl:flex" />

          {!activeNodeId ? (
            <ResizablePanel defaultSize={75}>
              <OverviewPanel 
                chain={chain} 
                onOpenFile={(path) => {
                  const node = chain.nodes?.find((n: any) => 
                    n.generated_files?.some((f: any) => f.path === path) || 
                    n.referenced_files?.some((f: any) => f.path === path)
                  );
                  if (node) {
                    setActiveNodeId(node.id);
                  } else if (chain.nodes?.length > 0) {
                    setActiveNodeId(chain.nodes[chain.nodes.length - 1].id);
                  }
                  setActiveFilePath(path);
                }}
              />
            </ResizablePanel>
          ) : (
            <>
              <ResizablePanel defaultSize={activeFilePath ? 40 : 75} minSize={30}>
                <RawChatPanel 
                  node={activeNode}
                  onClose={() => { setActiveNodeId(null); setActiveFilePath(null); }}
                  hasPrev={hasPrev}
                  hasNext={hasNext}
                  onPrev={() => { setActiveNodeId(chain.nodes[activeNodeIndex - 1].id); setActiveFilePath(null); }}
                  onNext={() => { setActiveNodeId(chain.nodes[activeNodeIndex + 1].id); setActiveFilePath(null); }}
                  activeFilePath={activeFilePath}
                  onOpenFile={setActiveFilePath}
                />
              </ResizablePanel>

              {activeFilePath && (
                <>
                  <ResizableHandle className="w-1 bg-border/50 hover:bg-primary/20 transition-colors hidden xl:flex" />
                  <ResizablePanel defaultSize={35} minSize={25}>
                    <FilePreviewPanel 
                      filePath={activeFilePath}
                      shareId={shareId}
                      chainFiles={chain.all_files || []}
                      onClose={() => setActiveFilePath(null)}
                    />
                  </ResizablePanel>
                </>
              )}
            </>
          )}
          
        </ResizablePanelGroup>
      </div>
    </div>
  );
}