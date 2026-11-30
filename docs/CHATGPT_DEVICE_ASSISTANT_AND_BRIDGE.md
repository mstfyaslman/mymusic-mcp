# MyMusic ChatGPT Device Assistant and Bridge

## ChatGPT API integration
The receiver/phone care panel calls \`POST /api/openai\`, implemented in \`functions/api/openai.js\`. It uses the OpenAI Responses API from the Cloudflare Pages server runtime. The browser never receives the API key.

Configure these Cloudflare Pages Production secrets/variables:
- \`OPENAI_API_KEY\` — required Secret created in the OpenAI API platform.
- \`OPENAI_MODEL\` — optional model override; default is \`gpt-6.2-astra\`.

The ChatGPT consumer subscription is separate from API billing and credentials. To add it: open Cloudflare Dashboard → Workers & Pages → mymusic-3k6 Pages project → Settings → Variables and Secrets → Add → Secret; name it exactly `OPENAI_API_KEY`, paste the API key there, save, then trigger a new deployment/redeploy so the Pages Function receives the secret. Set optional `OPENAI_MODEL` as a plain-text variable only if you need to override the default. The key is created in the OpenAI API platform; ChatGPT consumer subscription does not include API credits. Adding this secret is a separate owner/admin action; never paste the key into the website UI, source files, GitHub issues, or this chat. The endpoint is text-only and does not itself control hardware or execute tools.

## What "connected" means
The existing browser USB/Bluetooth/Serial panel can discover a browser-selectable device, and can establish a Bluetooth GATT connection where supported. That is not proof that the receiver's maintenance protocol is supported.

A trustworthy receiver status requires a separately installed, signed MyMusic Bridge companion on a computer or supported Android device. The bridge must:
1. Be explicitly paired by the owner using a short-lived one-time code.
2. Authenticate every heartbeat and command using a per-device credential stored securely by the bridge and server.
3. Report bridge online/offline separately from receiver connected/disconnected.
4. Report receiver identity (manufacturer, model, board revision, firmware) only after reading it through a supported protocol.
5. Mark the receiver offline after a short heartbeat timeout; show unknown if no authenticated device report has ever been received.
6. Log read-only diagnostics first. Any write/update command requires a separate user confirmation and model-specific allowlisted operation.
7. Verify official firmware signatures/checksums, exact model/board compatibility, power/recovery prerequisites, and provide a recovery path before offering an update.

## Status labels
- Bridge offline: no authenticated companion heartbeat received.
- Bridge online / receiver unknown: companion is online but has not positively identified a receiver.
- Receiver connected: authenticated bridge has positively identified the receiver over a supported physical/network protocol and is still reporting fresh heartbeats.
- Receiver disconnected: bridge is online but its supported protocol reports the receiver disconnected.
- Unknown: stale, incomplete, or conflicting status data. Never convert unknown into connected.

## Not implemented by this PR
This PR does not ship the native companion application, pairing/authentication service, heartbeat storage, device-specific receiver protocols, firmware catalog, firmware flashing, or mobile ADB/native integrations. Therefore the website cannot yet truthfully display the physical receiver's live connection state. Do not simulate a connected state.

## Safety and lawful access
Only official, licensed subscription/payment providers and authorized device-management operations are supported. No unauthorized sharing servers, decryption keys, subscription bypass, or access-control circumvention.
