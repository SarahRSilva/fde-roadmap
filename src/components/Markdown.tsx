import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Renderiza o texto do onboarding. HTML cru no Markdown é ignorado (o padrão do react-markdown). */
export default function Markdown({ children }: { children: string }) {
  return (
    <div className="prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) =>
            href?.startsWith("http") ? (
              <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
            ) : (
              <a href={href}>{children}</a>
            ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
