import React from 'react';
import './Hero.css';

export default function Hero() {
    return (
        <header className="hero container">
            <div className="hero-content">
                <div className="hero-badge mono">BETA v0.9</div>
                <h1 className="hero-title">
                    System architecture,<br />
                    configured strictly as code.
                </h1>
                <p className="hero-subtitle">
                    Architect-Bot transforms your high-level component descriptions into logical,
                    standardized system diagrams. No dragging, no dropping—just clear engineering intent.
                </p>
            </div>
        </header>
    );
}
