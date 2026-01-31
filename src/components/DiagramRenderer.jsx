import React, { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";

// 🔒 One-time Mermaid init
mermaid.initialize({
  startOnLoad: false,
  theme: "dark",
  securityLevel: "loose",
  suppressErrorRendering: true,
  flowchart: {
    useMaxWidth: false, // 🚨 IMPORTANT
    htmlLabels: true,
    curve: "basis",
  },
  themeVariables: {
    primaryColor: "#0f172a",
    primaryTextColor: "#e5e7eb",
    primaryBorderColor: "#6366f1",
    lineColor: "#64748b",
    fontSize: "14px",
    fontFamily: '"JetBrains Mono", monospace',
  },
});

const isLikelyMermaid = (code) => {
  return (
    code.includes("graph") ||
    code.includes("flowchart") ||
    code.includes("sequenceDiagram") ||
    code.includes("classDiagram")
  );
};

const DiagramRenderer = ({ code }) => {
  const containerRef = useRef(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!code) return;

    if (!isLikelyMermaid(code)) {
      setError("The response is not valid Mermaid syntax.");
      return;
    }

    const renderDiagram = async () => {
      setLoading(true);
      setError(null);

      try {
        // 🔥 HARD RESET
        containerRef.current.innerHTML = "";

        const id = `mermaid-${Date.now()}`;
        const { svg } = await mermaid.render(id, code);

        // 🔧 Force responsive SVG
        const fixedSvg = svg
          .replace(/width="[^"]*"/, 'width="100%"')
          .replace(/height="[^"]*"/, 'height="100%"');

        containerRef.current.innerHTML = fixedSvg;
      } catch (err) {
        console.error("Mermaid render failed:", err);
        setError("Failed to render diagram. Check Mermaid syntax.");
      } finally {
        setLoading(false);
      }
    };

    renderDiagram();
  }, [code]);

  if (!code) {
    return (
      <div className="empty-state">
        <p>Describe your system to generate a diagram.</p>
      </div>
    );
  }

  return (
    <div className="diagram-wrapper">
      {loading && (
        <div className="loading-state">
          <div className="spinner" />
          <span>Rendering diagram…</span>
        </div>
      )}

      {error && (
        <div className="empty-state">
          <p>{error}</p>
        </div>
      )}

      <div
        ref={containerRef}
        className="diagram-container"
        style={{ display: loading || error ? "none" : "block" }}
      />
    </div>
  );
};

export default DiagramRenderer;
