# Research: Real AI Food Photo Scan

## Gemini model and API

- **Decision**: `gemini-helium` through the Interactions API, with JSON schema output and `store: false`. `GEMINI_MODEL` can change the model.
- **Rationale**: Google's docs list it for fast everyday work, with image input, structured output and a free tier.
- **Alternatives considered**: larger Gemini models (slower and not needed); the `@google/genai` package (one HTTP call does not need it).
- **Privacy note**: on the free tier Google may use submitted content to improve its products. Upload food photos only, without people.
- **Sources** (read 2026-12-24): ai.google.dev/gemini-api/docs, pages `models`, `image-understanding`, `structured-output`, `interactions-overview`, `pricing`.

## Where the key lives

- **Decision**: in `.env`, read by the local Vite server.
- **Rationale**: a key in browser code can be copied by anyone.
- **Alternatives considered**: asking for the key in the page (exposes it); a separate Express server (extra moving part).

## Safe-hours rule

- **Decision**: total holding time of 4 h at room temperature, 6 h kept hot, 24 h refrigerated.
- **Rationale**: 4 h follows the widely used "2-hour / 4-hour" food safety guide. The other limits are the team's own cautious choices.
- **Limit**: some guidance is stricter, especially in very hot weather. An expert must approve these numbers before real use.
- **Alternatives considered**: letting AI judge safety from the photo (rejected: unsafe).

## Update 2026-12-25: faster scans

- **Problem**: `gemini-helium` did not answer within 11 to 20 seconds in any of 4 tries, so every scan waited for it before the backup started.
- **Decision**: ask `gemini-flash-lite-latest` first, then `gemini-3.5-flash-lite` and `gemini-3.1-flash-lite` with a 2.5 second stagger, then the first one again. Minimal thinking, no note, photos up to 896 px.
- **Trade-off**: a slow scan can use up to four requests of the free quota instead of one.
- **Rejected**: `gemini-3.5-flash` (slow) and `gemini-3.8-flash` (refused the request).
