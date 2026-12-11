import React from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

function App(){return <main className="proof"><p>SCHOLARSHIP KEEP · TECHNICAL PROOF</p><h1>Every condition.<br/>A clear next step.</h1><p>The first milestone connects document reading to a source-backed renewal plan.</p><button onClick={async()=>{const res=await fetch('/api/health');document.getElementById('health')!.textContent=JSON.stringify(await res.json());}}>Check API connection</button><pre id="health" aria-live="polite"/></main>}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
