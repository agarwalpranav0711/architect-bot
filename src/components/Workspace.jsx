const isMermaidCode = (code) =>
  typeof code === 'string' &&
  (
    code.includes('graph ') ||
    code.includes('flowchart') ||
    code.includes('sequenceDiagram') ||
    code.includes('classDiagram')
  );

import React, { useState } from 'react';
import { Zap, Download, Maximize2 } from 'lucide-react';
import './Workspace.css';
import './Diagram.css';
import DiagramRenderer from './DiagramRenderer';

export default function Workspace() {
    const [input, setInput] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [mermaidCode, setMermaidCode] = useState(null);
    const [error, setError] = useState('');

    const handleGenerate = async () => {
        
        if (!input.trim() || input.length < 10) {
            setError('System description is too short.');
            return;
        }

        setIsGenerating(true);
        setError('');
         setMermaidCode(null);

        try {
            const response = await fetch('http://localhost:5000/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ systemDefinition: input }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to generate diagram.');
            }

            if (!isMermaidCode(data.mermaidCode)) {
    throw new Error('Invalid Mermaid output from API');
}

setMermaidCode(data.mermaidCode);

        } catch (err) {
            setError('The request could not be processed.');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleDownload = () => {
        const svgElement = document.querySelector('.diagram-container svg');
        if (!svgElement) return;

        const svgData = new XMLSerializer().serializeToString(svgElement);
        const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = 'architecture.svg';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleFullscreen = () => {
        const elem = document.querySelector('.preview-panel');

        if (elem) {
            if (elem.requestFullscreen) {
                elem.requestFullscreen();
            } else if (elem.webkitRequestFullscreen) {
                elem.webkitRequestFullscreen();
            }
        }
    };

    return (
        <div className="workspace container">
            <div className="workspace-grid">
                <div className="panel input-panel">
                    <div className="panel-header">
                        <span className="panel-title mono">System Definition</span>
                    </div>

                    <div className="editor-wrapper">
                        <textarea
                            className="code-editor mono"
                            placeholder="Describe your system architecture...

Example:
The Load Balancer routes traffic to multiple Web Servers.
Web Servers connect to a PostgreSQL Database.
Cache requests via Redis."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            spellCheck={false}
                        />
                    </div>

                    <div className="panel-footer">
<button
  className="btn btn-primary"
  onClick={handleGenerate}
  disabled={isGenerating || input.trim().length < 10}
>
  {isGenerating ? (
    <>
      <div className="spinner" />
      Generating…
    </>
  ) : (
    <>
      <Zap size={14} />
      Generate Diagram
    </>
  )}
</button>

                        <span className="status-text mono">
                            {input.length} characters
                        </span>
                    </div>
                </div>

                <div className="panel preview-panel">
                    <div className="panel-header">
                        <span className="panel-title mono">Architecture Diagram</span>
                        <div className="panel-actions">
                            <button className="icon-btn" onClick={handleDownload} title="Download SVG" disabled={!mermaidCode || isGenerating}>
                                <Download size={14} />
                            </button>
                            <button className="icon-btn" onClick={handleFullscreen} title="Fullscreen" disabled={!mermaidCode || isGenerating}>
                                <Maximize2 size={14} />
                            </button>
                        </div>
                    </div>

                    <div className="preview-content">
                        {isGenerating ? (
                            <div className="loading-state">
                                <div className="spinner" />
                                <p className="status-text mono">Processing system architecture...</p>
                            </div>
                        ) : mermaidCode && !error ? (
                            <div className="diagram-wrapper">
                                <DiagramRenderer code={mermaidCode} />
                            </div>
                        ) : (
                            <div className="empty-state">
                                <p className="status-text mono">
                                    {error ? error : 'Enter system description to generate diagram.'}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
