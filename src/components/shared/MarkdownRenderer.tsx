import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function MarkdownRenderer({ content }: { content: string }) {
  return (
    <div className="prose prose-invert max-w-none prose-p:text-on-surface prose-headings:text-on-background prose-a:text-primary hover:prose-a:underline prose-code:text-primary-fixed prose-pre:bg-surface-container-high prose-blockquote:border-l-[3px] prose-blockquote:border-l-primary/30 prose-table:border-collapse prose-th:border prose-th:border-outline-variant/30 prose-th:bg-surface-container-low prose-th:p-3 prose-th:text-left prose-td:border prose-td:border-outline-variant/30 prose-td:p-3">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
