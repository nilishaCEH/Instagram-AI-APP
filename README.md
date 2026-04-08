# Instagram Content AI — Probiotic Fizzy Beverages

An automated Instagram content creation tool powered by Claude AI. Upload real product images, generate captions, hooks, hashtags, and visual tips — all tailored for your probiotic fizzy beverages brand.

## Features

- **Image Library** — upload and label your real product photos
- **AI Content Generation** — captions, hooks, hashtags, visual tips using Claude's vision AI
- **6 Content Types** — feed post, reel script, story, carousel, product spotlight, educational
- **Make.com Integration** — route API calls through Make.com to avoid CORS issues
- **Dark mode** support
- **Fully responsive** — works on mobile and desktop

## Live App

👉 [Open the app](https://YOUR_USERNAME.github.io/instagram-ai-app)

## Setup

### 1. Make.com Webhook (required for full functionality)

1. Go to [make.com](https://make.com) and create a free account
2. Create a new scenario with:
   - **Webhooks → Custom webhook** (trigger)
   - **Router** with two branches:
     - Branch 1 (OPTIONS): Webhook Response with CORS headers
     - Branch 2 (POST): HTTP module → Claude API → Webhook Response
3. Add CORS headers to both Webhook Response modules:
   ```
   Access-Control-Allow-Origin: *
   Access-Control-Allow-Methods: POST, OPTIONS
   Access-Control-Allow-Headers: Content-Type
   ```
4. Copy the webhook URL and paste it in the app's **API Setup** tab

### 2. Claude API Key

Get your API key from [console.anthropic.com](https://console.anthropic.com) and add it to the HTTP module in Make.com as header:
```
x-api-key: sk-ant-your-key-here
anthropic-version: 2023-06-01
```

### 3. Make.com HTTP Module — Request Body

```json
{
  "model": "claude-sonnet-4-20250514",
  "max_tokens": 1000,
  "system": "You are an expert Instagram content creator for a probiotic fizzy beverages brand. Return ONLY valid JSON.",
  "messages": [{
    "role": "user",
    "content": [
      {
        "type": "text",
        "text": "Create a {{type_label}} about: {{topic}}. Tone: {{tone}}. {{hashtag_instruction}}. Return JSON with: hook, caption, hashtags array, visual_tip, cta, best_time."
      }
    ]
  }]
}
```

## Local Development

Just open `index.html` in any browser — no build step required.

## Tech Stack

- Vanilla HTML, CSS, JavaScript (no frameworks)
- Claude API (claude-sonnet-4-20250514) with vision support
- Make.com as serverless middleware
- GitHub Pages for hosting

## Files

```
├── index.html   — App shell and markup
├── style.css    — All styles (dark mode included)
├── app.js       — All logic (image library, API calls, output rendering)
└── README.md    — This file
```

## License

MIT
