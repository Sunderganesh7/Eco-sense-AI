import React from 'react';
import ReactMarkdown from 'react-markdown';
import { RiUserFill, RiLeafFill } from 'react-icons/ri';

interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ role, content, timestamp }) => {
  const isUser = role === 'user';
  return (
    <div className={`flex mb-5 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {/* AI icon — left side */}
      {!isUser && (
        <div className="flex-shrink-0 flex flex-col items-center mr-3">
          <div className="w-9 h-9 rounded-full bg-[#E8F6EE] border border-[#C6E7D4] flex items-center justify-center shadow-xs">
            <RiLeafFill size={18} className="text-[#087A45]" />
          </div>
          {timestamp && (
            <span className="text-xs text-[#52645A] mt-1">
              {new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
        </div>
      )}

      {/* Message bubble */}
      <div
        className={`
          rounded-2xl px-5 py-4 shadow-xs leading-relaxed text-sm
          ${isUser
            ? 'bg-[#087A45] text-white max-w-[70%]'
            : 'bg-[#F8FCF9] border border-[#D8E8DF] text-[#124734] w-full max-w-[85%]'
          }
        `}
        style={{ lineHeight: '1.7' }}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{content}</p>
        ) : (
          <ReactMarkdown
            className="prose prose-sm max-w-none prose-headings:text-[#124734] prose-headings:font-semibold prose-strong:text-[#124734] prose-li:my-0.5 prose-p:my-1"
            components={{
              h1: ({ node, ...props }) => <h1 className="text-xl font-bold text-[#124734] mt-3 mb-1" {...props} />,
              h2: ({ node, ...props }) => <h2 className="text-lg font-bold text-[#124734] mt-3 mb-1" {...props} />,
              h3: ({ node, ...props }) => <h3 className="text-base font-semibold text-[#087A45] mt-2 mb-1" {...props} />,
              p: ({ node, ...props }) => <p className="mb-2 text-[#52645A]" {...props} />,
              ul: ({ node, ...props }) => <ul className="list-disc ml-5 mb-2 space-y-0.5" {...props} />,
              ol: ({ node, ...props }) => <ol className="list-decimal ml-5 mb-2 space-y-0.5" {...props} />,
              li: ({ node, ...props }) => <li className="text-[#52645A]" {...props} />,
              strong: ({ node, ...props }) => <strong className="font-semibold text-[#124734]" {...props} />,
              code: ({ node, ...props }) => <code className="bg-[#E8F6EE] text-[#087A45] px-1.5 py-0.5 rounded text-xs" {...props} />,
            }}
          >
            {content}
          </ReactMarkdown>
        )}
      </div>

      {/* User icon — right side */}
      {isUser && (
        <div className="flex-shrink-0 flex flex-col items-center ml-3">
          <div className="w-9 h-9 rounded-full bg-[#087A45] flex items-center justify-center shadow-xs">
            <RiUserFill size={18} className="text-white" />
          </div>
          {timestamp && (
            <span className="text-xs text-[#52645A] mt-1">
              {new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
