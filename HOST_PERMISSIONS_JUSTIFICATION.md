# Host Permissions Justification (Draft)

Copy-paste teks di bawah ke form Chrome Web Store → "Host permissions" / "Single purpose description".

## Why does the extension need access to all http/https sites?

> Pesat AI Browser Agent is a browser automation tool. To perform user-requested actions (searching, clicking, typing, extracting data, filling forms) on the **currently active tab**, it must be able to read the page structure (AXTree/DOM) and execute actions on **any website the user visits**. The user explicitly triggers every action through the side panel; the extension never runs automation without a user command. Restricting to a fixed domain list is not possible because the agent is designed to work across arbitrary user-chosen sites.

## Single purpose

> Automate repetitive web tasks with AI: search pages, click, type, extract data, and fill forms across tabs, using the user's own AI API key.

## Data handling summary (for reviewers)

> - Page content is read only when the user issues a command, and is sent directly to the AI provider the user configured (BYOK). It is not stored by the extension.
> - API keys are stored locally in `chrome.storage` and never leave the browser except to call the chosen AI provider.
> - Anonymous telemetry is OFF by default and only sent if the user explicitly opts in.
> - A full Privacy Policy is available at the linked URL.

## Notes

- Jika reviewer meminta, jelaskan bahwa `activeTab` + `scripting` sudah ada, tetapi `host_permissions` diperlukan agar fallback injeksi `content.js` bekerja saat content script belum aktif (mis. setelah service worker tidur).
- Pertimbangkan mengganti `["https://*/*","http://*/*"]` dengan `optional_host_permissions` + request runtime, bila ingin meminimalkan warning saat install (opsional, butuh refactor).