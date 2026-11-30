# MyMusic ChatGPT and Device Bridge Setup

## ChatGPT assistant

The device-care panel calls POST /api/chatgpt. The Pages Function forwards the prompt to the OpenAI Responses API. The API key is read only from the server environment; it must never be placed in HTML, JavaScript, local storage, or chat messages.

Required Cloudflare Pages secret:
- OPENAI_API_KEY — an OpenAI API key with API billing enabled.

Optional non-secret environment variable:
- OPENAI_MODEL — defaults to gpt-5.5.

After adding the secret, deploy the Pages project and test /api/chatgpt from the device-care panel. A ChatGPT subscription is not an API key and is not automatically included; API usage is billed separately. Before public launch, add per-user authentication, request quotas/rate limiting, abuse monitoring, and a spending limit.

## Live device status protocol (Bridge is a separate install)

The website attempts a local WebSocket connection to ws://127.0.0.1:8765.
The browser UI expects a Bridge process installed and running on the user's own computer. A browser page cannot install or start this program by itself. The website currently contains the client/status display only; this repository change does not include a compiled Bridge installer or native device drivers.

### Protocol v1

When the WebSocket opens, the website sends:
{"type":"status_request","protocol":1}

The Bridge replies with:
{"type":"bridge_status","protocol":1,"connected":true,"devices":[{"kind":"USB","name":"Receiver","model":"Exact model","connectionState":"connected"}]}

For no attached devices:
{"type":"bridge_status","protocol":1,"connected":false,"devices":[]}

The Bridge should send a fresh status message after every device connect/disconnect event and answer status requests. connected means at least one device has an authenticated, active transport session; it must not mean only that a USB device was listed or discovered.

### Security requirements before implementing the native Bridge

- Bind only to loopback interfaces; never expose an unauthenticated control socket to the LAN or public internet.
- Pair the browser and Bridge using a short-lived, one-time pairing code and an authenticated session token. Validate the browser origin.
- Keep initial capabilities read-only: device identity, transport state, model and diagnostic metadata.
- Require a separate explicit user confirmation for every write, reset, firmware update or settings change.
- Firmware updates must verify manufacturer, exact model/board revision, digital signature or checksum, power/recovery procedure and rollback path before writing.
- Do not collect phone contents, passwords, payment-card data, subscription credentials or channel decryption keys.
- Provide signed installers, version checks, logs, revocation and a clear uninstall path.

## Current implementation status

- ChatGPT API proxy: source code added; it is inactive until OPENAI_API_KEY is configured and the site is deployed.
- Website Bridge status UI: added; it reports disconnected until a compatible native Bridge is installed and running.
- Native Bridge app, device-specific protocols, firmware flashing, receiver theme installation and subscription activation: not implemented by this change.
- USB/Web Bluetooth/Web Serial discovery in the browser remains separate from a native Bridge connection and does not prove firmware-control capability.