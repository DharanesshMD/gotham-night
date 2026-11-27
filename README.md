# Gotham Night

<a href="assets/demo.mp4"><img src="assets/demo.gif" alt="Gotham Night running in the Claude desktop app: a searchlight Bat-Signal glows in the clouds while a caped figure swings past on a grapple line behind the chat" width="100%"></a>

<sub>▶ <a href="assets/demo.mp4">Watch the video with sound</a> (rain and city-hum ambience)</sub>

A noir night-city theme for Claude Code: ink-black surfaces, a signal-yellow accent, and an animated backdrop with searchlights sweeping a cloudy sky, bat flocks, a swinging caped figure, and a dim skyline with flickering windows. Comes with a soft rain-and-city-hum ambience and a chime when a turn finishes.

- **Colors** apply everywhere (terminal, desktop, VS Code, mobile).
- **The animated backdrop** draws in the desktop and mobile apps.

## Install

In a Claude Code terminal session, paste:

```
/plugin install gotham-night --marketplace DharanesshMD/gotham-night
```

Answer `y` to add the marketplace, then press Enter to install for your user. It's active right away.

Or from a shell:

```bash
claude plugin install gotham-night --marketplace DharanesshMD/gotham-night
```

**Desktop app** (where `/plugin` isn't available): click **+** next to the prompt box → **Plugins** → **Add marketplace** → enter `DharanesshMD/gotham-night` → **Add plugin**.

## Uninstall

```
/plugin uninstall gotham-night
```

## Develop

Run it from a local clone without installing:

```bash
claude --plugin-dir ./gotham-night
```

The theme lives in [`hooks/register.tsx`](hooks/register.tsx). `hooks/make-colors.js` is a generated helper from Claude Code's mod tooling; leave it unedited.

## License

[MIT](LICENSE)
