# Browser device discovery in MyMusic AI

The Settings > Integrations section includes opt-in browser discovery controls for USB, Bluetooth GATT, and serial ports.

## What the browser feature actually does
- WebUSB: invokes the browser's chooser and records the selected device's public descriptors (product/manufacturer and USB IDs). It does not claim a firmware connection or open/claim an interface.
- Web Bluetooth: asks the user to select a nearby device and connects its GATT server when available. This is not a receiver firmware protocol and does not imply that arbitrary Bluetooth devices can be controlled.
- Web Serial: asks the user to select a serial port and reads its public USB identifiers when available. It deliberately does not open the port because baud rate, framing, and device protocol are model-specific.

These APIs require HTTPS, explicit user interaction, browser/OS support, and physical-device permissions. Android browser support varies; desktop Chrome/Edge generally provide broader WebUSB/Web Serial support. iOS browsers do not expose all these APIs.

## Not implemented / must not be represented as connected
- A phone number cannot establish a Bluetooth, USB, or network connection by itself.
- Network pairing and remote device control require a separately installed, signed MyMusic Device Bridge companion app with short-lived pairing codes and authenticated TLS.
- No generic firmware upload, flashing, rooting, unlocking, arbitrary command execution, or receiver channel decryption is implemented.
- Firmware updates require a known manufacturer/model/hardware revision, vendor-authorized protocol, signed or checksum-verified package, recovery path, and explicit local confirmation.

## Next implementation stage
Build and sign a companion app for desktop and/or Android, implement an authenticated pairing service (one-time expiring code, user/device binding, revocation), then add read-only model diagnostics. Only add write/update operations for specific tested models with official firmware. Never accept arbitrary firmware URLs or AI-generated shell commands.
