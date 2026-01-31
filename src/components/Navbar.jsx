import React from 'react';
import { Box, Layers, Command } from 'lucide-react';
import './Navbar.css';

export default function Navbar() {
    return (
        <nav className="navbar">
            <div className="container navbar-inner">
                <div className="logo">
                    <Box className="logo-icon" size={24} />
                    <span className="logo-text mono">Architect-Bot</span>
                </div>
                <div className="nav-links">
                    <a href="#" className="nav-link">Documentation</a>
                    <a href="#" className="nav-link">Examples</a>
                    <a href="#" className="nav-link primary">Sign In</a>
                </div>
            </div>
        </nav>
    );
}
