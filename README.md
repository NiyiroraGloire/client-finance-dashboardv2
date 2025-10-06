# Client Finance ROI Dashboard

A minimal Vite + React dashboard showing client ROI, savings, and work done.
Title: Client Finance ROI Dashboard
Company: Invisible Technologies
Currency: $

## Quick start (locally)
1. Install dependencies:
   ```bash
   npm install
   ```
2. Run dev server:
   ```bash
   npm run dev
   ```
3. Open the URL shown (usually http://localhost:5173)

## CSV import
Use the CSV import control. CSV must have header:
```
client,date,hours,spend,savings,project
```
Dates should be like `2025-07-01`.

## Deploy to Vercel
1. Create a GitHub repo and push this project.
2. Go to https://vercel.com, import the repo, use default build & output.
3. Vercel will deploy and provide a public URL.

Alternatively, you can deploy on Netlify or any static host that supports Vite builds.

