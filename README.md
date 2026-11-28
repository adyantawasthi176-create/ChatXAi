# ChatX AI

A mobile-friendly installable AI chatbot website using a Vercel serverless function and the Gemini API.

## Files
- `index.html`, `styles.css`, `app.js`: chat interface and browser app
- `api/chat.js`: secure server-side Gemini API proxy
- `manifest.webmanifest`, `sw.js`, `icon.svg`: installable PWA support

## Setup
1. Create a Gemini API key in Google AI Studio: https://aistudio.google.com/app/apikey
2. Create a GitHub repository and upload the contents of this folder (not the ZIP file itself).
3. Import the repository into Vercel: https://vercel.com/new
4. In Vercel project Settings → Environment Variables, add:
   - Name: `GEMINI_API_KEY`
   - Value: your Gemini API key
   Enable it for Production (and Preview if desired), then save.
5. Deploy or redeploy the project. Open the deployed URL and send a test message.
6. On Android Chrome, open the website menu and choose **Install app** or **Add to Home screen**.

## Important
- Never put your Gemini API key in `app.js`, `index.html`, or any public file.
- The Gemini API free tier has usage limits and availability can change. Check current terms and quotas in Google AI Studio.
- Chat history is stored in the browser's local storage on that device. It is not synced between devices.
- This starter is intended for personal experimentation. Before making it public, add abuse protection, rate limiting, privacy disclosures, and appropriate user safeguards.
