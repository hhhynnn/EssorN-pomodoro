# Contributing to EssorN Pomodoro

For a bug report, include your Obsidian version, OS, plugin version, and the steps that reproduce the issue. Remove private note content from screenshots and logs. For timer bugs, include the mode and whether the timer was running, paused, or in overtime.

## Local checks

1. Install Node.js 22.18 or newer and run `npm ci`.
2. Run `npm run verify` for type checking, timing and sound tests, and a production build.
3. Copy `main.js`, `manifest.json`, and `styles.css` into a test vault under `.obsidian/plugins/essorn-pomodoro/`. Enable the plugin.
4. Open the timer twice and verify that there is one tab. Test a short focus round with the tab closed, then reopen it. Check the count, overtime, and next break.
5. For UI changes, check English and Chinese at a narrow sidebar width and in both themes. For changes to reminders, check preview, mute, and stopping the alarm.

Please keep the timer usable offline. Add tests for changes to timing or sound generation. Leave generated JavaScript and local vault data out of pull requests.
