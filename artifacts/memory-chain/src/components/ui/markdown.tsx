import { cn } from "@/lib/utils";

export function Markdown({ content, className }: { content: string; className?: string }) {
  const html = content
    // Escape HTML
    .replace(/</g, '&lt;').replace(/>/g, '&gt;')
    // Headers
    .replace(/^### (.*$)/gim, '<h3 class="text-lg font-serif font-semibold mt-6 mb-2 text-foreground">$1</h3>')
    .replace(/^## (.*$)/gim, '<h2 class="text-xl font-serif font-semibold mt-8 mb-3 text-foreground">$1</h2>')
    .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-serif font-bold mt-8 mb-4 text-foreground">$1</h1>')
    // Code blocks
    .replace(/```[\s\S]*?\n([\s\S]*?)```/g, '<pre class="bg-muted/30 border border-muted-border p-4 rounded-md overflow-x-auto text-[13px] font-mono my-4 text-foreground"><code>$1</code></pre>')
    // Inline code
    .replace(/`([^`]+)`/g, '<code class="bg-muted/50 px-1.5 py-0.5 rounded-sm text-[13px] font-mono text-foreground">$1</code>')
    // Bold
    .replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-foreground">$1</strong>')
    // Italic
    .replace(/\*([^*]+)\*/g, '<em class="italic">$1</em>')
    // Links
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-primary hover:underline">$1</a>')
    // Mentions @file:id
    .replace(/@file:([a-zA-Z0-9_-]+)/g, '<span class="text-primary font-medium">@file:$1</span>')
    // Paragraphs
    .replace(/\n\n/g, '</p><p class="mt-4">')
    // Line breaks
    .replace(/\n/g, '<br />');

  return (
    <div 
      className={cn("prose prose-sm max-w-none text-body leading-relaxed", className)} 
      dangerouslySetInnerHTML={{ __html: `<p>${html}</p>` }} 
    />
  );
}