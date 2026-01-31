require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/', (req, res) => {
    res.send('Architect Bot API is running');
});

app.post('/api/generate', async (req, res) => {
    try {
        const { systemDefinition } = req.body;

        if (!systemDefinition) {
            return res.status(400).json({ error: 'System definition is required' });
        }

        const apiKey = process.env.OPENROUTER_API_KEY ? process.env.OPENROUTER_API_KEY.trim() : null;
        if (!apiKey) {
            console.error("Error: OPENROUTER_API_KEY is missing in .env");
            return res.status(500).json({ error: 'OpenRouter API key not configured' });
        }

        console.log(`Using API Key starting with: ${apiKey.substring(0, 15)}... (Length: ${apiKey.length})`);

        // Call OpenRouter API
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json",
                "HTTP-Referer": "http://localhost:5173", // OpenRouter requires these for rankings
                "X-Title": "Architect-Bot"
            },
            body: JSON.stringify({
                "model": "google/gemini-2.0-flash-001",
                "temperature": 0.2,
                "messages": [
                    {
                        "role": "system",
                        "content": "You are a professional software architect. Your ONLY output must be valid Mermaid.js diagram code. \n\nRULES:\n1. Output RAW CODE ONLY. No ```mermaid blocks, no introductory text, no explanations.\n2. Start directly with 'graph TD', 'sequenceDiagram', etc.\n3. Verify syntax: Ensure every node has a label if you use brackets, e.g., A[Label].\n4. Theme: Use subgraphs for logical grouping (e.g., 'subgraph Frontend')."
                    },
                    {
                        "role": "user",
                        "content": systemDefinition
                    }
                ]
            })
        });

        if (!response.ok) {
            const text = await response.text();
            console.error("OpenRouter HTTP Error:", text);
            return res.status(500).json({ error: "AI provider request failed" });
        }

        const data = await response.json();


        if (data.error) {
            console.error("OpenRouter API Error Details:", JSON.stringify(data.error, null, 2));
            return res.status(500).json({
                error: `AI Provider Error: ${data.error.message || 'Unknown error'}`,
                details: data.error
            });
        }

        if (!data.choices || !data.choices.length) {
            return res.status(500).json({ error: "AI returned no output" });
        }

        let mermaidCode = data.choices[0].message.content.trim();


        // High-reliability cleanup: Find the first mention of a diagram type and trim everything before/after
        const diagramTypes = ['graph ', 'flowchart ', 'sequenceDiagram', 'classDiagram', 'stateDiagram', 'erDiagram', 'gantt', 'pie'];
        let startIndex = -1;

        for (const type of diagramTypes) {
            const index = mermaidCode.indexOf(type);
            if (index !== -1 && (startIndex === -1 || index < startIndex)) {
                startIndex = index;
            }
        }

        if (startIndex !== -1) {
            mermaidCode = mermaidCode.substring(startIndex);
            // Also strip any closing backticks that might be at the very end
            mermaidCode = mermaidCode.replace(/```\s*$/, '').trim();
        }

        console.log("Sanitized Mermaid Code:\n", mermaidCode);
        if (!diagramTypes.some(type => mermaidCode.startsWith(type))) {
            return res.status(422).json({
                error: "AI did not return valid Mermaid diagram code"
            });
        }

        res.json({ mermaidCode });

    } catch (error) {
        console.error('Server Error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
