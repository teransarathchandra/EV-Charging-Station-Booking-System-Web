"use client";

import type React from "react";
import { memo } from "react";

import { cn } from "@/lib/utils";
import {
  createHighlightKey,
  getHighlightClassName,
  splitTextWithHighlights,
  type HighlightOptions,
  type HighlightMatch,
} from "@/lib/utils/highlight";

export interface HighlightedTextProps {
  text: string;
  searchTerm: string | string[];
  options?: HighlightOptions;
  className?: string;
  as?: React.ElementType;
  enableAnimation?: boolean;
}

export const HighlightedText = memo<HighlightedTextProps>(
  function HighlightedText({
    text,
    searchTerm,
    options = {},
    className,
    as: Component = "span",
    enableAnimation = true,
  }) {
    if (!text || !searchTerm) {
      return <Component className={className}>{text}</Component>;
    }

    const highlightResult = splitTextWithHighlights(text, searchTerm, options);

    if (highlightResult.totalMatches === 0) {
      return <Component className={className}>{text}</Component>;
    }

    return (
      <Component className={className}>
        {highlightResult.matches.map((match: HighlightMatch) => {
          if (!match.isMatch) {
            return (
              <span
                key={createHighlightKey(
                  match.text,
                  match.index,
                  highlightResult.searchTerm
                )}
              >
                {match.text}
              </span>
            );
          }

          const highlightClass = getHighlightClassName(
            match.type,
            enableAnimation,
            options.className
          );

          return (
            <mark
              className={cn(highlightClass)}
              key={createHighlightKey(
                match.text,
                match.index,
                highlightResult.searchTerm
              )}
              style={{
                animationDelay: enableAnimation
                  ? `${match.index * 50}ms`
                  : undefined,
              }}
            >
              {match.text}
            </mark>
          );
        })}
      </Component>
    );
  }
);

export interface TableCellHighlightProps {
  value: unknown;
  searchTerm: string | string[];
  options?: HighlightOptions;
  fallback?: string;
  className?: string;
}

export const TableCellHighlight = memo<TableCellHighlightProps>(
  function TableCellHighlight({
    value,
    searchTerm,
    options = {},
    fallback = "",
    className,
  }) {
    const textValue = value != null ? String(value) : fallback;

    return (
      <HighlightedText
        enableAnimation={true}
        options={options}
        searchTerm={searchTerm}
        text={textValue}
        {...(className && { className })}
      />
    );
  }
);

export interface MultiFieldHighlightProps {
  fields: Record<string, unknown>;
  searchTerm: string | string[];
  separator?: string;
  options?: HighlightOptions;
  className?: string;
}

export const MultiFieldHighlight = memo<MultiFieldHighlightProps>(
  function MultiFieldHighlight({
    fields,
    searchTerm,
    separator = " • ",
    options = {},
    className,
  }) {
    const fieldEntries = Object.entries(fields).filter(
      ([, value]) => value != null
    );

    if (fieldEntries.length === 0) {
      return <span className={className}>—</span>;
    }

    return (
      <span className={className}>
        {fieldEntries.map(([key, value], index) => (
          <span key={key}>
            {index > 0 && (
              <span className="text-muted-foreground">{separator}</span>
            )}
            <HighlightedText
              enableAnimation={true}
              options={options}
              searchTerm={searchTerm}
              text={String(value)}
            />
          </span>
        ))}
      </span>
    );
  }
);

export interface ConditionalHighlightProps {
  text: string;
  searchTerm: string | string[];
  condition: boolean;
  options?: HighlightOptions;
  className?: string;
  fallbackClassName?: string;
}

export const ConditionalHighlight = memo<ConditionalHighlightProps>(
  function ConditionalHighlight({
    text,
    searchTerm,
    condition,
    options = {},
    className,
    fallbackClassName,
  }) {
    if (!condition) {
      return <span className={fallbackClassName}>{text}</span>;
    }

    return (
      <HighlightedText
        enableAnimation={true}
        options={options}
        searchTerm={searchTerm}
        text={text}
        {...(className && { className })}
      />
    );
  }
);
