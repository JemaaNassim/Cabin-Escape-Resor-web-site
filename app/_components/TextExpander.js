"use client";

import { useState } from "react";

function TextExpander({ children }) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!children) return null;

  const displayText = isExpanded
    ? children
    : children.split(" ").slice(0, 40).join(" ") + "...";

  return (
    <span>
      {displayText}{" "}
      <button
        type="button"
        className="whitespace-nowrap border-b border-accent-500/50 pb-0.5 text-xs font-semibold uppercase tracking-[0.1em] text-accent-400 transition-colors hover:text-accent-200"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {isExpanded ? "Voir moins" : "Voir plus"}
      </button>
    </span>
  );
}

export default TextExpander;
