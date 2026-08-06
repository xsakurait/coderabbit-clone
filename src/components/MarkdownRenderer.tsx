"use client";

import React, { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import mermaid from 'mermaid';

interface MarkdownRendererProps {
  content: string;
}

const Mermaid = ({ chart }: { chart: string }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: true,
      theme: 'default',
      securityLevel: 'loose',
    });
    
    if (ref.current) {
      ref.current.removeAttribute('data-processed');
      mermaid.contentLoaded();
    }
  }, [chart]);

  return <div ref={ref} className="mermaid">{chart}</div>;
};

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  return (
    <div className="markdown-content">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ node, inline, className, children, ...props }: any) {
            const match = /language-(\w+)/.exec(className || '');
            const isMermaid = match && match[1] === 'mermaid';

            if (!inline && isMermaid) {
              return <Mermaid chart={String(children).replace(/\n$/, '')} />;
            }

            return !inline && match ? (
              <pre className={className} style={{ padding: '1rem', backgroundColor: '#2d2d2d', color: '#ccc', borderRadius: '0.5rem', overflowX: 'auto', marginTop: '1rem', marginBottom: '1rem' }}>
                <code className={className} {...props}>
                  {children}
                </code>
              </pre>
            ) : (
              <code className={className} style={{ backgroundColor: 'rgba(0,0,0,0.1)', padding: '0.2rem 0.4rem', borderRadius: '0.25rem' }} {...props}>
                {children}
              </code>
            );
          },
          h1: ({children}) => <h1 style={{fontSize: '1.8rem', marginTop: '1.5rem', marginBottom: '1rem'}}>{children}</h1>,
          h2: ({children}) => <h2 style={{fontSize: '1.5rem', marginTop: '1.5rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem'}}>{children}</h2>,
          h3: ({children}) => <h3 style={{fontSize: '1.25rem', marginTop: '1.2rem', marginBottom: '0.8rem'}}>{children}</h3>,
          p: ({children}) => <p style={{lineHeight: '1.6', marginBottom: '1rem'}}>{children}</p>,
          ul: ({children}) => <ul style={{paddingLeft: '1.5rem', marginBottom: '1rem', listStyleType: 'disc'}}>{children}</ul>,
          ol: ({children}) => <ol style={{paddingLeft: '1.5rem', marginBottom: '1rem'}}>{children}</ol>,
          li: ({children}) => <li style={{marginBottom: '0.5rem'}}>{children}</li>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
