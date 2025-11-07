"use client";

import { useState } from "react";
import { markdownToTextile } from "@/utils/markdownToTextile";

export default function Home() {
  const [markdown, setMarkdown] = useState("");
  const [textile, setTextile] = useState("");
  const [showCopied, setShowCopied] = useState(false);

  const handleConvert = () => {
    const converted = markdownToTextile(markdown);
    setTextile(converted);
  };

  const handleCopy = async () => {
    let copied = false;

    // navigator.clipboard가 사용 가능한지 확인
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(textile);
        copied = true;
      } catch (err) {
        console.error("클립보드 복사 실패:", err);
      }
    }

    // Fallback: 텍스트 영역 선택 방법
    if (!copied) {
      const textarea = document.getElementById(
        "textile-output"
      ) as HTMLTextAreaElement;
      if (textarea) {
        textarea.select();
        textarea.setSelectionRange(0, 99999); // 모바일 지원
        try {
          document.execCommand("copy");
          copied = true;
        } catch (err) {
          console.error("Fallback 복사 실패:", err);
        }
      }
    }

    // 복사 성공 시 토스트 메시지 표시
    if (copied) {
      setShowCopied(true);
      setTimeout(() => {
        setShowCopied(false);
      }, 2000); // 2초 후 자동으로 사라짐
    }
  };

  const handleClear = () => {
    setTextile("");
  };

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-black">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-2xl font-bold text-black dark:text-zinc-50">
            Markdown to Redmine Textile Converter
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Markdown 문서를 Redmine Textile 형식으로 변환합니다
          </p>
        </div>
      </header>

      <main className="container mx-auto flex-1 px-4 py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* 입력 영역 */}
          <div className="flex flex-col">
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="markdown-input"
                className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Markdown 입력
              </label>
            </div>
            <textarea
              id="markdown-input"
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              placeholder="Markdown 문서를 입력하세요..."
              className="min-h-[500px] w-full rounded-lg border border-zinc-300 bg-white p-4 font-mono text-sm text-zinc-900 placeholder-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500"
            />
          </div>

          {/* 출력 영역 */}
          <div className="flex flex-col">
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="textile-output"
                className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Textile 출력
              </label>
            </div>
            <textarea
              id="textile-output"
              value={textile}
              readOnly
              placeholder="변환된 Textile 형식이 여기에 표시됩니다..."
              className="min-h-[500px] w-full rounded-lg border border-zinc-300 bg-zinc-50 p-4 font-mono text-sm text-zinc-900 placeholder-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500"
            />
          </div>
        </div>

        {/* 변환 버튼 */}
        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={handleConvert}
            disabled={!markdown.trim()}
            className="rounded-lg bg-blue-600 px-8 py-3 font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-zinc-400 dark:bg-blue-500 dark:hover:bg-blue-600 dark:disabled:bg-zinc-700"
          >
            변환하기
          </button>
          {textile && (
            <>
              <button
                onClick={handleCopy}
                className="rounded-lg bg-green-600 px-8 py-3 font-medium text-white transition-colors hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600"
              >
                복사
              </button>
              <button
                onClick={handleClear}
                className="rounded-lg bg-red-600 px-8 py-3 font-medium text-white transition-colors hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600"
              >
                Textile 초기화
              </button>
            </>
          )}
        </div>
      </main>

      {/* 토스트 메시지 */}
      {showCopied && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-fade-in">
          <div className="bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
            <span className="font-medium">클립보드에 복사되었습니다!</span>
          </div>
        </div>
      )}
    </div>
  );
}
