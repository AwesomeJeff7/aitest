# AI Chat

A small, responsive website where you can have a conversation with an AI assistant powered by OpenAI. The API key stays on the server and is never sent to the browser.

## Run it

Requires Node.js 18 or newer and an OpenAI API key.

```bash
export OPENAI_API_KEY="your-api-key"
npm start
```

Then open [http://localhost:3000](http://localhost:3000).

On Windows PowerShell, set the key for the current terminal with:

```powershell
$env:OPENAI_API_KEY="your-api-key"
npm start
```

The default model is `gpt-4.1-mini`. To choose another model available to your API account, set `OPENAI_MODEL` on the server. Never put API keys in the `public` folder or in browser code.

## Deploying

Deploy this as a Node.js web service, set `OPENAI_API_KEY` in the hosting provider's environment/secrets settings, and use `npm start` as the start command. The server reads the hosting provider's `PORT` environment variable automatically.
