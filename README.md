# 🌅 RetireWise — Retirement Planner for NRIs in America

A premium AI-powered retirement planning app built with Next.js and Groq (LLaMA 3.3).

## Tech Stack
- **Frontend**: Next.js 14 + React 18 (vanilla CSS-in-JS, no Tailwind)
- **AI**: Groq API — llama-3.3-70b-versatile (free tier)
- **Deployment**: Vercel

## Local Development

```bash
npm install
```

Create a `.env.local` file in the root:
```
GROQ_API_KEY=your_groq_api_key_here
```

Run the dev server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deploy to Vercel

1. Push this repo to GitHub
2. Go to vercel.com → Import the repo
3. Add environment variable: `GROQ_API_KEY` = your key
4. Click Deploy

## Files
```
retirewise/
├── pages/
│   ├── index.js        ← Main app (all UI + math engine)
│   └── api/
│       └── advice.js   ← Groq API serverless route (keeps key secure)
├── package.json
├── .gitignore
└── README.md
```

## Features
- 3-step retirement planning flow
- Compound interest projection engine
- Inflation-adjusted expense modeling
- Social Security estimate for US citizens/GC holders
- Animated timeline arc visualization
- AI-powered personalized advice via Groq (free)
- NRI-aware: handles US Citizen, H1B, and Split USA+India scenarios
