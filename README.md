<img src="KhidmatAI-logo.png" width="110" alt="KhidmatAI logo">

# KhidmatAI

**Leftover food, shared with people who need it.**

KhidmatAI helps homes, restaurants and wedding halls in Karachi send good leftover food to a nearby NGO. *Khidmat* means service. Made for the Saylani CodeStorm hackathon, on the theme of food and welfare.

![Home page](docs/home.jpg)

## The problem

Homes in Pakistan throw away food worth about **49 million meals every day** (our estimate, explained below), while more than **40 million people** do not get enough to eat. Many people want to share, but they do not know who to call, or whether the food is still safe.

## What it does

1. **Show the food.** Take a photo and AI fills in the dish and how many people it can feed. Or tap the food names.
2. **Say how fresh it is.** The app works out how long it is safe to eat.
3. **Add your address.** Use your location or choose your area.
4. **Choose an NGO.** The nearest one comes first.
5. **Send it.** Use Bykea, inDrive, Yango, an NGO rider, or take it yourself. A 4-digit code confirms the handover.

It also has a list of NGOs that give free meals, an impact page with a certificate, a guide, and an Urdu version of the main pages. It works on phones and computers.

![Ways to send food](docs/ways-to-send.jpg)

## How we use AI

- **Google Gemini** looks at the photo and returns the dish, the number of people it can feed, visible tags and any visible spoilage.
- The app checks and limits every answer, and the donor can change it.
- **AI never decides that food is safe.** Safe hours come from fixed rules: when it was cooked and how it was kept. If AI sees spoilage, the food is not offered to people.
- If one Gemini model is busy, the app asks another. If AI is not available, donors can still fill in everything by hand.

## Try it

**Live site:** https://khidmatai-github.vercel.app

**Without internet:** download `KhidmatAI.html` and open it in a browser. Everything works except the live AI photo scan.

**With the live AI photo scan:** you need [Node.js](https://nodejs.org) 20.19 or newer (22.12 or newer on version 22).

```
npm install
```

Copy `.env.example` to a new file named `.env`, and put a free [Google AI Studio](https://aistudio.google.com) key after `GEMINI_API_KEY=`. Then:

```
npm start
```

The app opens at http://localhost:5180. Run the automated tests with `npm test`.

The key stays on the server and is never sent to the browser. Do not upload your `.env` file.

**To put it on Vercel:** import this repository, add `GEMINI_API_KEY` under Settings, Environment Variables, and deploy.

## Built with

React, Vite, Tailwind CSS, Lucide icons, a small Node.js endpoint and the Google Gemini API. Planned with Spec Kit Plus (see `specs/`) and built with the help of Claude Code.

| Folder | What is inside |
|---|---|
| `src/` | The app |
| `server/` | The photo scan |
| `api/` | Runs the photo scan on Vercel |
| `tests/` | Automated tests |
| `specs/` | Requirements, plans and tasks |

## What is real and what is demo

- **Real:** the AI photo scan, the safety rules, the NGO names, addresses and public phone numbers, and the links to the ride apps.
- **Demo:** the example donors, past donations, NGO capacity and impact numbers.
- **Not yet:** donations stay on one device, so NGOs are not told automatically. No NGO or ride company is our partner. Rides are booked in the ride app, not in ours.

**Next steps:** let NGOs receive donations on their own phones, add NGO login and WhatsApp alerts, and work directly with NGOs in Karachi.

## Sources

- [UN News, 2024](https://news.un.org/en/story/2024/03/1148036): the world wastes the equivalent of 1 billion meals a day, and homes waste 631 million tonnes a year.
- [Minute Mirror, 2026](https://minutemirror.com.pk/food-we-produce-but-never-eat-food-we-buy-but-never-eat-637221/), citing UNEP: homes in Pakistan waste about 30.75 million tonnes a year.
- [Dawn, 2025](https://www.dawn.com/news/1947865), citing FAO: more than 40 million people in Pakistan are undernourished.
- [SDPI, 2024](https://sdpi.org/8229/news_detail), citing the food ministry: Pakistan loses about 26% of its food production, worth $4 billion a year.

**Our estimate:** 30.75 of 631 million tonnes is about 4.9%. 4.9% of 1 billion meals is about 49 million meals a day.

## Credits

- Topic photos are by Unsplash photographers, listed in [CREDITS.md](src/images/photos/CREDITS.md).
- The logo and three pictures (the family receiving food, the biryani and the buffet) were made with Google Gemini.
- The Bykea, inDrive and Yango logos belong to their companies.
