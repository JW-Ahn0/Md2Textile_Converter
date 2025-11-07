/**
 * Markdown을 Redmine Textile 형식으로 변환하는 유틸리티 함수
 */

/**
 * 볼드 텍스트 끝 * 뒤에 공백 없이 문자가 오는 경우 공백을 추가하는 함수
 * *가 짝수번째에 나오는 경우(볼드 텍스트의 끝) 다음 문자가 공백이 아니면 공백 추가
 */
function addSpaceAfterBoldText(line: string): string {
  let result = "";
  let asteriskCount = 0;
  let i = 0;

  while (i < line.length) {
    if (line[i] === "*") {
      asteriskCount++;
      result += "*";

      // 짝수번째 *인 경우 (볼드 텍스트의 끝)
      if (asteriskCount % 2 === 0) {
        // 다음 문자가 공백이 아니고 한글/영문/숫자인 경우 공백 추가
        if (i + 1 < line.length) {
          const nextChar = line[i + 1];
          if (nextChar !== " " && /[가-힣a-zA-Z0-9]/.test(nextChar)) {
            result += " ";
          }
        }
      }
      i++;
    } else {
      result += line[i];
      i++;
    }
  }

  return result;
}

export function markdownToTextile(markdown: string): string {
  let textile = markdown;

  // 코드 블록 처리 (```로 감싸진 부분)
  textile = textile.replace(
    /```(\w+)?\n([\s\S]*?)```/g,
    (match, lang, code) => {
      // <pre><code class="언어">...</code></pre> 형식으로 변환
      const trimmedCode = code.trim();
      const langClass = lang ? ` class="${lang}"` : "";
      return `<pre><code${langClass}>\n${trimmedCode}\n</code></pre>`;
    }
  );

  // 인라인 코드 처리 (`로 감싸진 부분)
  textile = textile.replace(/`([^`]+)`/g, "@$1@");

  // Divider 변환 (---, ***, ___ → ----)
  // 최소 3개 이상의 연속된 하이픈, 별표, 언더스코어를 수평선으로 변환
  // 위아래로 빈 줄 추가
  textile = textile.replace(/^---+\s*$/gm, "\n----\n");
  textile = textile.replace(/^\*\*\*+\s*$/gm, "\n----\n");
  textile = textile.replace(/^___+\s*$/gm, "\n----\n");

  // 헤더 변환 (#, ##, ###, ####, #####, ######)
  // 모든 헤더 뒤에 빈 줄 추가
  textile = textile.replace(/^######\s+(.+)$/gm, "h6. $1\n");
  textile = textile.replace(/^#####\s+(.+)$/gm, "h5. $1\n");
  textile = textile.replace(/^####\s+(.+)$/gm, "h4. $1\n");
  textile = textile.replace(/^###\s+(.+)$/gm, "h3. $1\n");
  textile = textile.replace(/^##\s+(.+)$/gm, "h2. $1\n");
  // h1은 아래에 빈 줄, ----, 빈 줄 추가
  textile = textile.replace(/^#\s+(.+)$/gm, "h1. $1\n\n----\n");

  // 이탤릭 변환 (*text* → _text_)
  // Bold 변환 전에 실행하여 단일 *를 이탤릭으로 변환
  // 단, **text**는 볼드이므로 제외 (앞뒤에 *가 하나씩만 있는 경우만)
  textile = textile.replace(/(?<!\*)\*([^*\n]+?)\*(?!\*)/g, "_$1_");
  // _text_ 형식도 이탤릭으로 유지 (이미 Textile 형식)
  // 단, __text__는 볼드이므로 제외
  textile = textile.replace(/(?<!_)_([^_\n]+?)_(?!_)/g, "_$1_");

  // Bold 변환 (**text** 또는 __text__ → *text*)
  // 리스트 변환보다 먼저 실행하여 볼드 텍스트가 리스트 마커로 잘못 인식되지 않도록 함
  textile = textile.replace(/\*\*([^*\n]+?)\*\*/g, "*$1*");
  textile = textile.replace(/__([^_\n]+?)__/g, "*$1*");

  // Bold 후처리: 각 줄을 검사하여 볼드 텍스트 끝 * 뒤에 공백 추가
  const boldProcessedLines = textile.split("\n");
  const processedBoldLines = boldProcessedLines.map((line) =>
    addSpaceAfterBoldText(line)
  );
  textile = processedBoldLines.join("\n");

  // 삭제선 변환 (~~text~~ → -text-)
  textile = textile.replace(/~~([^~\n]+?)~~/g, "-$1-");

  // 밑줄은 이미 +text+ 형식이면 그대로 유지 (마크다운에 밑줄 문법이 없으므로)

  // 인용구 변환 (> text → ??text??)
  textile = textile.replace(/^>\s+(.+)$/gm, "??$1??");

  // 링크 변환 ([text](url) → "text":url)
  textile = textile.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '"$1":$2');

  // 순서 없는 리스트 변환 (-, *, +)
  // 여러 줄의 리스트를 처리하기 위해 라인별로 처리
  // 리스트 마커는 -로 유지하여 볼드 텍스트(*text*)와 충돌 방지
  const lines = textile.split("\n");
  const processedLines: string[] = [];
  let inUnorderedList = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // 리스트는 줄의 시작에서 공백 + 마커(-, *, +) + 공백 + 내용 형태여야 함
    const unorderedMatch = line.match(/^(\s*)([-*+])\s+(.+)$/);

    if (unorderedMatch) {
      const indent = unorderedMatch[1];
      const content = unorderedMatch[3];
      const level = Math.floor(indent.length / 2) + 1;

      if (!inUnorderedList) {
        processedLines.push("");
        inUnorderedList = true;
      }

      // Textile 리스트: - (level 1), -- (level 2), --- (level 3) 등
      // 볼드 텍스트와 충돌을 피하기 위해 - 사용
      const prefix = "-".repeat(level);
      processedLines.push(`${prefix} ${content}`);
    } else {
      if (inUnorderedList && line.trim() === "") {
        // 빈 줄이 나오면 리스트 종료
        inUnorderedList = false;
        processedLines.push("");
      } else if (inUnorderedList && line.trim() !== "") {
        // 리스트 중간에 다른 내용이 나오면 리스트 종료
        inUnorderedList = false;
        processedLines.push("");
        processedLines.push(line);
      } else {
        processedLines.push(line);
      }
    }
  }

  textile = processedLines.join("\n");

  // 순서 있는 리스트 변환 (1., 2., 3. 등)
  const orderedLines = textile.split("\n");
  const processedOrderedLines: string[] = [];
  let inOrderedList = false;

  for (let i = 0; i < orderedLines.length; i++) {
    const line = orderedLines[i];
    const orderedMatch = line.match(/^(\s*)(\d+)\.\s+(.+)$/);

    if (orderedMatch) {
      const indent = orderedMatch[1];
      const content = orderedMatch[3];
      const level = Math.floor(indent.length / 2) + 1;

      if (!inOrderedList) {
        processedOrderedLines.push("");
        inOrderedList = true;
      }

      // Textile 순서 있는 리스트: # (level 1), ## (level 2), ### (level 3) 등
      const prefix = "#".repeat(level);
      processedOrderedLines.push(`${prefix} ${content}`);
    } else {
      if (inOrderedList && line.trim() === "") {
        inOrderedList = false;
        processedOrderedLines.push("");
      } else if (inOrderedList && line.trim() !== "") {
        inOrderedList = false;
        processedOrderedLines.push("");
        processedOrderedLines.push(line);
      } else {
        processedOrderedLines.push(line);
      }
    }
  }

  textile = processedOrderedLines.join("\n");

  // 테이블 변환 (마크다운 테이블 → Textile 테이블)
  const tableLines = textile.split("\n");
  const processedTableLines: string[] = [];
  let inTable = false;
  let isHeaderRow = false;

  for (let i = 0; i < tableLines.length; i++) {
    const line = tableLines[i];
    // 마크다운 테이블 패턴: | col1 | col2 | col3 |
    const tableMatch = line.match(/^\|(.+)\|$/);

    if (tableMatch) {
      const cells = tableMatch[1]
        .split("|")
        .map((cell) => cell.trim())
        .filter((cell) => cell !== "");

      if (cells.length > 0) {
        // 헤더 구분선 체크 (| --- | --- |)
        if (cells.every((cell) => /^:?-+:?$/.test(cell))) {
          isHeaderRow = false;
          continue; // 헤더 구분선은 건너뜀
        }

        if (!inTable) {
          processedTableLines.push("");
          inTable = true;
          isHeaderRow = true;
        }

        // Textile 테이블 형식으로 변환
        const textileCells = cells.map((cell) => {
          if (isHeaderRow) {
            return `_. ${cell}`;
          } else {
            // 셀 병합 체크 (|/2. row span 등)
            if (cell.startsWith("|/")) {
              return cell;
            } else if (cell.startsWith("|\\")) {
              return cell;
            } else {
              return `| ${cell}`;
            }
          }
        });

        processedTableLines.push(`|${textileCells.join(" |")} |`);
        isHeaderRow = false;
      } else {
        if (inTable) {
          inTable = false;
          processedTableLines.push("");
        }
        processedTableLines.push(line);
      }
    } else {
      if (inTable) {
        inTable = false;
        processedTableLines.push("");
      }
      processedTableLines.push(line);
    }
  }

  textile = processedTableLines.join("\n");

  // 불필요한 빈 줄 정리 (3개 이상 연속된 빈 줄을 2개로)
  textile = textile.replace(/\n{3,}/g, "\n\n");

  return textile.trim();
}
