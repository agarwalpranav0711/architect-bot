import React from 'react';

export default function Footer() {
    return (
        <footer className="container">
            <div style={{
                borderTop: '1px solid var(--border-subtle)',
                padding: '2rem 0',
                marginTop: 'auto',
                color: 'var(--text-faint)',
                fontSize: '0.875rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <div>&copy; 2024 Architect-Bot Inc.</div>
                <div style={{ display: 'flex', gap: '1.5rem' }}>
                    <a href="#">Privacy</a>
                    <a href="#">Terms</a>
                    <a href="#">Twitter</a>
                </div>
            </div>
        </footer>
    );
}
