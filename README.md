# Shukran Typing Services website

"The Journey of One Paper": a scrolling 3D story in English and Arabic, followed by prices and contact details.

- Open `dist/index.html` in a browser. It is one self-contained file.
- Change the phone, address, prices or words in `src/content.js`, then run `npm install` and `npm run build`.

## Quick help and Shukran AI

The chat is "Quick help" with ready-made answers, which costs nothing and needs no computer.
To use real AI through Ollama (no API key), set `aiOn: true` in `src/content.js`, run `npm run build`, then:

The AI runs on a computer you own. That computer must stay on while customers use the chat.

1. Install Ollama from https://ollama.com and Node.js from https://nodejs.org
2. Download the model once (about 3.4 GB; 8 GB of memory or more is a sensible minimum): `ollama pull gemma3:4b`
3. In this folder run `npm start`, then open http://localhost:3000

Use another model with `OLLAMA_MODEL=name npm start`.
The AI's facts and rules are in `server.mjs`; prices and contact details come from `src/content.js`.
If Ollama is off, the chat gives ready-made answers and says so.

For customers on the internet, `server.mjs` needs a public address (for example through a tunnel to port 3000).
Never expose Ollama's own port 11434. If the website is hosted elsewhere, put that public address in `aiUrl`
in `src/content.js`, rebuild, and start the server with `ALLOW_ORIGIN=https://your-site`.
