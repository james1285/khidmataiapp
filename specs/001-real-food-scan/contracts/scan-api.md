# Contract: /api/scan

**GET** → `200 {"live": true|false}`: whether a key is configured. Never returns the key.

**POST** `Content-Type: application/json`, body `{"image": "<base64 JPEG>"}` up to 4 MB → `200` ScanResult (see data-model.md).

Errors return `{"error": "<code>"}`:

| Status | Code | Meaning |
|---|---|---|
| 400 | bad_image | body is not a JPEG in valid JSON |
| 405 | bad_method | not GET or POST |
| 413 | too_large | over 4 MB |
| 415 | bad_type | not JSON |
| 429 | quota | Gemini limit reached |
| 502 | bad_key | Gemini refused the key |
| 502 | ai_failed | Gemini error or unusable answer |
| 503 | no_key | no key configured |
| 504 | timeout | no answer in 20 seconds |
