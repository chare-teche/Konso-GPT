# Konso-GPT image generation setup

The mobile chat now has an image-generation mode. It calls the backend at `POST /images/generate`; provider credentials must never be placed in the mobile app.

Configure the backend with an OpenAI-compatible Images API provider:

- `IMAGE_API_URL`: provider API base URL (the route appends `/images/generations` unless already present).
- `IMAGE_API_KEY`: secret API key stored only in the backend environment.
- `IMAGE_MODEL`: image model supported by that provider (default: `gpt-image-1`).

The request currently sends `model`, `prompt`, `size` and `n=1`. The provider must return the common response shape `data[0].url` or `data[0].b64_json`.

Set the app's existing API URL in Settings so the mobile app can reach the backend. If the provider is not configured, the app shows a clear configuration error; it does not pretend an image was generated.

## Safety and cost

Image generation is optional and provider usage may incur charges or quotas. Add authentication, per-user rate limits, request logging and spending limits before exposing this endpoint publicly. Do not promise unlimited generation. Do not store provider secrets in Expo config, source control, or the APK.

## Konso cultural imagery

For imagery depicting Konso people, settlements, houses, clothing or ceremonies, use verified photographs with provenance and permission/licensing. AI-generated images must be labelled as illustrations, not represented as documentary photographs of real Konso places or people.
