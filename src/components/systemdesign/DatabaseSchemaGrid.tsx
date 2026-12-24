"use client";

import React from "react";
import FormattedText, { formatInlineText } from "@/components/FormattedText";

interface ParsedSchemaSection {
  introLines: string[];
  tables: {
    label: string;
    name: string;
    subtitle: string;
    columns: string[];
  }[];
  indexTitle?: string;
  indexes: string[];
  evolutionTitle?: string;
  evolutions: string[];
}

function parseStructuredSchema(content: string): ParsedSchemaSection | null {
  if (!content.includes("**Table A:")) {
    return null;
  }

  const lines = content
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const result: ParsedSchemaSection = {
    introLines: [],
    tables: [],
    indexes: [],
    evolutions: [],
  };

  type Mode = "intro" | "table" | "indexes" | "evolution";
  let mode: Mode = "intro";

  for (const line of lines) {
    const tableMatch = line.match(/^\*\*(Table\s+[A-Z0-9]+):\s*`([^`]+)`\*\*\s*(?:\((.+)\))?/);
    if (tableMatch) {
      result.tables.push({
        label: tableMatch[1],
        name: tableMatch[2],
        subtitle: tableMatch[3] || "",
        columns: [],
      });
      mode = "table";
      continue;
    }

    if (/^\*\*Indexes/i.test(line)) {
      result.indexTitle = line.replace(/\*\*/g, "").replace(/:$/, "");
      mode = "indexes";
      continue;
    }

    if (/^\*\*Traffic Evolution/i.test(line)) {
      result.evolutionTitle = line.replace(/\*\*/g, "").replace(/:$/, "");
      mode = "evolution";
      continue;
    }

    if (mode === "table" && result.tables.length > 0 && line.startsWith("•")) {
      result.tables[result.tables.length - 1].columns.push(line.slice(1).trim());
    } else if (mode === "indexes" && line.startsWith("•")) {
      result.indexes.push(line.slice(1).trim());
    } else if (mode === "evolution" && line.startsWith("•")) {
      result.evolutions.push(line.slice(1).trim());
    } else if (mode === "intro") {
      result.introLines.push(line);
    }
  }

  return result.tables.length > 0 ? result : null;
}

export default function DatabaseSchemaGrid({ content }: { content: string }) {
  const parsed = parseStructuredSchema(content);
  if (!parsed) {
    return <FormattedText content={content} />;
  }

  return (
    <div className="sd-schema-wrap">
      {/* Intro / Schema Boundary */}
      {parsed.introLines.length > 0 && (
        <div className="sd-schema-intro">
          <FormattedText content={parsed.introLines.join("\n")} />
        </div>
      )}

      {/* Horizontal Box Grid: Table A | Table B | Table C */}
      <div className="sd-schema-grid">
        {parsed.tables.map((tbl) => (
          <div key={tbl.label} className="sd-table-box">
            <div className="sd-table-box-hdr">
              <div className="sd-table-box-top">
                <span className="sd-table-box-pill">{tbl.label}</span>
                <code className="sd-table-box-name">{tbl.name}</code>
              </div>
              {tbl.subtitle && (
                <div className="sd-table-box-sub">{tbl.subtitle}</div>
              )}
            </div>
            <ul className="sd-table-box-cols">
              {tbl.columns.map((col, idx) => (
                <li key={idx}>{formatInlineText(col)}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Horizontal Bottom Row: Indexes | 1K -> 100K -> 1M+ Evolution */}
      {(parsed.indexes.length > 0 || parsed.evolutions.length > 0) && (
        <div className="sd-schema-meta-grid">
          {parsed.indexes.length > 0 && (
            <div className="sd-schema-meta-box">
              <div className="sd-schema-meta-title">
                ⚡ {parsed.indexTitle || "Indexes"}
              </div>
              <ol className="sd-schema-meta-list sd-schema-meta-ordered">
                {parsed.indexes.map((item, idx) => (
                  <li key={idx}>{formatInlineText(item)}</li>
                ))}
              </ol>
            </div>
          )}

          {parsed.evolutions.length > 0 && (
            <div className="sd-schema-meta-box sd-schema-meta-evo">
              <div className="sd-schema-meta-title">
                📈 {parsed.evolutionTitle || "Traffic Evolution — Partitioning & Sharding"}
              </div>
              <ol className="sd-schema-meta-list sd-schema-evo-ordered">
                {parsed.evolutions.map((item, idx) => (
                  <li key={idx}>{formatInlineText(item)}</li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
