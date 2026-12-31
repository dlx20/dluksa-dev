import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function Prose({ children }: { children: string }) {
  return (
    <div className="prose prose-sm prose-theme max-w-none tracking-default sm:prose-base prose-headings:font-display prose-headings:font-semibold prose-headings:mt-9 prose-headings:mb-3 prose-h2:text-xl prose-h3:text-lg prose-a:underline-offset-4 prose-code:before:content-none prose-code:after:content-none prose-pre:rounded-none prose-pre:plate prose-img:plate [&>:first-child]:mt-0">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Code blocks scroll sideways, so keyboard users need to reach them
          pre: ({ children }) => <pre tabIndex={0}>{children}</pre>,
        }}
      >
        {children}
      </Markdown>
    </div>
  );
}
