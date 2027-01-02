import React from "react";

interface FormattedTextProps {
  content?: string;
  className?: string;
}

/**
 * Strips inline markdown tokens (**bold**, `code`) for plain attributes & truncated nav labels.
 */
export function stripMarkdownInline(text: string): string {
  if (!text) return "";
  return text
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*\s][^*]*?)\*/g, "$1");
}

/**
 * Parses inline formatting like **bold**, *italic*, `code`, and inline $math$ into React elements.
 */
export function formatInlineText(text: string, depth = 0): React.ReactNode[] {
  if (!text) return [];
  if (depth > 3) return [<React.Fragment key={0}>{text}</React.Fragment>];

  // Match `code` first, then **bold**, then *italic*, then inline $math$ (avoiding plain currency like $50 or $100)
  const regex = /(`[^`]+`|\*\*(?:[^*`]|`[^`]+`|\*(?!\*))+?\*\*|\*(?:[^*`]|`[^`]+`)+?\*|\$(?!\s)(?:[^$\n]*?[A-Za-z\\^_{}=+\-×÷≤≥≠≈∑∏√][^$\n]*?)(?<!\s)\$)/g;
  const parts = text.split(regex);

  return parts.map((part, index) => {
    if (!part) return null;

    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code key={index} className="inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={index} className="formatted-strong">
          {formatInlineText(part.slice(2, -2), depth + 1)}
        </strong>
      );
    }

    if (part.startsWith("*") && part.endsWith("*") && part.length >= 2) {
      return (
        <em key={index} className="formatted-em">
          {formatInlineText(part.slice(1, -1), depth + 1)}
        </em>
      );
    }

    if (part.startsWith("$") && part.endsWith("$") && part.length >= 3) {
      return (
        <span key={index} className="inline-math">
          {renderFormulaSegment(part.slice(1, -1))}
        </span>
      );
    }

    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

type NumberedItem = {
  num: string;
  text: string;
  subBullets?: string[];
};

type BlockType =
  | { type: "paragraph"; text: string }
  | { type: "header"; text: string; level: 2 | 3 }
  | { type: "formula"; lines: string[] }
  | { type: "numbered-list"; items: NumberedItem[] }
  | { type: "bullet-list"; items: string[] }
  | { type: "code-snippet"; code: string }
  | { type: "table"; headers: string[]; rows: string[][] };

/**
 * Renders an inline math expression supporting \frac{num}{den}, \sqrt{x}, ^{sup}, _{sub}, and math symbols cleanly.
 */
export function renderFormulaSegment(expr: string): React.ReactNode[] {
  let cleaned = expr
    .replace(/\\left|\\right/g, "")
    .replace(/\\qquad/g, "\u00A0\u00A0\u00A0\u00A0")
    .replace(/\\quad/g, "\u00A0\u00A0")
    .replace(/\\[,;:!]/g, "\u2009")
    .replace(/\\%/g, "%")
    .replace(/\\&/g, "&")
    .replace(/\\\|/g, "‖")
    .replace(/\\parallel/g, "‖")
    .replace(/\\times/g, "×")
    .replace(/\\cdot/g, "·")
    .replace(/\\approx/g, "≈")
    .replace(/\\propto/g, "∝")
    .replace(/\\implies|\\Rightarrow/g, "⇒")
    .replace(/\\iff/g, "⇔")
    .replace(/\\le\b|\\leq\b/g, "≤")
    .replace(/\\ge\b|\\geq\b/g, "≥")
    .replace(/\\neq\b/g, "≠")
    .replace(/\\equiv\b/g, "≡")
    .replace(/\\in\b/g, "∈")
    .replace(/\\notin\b/g, "∉")
    .replace(/\\subseteq\b/g, "⊆")
    .replace(/\\subset\b/g, "⊂")
    .replace(/\\cup\b/g, "∪")
    .replace(/\\cap\b/g, "∩")
    .replace(/\\forall\b/g, "∀")
    .replace(/\\exists\b/g, "∃")
    .replace(/\\infty\b/g, "∞")
    .replace(/\\lfloor\b/g, "⌊")
    .replace(/\\rfloor\b/g, "⌋")
    .replace(/\\lceil\b/g, "⌈")
    .replace(/\\rceil\b/g, "⌉")
    .replace(/\\mid\b/g, "|")
    .replace(/\\dots|\\ldots/g, "…")
    .replace(/\\to\b|->/g, "→")
    .replace(/\\sum/g, "∑")
    .replace(/\\prod/g, "∏")
    .replace(/\\nabla/g, "∇")
    .replace(/\\partial/g, "∂")
    .replace(/\\Delta/g, "Δ")
    .replace(/\\Sigma/g, "Σ")
    .replace(/\\Omega/g, "Ω")
    .replace(/\\Theta/g, "Θ")
    .replace(/\\alpha/g, "α")
    .replace(/\\beta/g, "β")
    .replace(/\\gamma/g, "γ")
    .replace(/\\eta/g, "η")
    .replace(/\\mu/g, "μ")
    .replace(/\\pi/g, "π")
    .replace(/\\sigma/g, "σ")
    .replace(/\\theta/g, "θ")
    .replace(/\\lambda/g, "λ")
    .replace(/\\bmod\b/g, " mod ")
    .replace(/\\pmod\b/g, " mod ")
    .replace(/\\deg\b/g, "deg")
    .replace(/\\gcd\b/g, "gcd")
    .replace(/\\lcm\b/g, "lcm")
    .replace(/\\lim\b/g, "lim")
    .replace(/\\lg\b/g, "lg")
    .replace(/\\cos\b/g, "cos")
    .replace(/\\sin\b/g, "sin")
    .replace(/\\log\b/g, "log")
    .replace(/\\ln\b/g, "ln")
    .replace(/\\exp\b/g, "exp")
    .replace(/\\max\b/g, "max")
    .replace(/\\min\b/g, "min")
    .replace(/\^\{\\top\}|\^\\top|\\top/g, "ᵀ");

  // Format binomials \binom{n}{k} -> C(n, k) cleanly
  cleaned = cleaned.replace(/\\binom\{([^{}]+)\}\{([^{}]+)\}/g, "C($1, $2)");

  // Unwrap nested style/text/accent commands cleanly (e.g. \hat{\boldsymbol{\beta}})
  for (let pass = 0; pass < 3; pass++) {
    cleaned = cleaned
      .replace(/\\(?:mathbf|boldsymbol|mathcal|mathrm|text)\{([^{}]*)\}/g, "$1")
      .replace(/\\hat\{([^{}]+)\}/g, "$1\u0302")
      .replace(/\\sqrt\{([^{}]+)\}/g, "√($1)");
  }

  // Handle nested \sqrt{...} (e.g. containing \frac{}{})
  while (cleaned.includes("\\sqrt{")) {
    const idx = cleaned.indexOf("\\sqrt{");
    let depth = 0;
    let end = -1;
    for (let j = idx + 5; j < cleaned.length; j++) {
      if (cleaned[j] === "{") depth++;
      else if (cleaned[j] === "}") {
        depth--;
        if (depth === 0) {
          end = j;
          break;
        }
      }
    }
    if (end === -1) break;
    cleaned = `${cleaned.slice(0, idx)}√(${cleaned.slice(idx + 6, end)})${cleaned.slice(end + 1)}`;
  }

  const nodes: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  const parseSubSup = (chunk: string): React.ReactNode[] => {
    const tokenRegex = /(\^\{[^}]+\}|\^[A-Za-z0-9+\-*]+|_\{[^}]+\}|_[A-Za-z0-9,]+)/g;
    return chunk.split(tokenRegex).map((part, idx) => {
      if (!part) return null;
      if (part.startsWith("^")) {
        const val = part.startsWith("^{") ? part.slice(2, -1) : part.slice(1);
        return <sup key={`sup-${idx}`}>{val}</sup>;
      }
      if (part.startsWith("_")) {
        const val = part.startsWith("_{") ? part.slice(2, -1) : part.slice(1);
        return <sub key={`sub-${idx}`}>{val}</sub>;
      }
      return <React.Fragment key={`t-${idx}`}>{part}</React.Fragment>;
    });
  };

  while (i < cleaned.length) {
    const fracIdx = cleaned.indexOf("\\frac{", i);
    if (fracIdx === -1) {
      nodes.push(<React.Fragment key={key++}>{parseSubSup(cleaned.slice(i))}</React.Fragment>);
      break;
    }
    if (fracIdx > i) {
      nodes.push(<React.Fragment key={key++}>{parseSubSup(cleaned.slice(i, fracIdx))}</React.Fragment>);
    }

    // Parse balanced {num}{den}
    const readGroup = (start: number): [string, number] => {
      if (cleaned[start] !== "{") return ["", start];
      let depth = 0;
      for (let j = start; j < cleaned.length; j++) {
        if (cleaned[j] === "{") depth++;
        else if (cleaned[j] === "}") {
          depth--;
          if (depth === 0) return [cleaned.slice(start + 1, j), j + 1];
        }
      }
      return [cleaned.slice(start + 1), cleaned.length];
    };

    const [num, afterNum] = readGroup(fracIdx + 5);
    const [den, afterDen] = readGroup(afterNum);
    nodes.push(
      <span key={key++} className="formula-fraction">
        <span className="formula-frac-num">{renderFormulaSegment(num)}</span>
        <span className="formula-frac-den">{renderFormulaSegment(den)}</span>
      </span>
    );
    i = afterDen;
  }

  return nodes;
}

/**
 * Intelligent text parser that detects tables, numbered lists, bullet lists, code blocks, and paragraphs
 */
export function parseContentBlocks(raw: string): BlockType[] {
  if (!raw) return [];

  const normalized = raw.replace(/\r\n/g, "\n");
  
  // Pre-split lines that contain multiple items into separate clean lines
  const rawLines: string[] = [];
  let preInCodeFence = false;
  for (const l of normalized.split("\n")) {
    if (l.trim().startsWith("```")) {
      preInCodeFence = !preInCodeFence;
      rawLines.push(l);
      continue;
    }
    if (preInCodeFence) {
      rawLines.push(l);
      continue;
    }

    // Preserve structured markdown lines (numbered items, bullets, sub-bullets, tables, headings)
    // so inline bold labels like "4. **Title**: ... **Exam trap**: ..." are never split into orphan bullets.
    const isStructuredLine = /^\s*(?:\d+[\.\)]\s+|[\-\*•◦]\s+|\||#{1,6}\s+)/.test(l);
    if (isStructuredLine) {
      // Only split lines that explicitly pack multiple numbered items inline ("1. ... 2. ...")
      if (/(?:^|\s)1[\.\)]\s+.*(?:\s)2[\.\)]\s+/.test(l)) {
        const parts = l.split(/(?<=[.;:\s])\s+(?=\d+[\.\)]\s+)/);
        for (const p of parts) {
          if (p.trim()) rawLines.push(p.trim());
        }
        continue;
      }
      rawLines.push(l);
      continue;
    }

    // 1. Pros: ... Cons: ...
    if (/(?:^|\s)Pros?:\s+.*Cons?:\s+/i.test(l)) {
      const parts = l.split(/(?<=[.;\s])\s+(?=Cons?:\s+)/i);
      for (const p of parts) {
        if (p.trim()) {
          rawLines.push(p.trim().replace(/^(Pros?|Cons?):\s*/i, "• **$1**: "));
        }
      }
      continue;
    }

    // 2. When to use: ... When not to use: ...
    if (/(?:^|\s)When to use:\s+.*When not to use:\s+/i.test(l)) {
      const parts = l.split(/(?<=[.;\s])\s+(?=When not to use:\s+)/i);
      for (const p of parts) {
        if (p.trim()) {
          rawLines.push(p.trim().replace(/^(When to use|When not to use):\s*/i, "• **$1**: "));
        }
      }
      continue;
    }

    // 3. Inline paren numbered items: (1) ... (2) ...
    if (/\(1\)\s+.*\(2\)/.test(l)) {
      const parts = l.split(/(?<=[.;:\s])\s*(?=\(\d+\)\s+)/);
      for (const p of parts) {
        const trimmed = p.trim();
        if (trimmed) {
          if (/^\(\d+\)\s+/.test(trimmed)) {
            rawLines.push(trimmed.replace(/^\((\d+)\)\s+/, "$1. "));
          } else {
            rawLines.push(trimmed);
          }
        }
      }
      continue;
    }

    // 4. Inline dot numbered items: 1. ... 2. ...
    if (/(?:^|\s)1[\.\)]\s+.*(?:\s)2[\.\)]\s+/.test(l)) {
      const parts = l.split(/(?<=[.;:\s])\s+(?=\d+[\.\)]\s+)/);
      for (const p of parts) {
        if (p.trim()) rawLines.push(p.trim());
      }
      continue;
    }

    // 5. Multiple bold labels on a plain line like "**Eager**: ... . **Lazy**: ..."
    const matches = l.match(/\*\*[^*]+\*\*:/g);
    if (matches && matches.length >= 2) {
      const parts = l.split(/(?<=[.;])\s+(?=\*\*[^*]+\*\*:)/);
      if (parts.length >= 2) {
        for (const p of parts) {
          if (p.trim()) {
            rawLines.push(p.trim().startsWith("•") || p.trim().startsWith("-") ? p.trim() : "• " + p.trim());
          }
        }
        continue;
      }
    }

    rawLines.push(l);
  }

  const blocks: BlockType[] = [];

  let currentNumberedItems: NumberedItem[] = [];
  let currentBulletItems: string[] = [];
  let currentParagraphLines: string[] = [];
  let inCodeBlock = false;
  let codeBlockLines: string[] = [];
  let inFormulaBlock = false;
  let formulaLines: string[] = [];
  let tableLines: string[] = [];

  const flushParagraph = () => {
    if (currentParagraphLines.length > 0) {
      const text = currentParagraphLines.join(" ").trim();
      if (text) {
        blocks.push({ type: "paragraph", text });
      }
      currentParagraphLines = [];
    }
  };

  const flushNumbered = () => {
    if (currentNumberedItems.length > 0) {
      blocks.push({ type: "numbered-list", items: [...currentNumberedItems] });
      currentNumberedItems = [];
    }
  };

  const flushBullet = () => {
    if (currentBulletItems.length > 0) {
      blocks.push({ type: "bullet-list", items: [...currentBulletItems] });
      currentBulletItems = [];
    }
  };

  const flushTable = () => {
    if (tableLines.length >= 2) {
      const parseRow = (line: string) =>
        line
          .split("|")
          .map((c) => c.trim())
          .filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);

      const headerLine = tableLines[0];
      const headers = parseRow(headerLine);
      const rows: string[][] = [];

      for (let i = 2; i < tableLines.length; i++) {
        const rowData = parseRow(tableLines[i]);
        if (rowData.length > 0) {
          rows.push(rowData);
        }
      }

      if (headers.length > 0 && rows.length > 0) {
        blocks.push({ type: "table", headers, rows });
      }
      tableLines = [];
    } else {
      tableLines.forEach((l) => currentParagraphLines.push(l));
      tableLines = [];
    }
  };

  const flushAll = () => {
    flushParagraph();
    flushNumbered();
    flushBullet();
    flushTable();
  };

  const numberedRegex = /^(\d+)[\.\)]\s+(.*)/;
  const subBulletRegex = /^\s{2,}[\-\*•◦]\s+(.*)/;
  const bulletRegex = /^[\-\*•◦]\s+(.*)/;
  const headerRegex = /^(?:#{1,6}\s+.*|\*\*[^*]+(?:\*\*:|:\*\*)\s*)$/;

  for (let i = 0; i < rawLines.length; i++) {
    const rawLine = rawLines[i];
    const line = rawLine.trim();

    // Check code blocks
    if (line.startsWith("```")) {
      flushAll();
      if (inCodeBlock) {
        blocks.push({ type: "code-snippet", code: codeBlockLines.join("\n") });
        codeBlockLines = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockLines.push(rawLine);
      continue;
    }

    // Single-line $$ ... $$ formula block
    if (!inFormulaBlock && line.startsWith("$$") && line.endsWith("$$") && line.length > 4) {
      flushAll();
      const inner = line.slice(2, -2).trim();
      if (inner) {
        blocks.push({ type: "formula", lines: inner.split("\\\\").map((s) => s.trim()).filter(Boolean) });
      }
      continue;
    }

    // Multi-line $$ ... $$ formula block
    if (line === "$$") {
      flushAll();
      if (inFormulaBlock) {
        if (formulaLines.length > 0) {
          blocks.push({ type: "formula", lines: [...formulaLines] });
          formulaLines = [];
        }
        inFormulaBlock = false;
      } else {
        inFormulaBlock = true;
      }
      continue;
    }

    if (inFormulaBlock) {
      if (line) formulaLines.push(line);
      continue;
    }

    // Check table lines (starting and ending with |)
    if (line.startsWith("|") && line.endsWith("|")) {
      flushParagraph();
      flushNumbered();
      flushBullet();
      tableLines.push(line);
      continue;
    } else if (tableLines.length > 0) {
      flushTable();
    }

    if (!line) {
      flushAll();
      continue;
    }

    // Keep indented sub-bullets nested inside their parent numbered step
    const subBulletMatch = rawLine.match(subBulletRegex);
    if (subBulletMatch && currentNumberedItems.length > 0) {
      const lastIdx = currentNumberedItems.length - 1;
      const existing = currentNumberedItems[lastIdx].subBullets ?? [];
      currentNumberedItems[lastIdx].subBullets = [...existing, subBulletMatch[1]];
      continue;
    }

    const numMatch = line.match(numberedRegex);
    const bulletMatch = line.match(bulletRegex);
    const isStandaloneHeader = headerRegex.test(line);

    if (numMatch) {
      flushParagraph();
      flushBullet();
      currentNumberedItems.push({
        num: numMatch[1],
        text: numMatch[2],
      });
    } else if (bulletMatch) {
      flushParagraph();
      flushNumbered();
      currentBulletItems.push(bulletMatch[1]);
    } else if (isStandaloneHeader) {
      flushAll();
      const hashMatch = line.match(/^(#{1,6})\s+(.*)$/);
      if (hashMatch) {
        blocks.push({
          type: "header",
          text: hashMatch[2].trim(),
          level: hashMatch[1].length >= 3 ? 3 : 2,
        });
      } else {
        blocks.push({ type: "header", text: line, level: 2 });
      }
    } else {
      // Continuation line or regular paragraph
      if (currentNumberedItems.length > 0 && !line.startsWith("**") && !line.startsWith("#")) {
        const lastIdx = currentNumberedItems.length - 1;
        if (currentNumberedItems[lastIdx].subBullets?.length) {
          const sbIdx = currentNumberedItems[lastIdx].subBullets!.length - 1;
          currentNumberedItems[lastIdx].subBullets![sbIdx] += " " + line;
        } else {
          currentNumberedItems[lastIdx].text += " " + line;
        }
      } else if (currentBulletItems.length > 0 && !line.startsWith("**") && !line.startsWith("#")) {
        const lastIdx = currentBulletItems.length - 1;
        currentBulletItems[lastIdx] += " " + line;
      } else {
        flushNumbered();
        flushBullet();
        currentParagraphLines.push(line);
      }
    }
  }

  flushAll();
  if (inCodeBlock && codeBlockLines.length > 0) {
    blocks.push({ type: "code-snippet", code: codeBlockLines.join("\n") });
  }

  return blocks;
}

function renderFormattedBlock(block: BlockType, key: string | number) {
  if (block.type === "header") {
    return (
      <div
        key={key}
        className={`formatted-section-header ${
          block.level === 3 ? "formatted-section-header-sub" : ""
        }`}
      >
        {formatInlineText(block.text)}
      </div>
    );
  }

  if (block.type === "paragraph") {
    return (
      <p key={key} className="formatted-paragraph">
        {formatInlineText(block.text)}
      </p>
    );
  }

  if (block.type === "code-snippet") {
    return (
      <pre key={key} className="formatted-pre">
        <code>{block.code}</code>
      </pre>
    );
  }

  if (block.type === "formula") {
    return (
      <div key={key} className="editorial-formula-box">
        {block.lines.map((fLine, fIdx) => (
          <div key={fIdx} className="editorial-formula-line">
            {renderFormulaSegment(fLine)}
          </div>
        ))}
      </div>
    );
  }

  if (block.type === "table") {
    return (
      <div key={key} className="styled-table-scroll-wrapper" style={{ margin: "14px 0" }}>
        <table className="styled-comparison-table">
          <thead>
            <tr>
              {block.headers.map((h, hIdx) => (
                <th key={hIdx}>{formatInlineText(h)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, rIdx) => (
              <tr key={rIdx}>
                {row.map((cell, cIdx) => (
                  <td key={cIdx}>{formatInlineText(cell)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (block.type === "numbered-list") {
    return (
      <ol key={key} className="formatted-numbered-list">
        {block.items.map((item, itemIdx) => (
          <li key={itemIdx} className="formatted-numbered-item">
            <span className="formatted-number-badge">{item.num}</span>
            <div className="formatted-item-content">
              <div>{formatInlineText(item.text)}</div>
              {item.subBullets && item.subBullets.length > 0 && (
                <ul className="formatted-sub-bullet-list">
                  {item.subBullets.map((sub, sbIdx) => (
                    <li key={sbIdx} className="formatted-sub-bullet-item">
                      <span className="formatted-sub-bullet-dot" />
                      <span>{formatInlineText(sub)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ol>
    );
  }

  if (block.type === "bullet-list") {
    return (
      <ul key={key} className="formatted-bullet-list">
        {block.items.map((item, itemIdx) => (
          <li key={itemIdx} className="formatted-bullet-item">
            <span className="formatted-bullet-dot" />
            <div className="formatted-item-content">{formatInlineText(item)}</div>
          </li>
        ))}
      </ul>
    );
  }

  return null;
}

type SectionNode =
  | { kind: "block"; block: BlockType }
  | {
      kind: "group";
      header: Extract<BlockType, { type: "header" }>;
      children: BlockType[];
    };

function groupBlocksByHeading(blocks: BlockType[]): SectionNode[] {
  const nodes: SectionNode[] = [];
  let activeGroup: Extract<SectionNode, { kind: "group" }> | null = null;

  for (const block of blocks) {
    if (block.type === "header") {
      if (activeGroup) nodes.push(activeGroup);
      activeGroup = { kind: "group", header: block, children: [] };
    } else if (activeGroup) {
      activeGroup.children.push(block);
    } else {
      nodes.push({ kind: "block", block });
    }
  }
  if (activeGroup) nodes.push(activeGroup);
  return nodes;
}

export default function FormattedText({ content, className = "" }: FormattedTextProps) {
  if (!content) return null;

  const blocks = parseContentBlocks(content);
  const nodes = groupBlocksByHeading(blocks);

  return (
    <div className={`formatted-text-container ${className}`}>
      {nodes.map((node, idx) => {
        if (node.kind === "block") {
          return renderFormattedBlock(node.block, idx);
        }

        if (node.children.length === 0) {
          return renderFormattedBlock(node.header, idx);
        }

        return (
          <div
            key={idx}
            className={`formatted-nested-group ${
              node.header.level === 3 ? "formatted-nested-group-sub" : ""
            }`}
          >
            {renderFormattedBlock(node.header, `${idx}-hdr`)}
            <div className="formatted-nested-body">
              {node.children.map((child, cIdx) =>
                renderFormattedBlock(child, `${idx}-${cIdx}`)
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
