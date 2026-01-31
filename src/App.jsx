import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Workspace from './components/Workspace';
import Footer from './components/Footer';
import './App.css';

function App() {
  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        <Hero />
        <Workspace />
      </main>
      <Footer />
    </div>
  );
}

export default App;
