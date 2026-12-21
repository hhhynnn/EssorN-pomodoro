# EssorN Pomodoro

Run a Pomodoro timer in an Obsidian sidebar while you write. Focus time includes overtime, even when the timer tab is closed. You decide when to move on and when to start the next session.

The interface follows the Obsidian language setting and supports English and Chinese. [中文说明](#中文说明)

## Getting started

1. Select the tomato icon on the left ribbon, or run **EssorN Pomodoro → Open timer** from the command palette. The timer opens as a tab in the right sidebar. Opening it again reveals the same tab.
2. Choose **Focus**, **Short break**, or **Long break**. The defaults are 25, 5, and 15 minutes.
3. Click the minutes or seconds to type a value. You can also drag vertically, scroll over a digit, or use the slider, step buttons, or presets. Choose from one second to two hours.
4. Select **Start focus** or **Start break**. Pause and resume as needed. **End session** stops the timer and the alarm while preserving totals.

Changes before starting set the default for that mode. While running or paused, changes apply only to the current session. Switching modes ends the current session and preserves totals.

At zero, the timer alerts once per round and keeps counting below zero. Extra focus time contributes to the total. After every fourth completed focus session the next button offers a long break. A break never adds to focus time. Select the next mode and start it when ready. **Reset** asks for confirmation before clearing the totals and restoring the current mode's duration.

## Reminders and shortcuts

Open the gear menu and select **Alarm sound**. Click a sound or use the up and down arrows to hear it immediately. You can switch between wood block, wind chimes, piano, water drops, singing bowl, digital tones, and a fading triple beep without reopening the list. Click the same sound to play it again. Choose **Confirm** to close the list, then **Save settings** to keep the change.

Adjust the volume and alarm length (0–60 seconds), or hide your focus totals. A volume or alarm length of zero silences the alarm. Preview uses the current volume and plays a single phrase.

With the panel focused, press **Space** to start, pause, resume, or end overtime. Use **F** for full screen on supported devices, **T** for the panel theme, and **Shift + Left/Right** to change modes. The shortcuts stay inside the panel.

## Privacy and availability

The plugin works offline. It synthesizes sound on the device, makes no network requests, and does not read or edit notes. Preferences, totals, and the timer deadline use local storage scoped to the current vault and device. They do not sync with the website or other devices.

A running timer continues when you switch tabs or close the panel. When Obsidian reopens, elapsed time is calculated from the saved deadline. Alarms require Obsidian to be running. Sleep, suspended apps, or device audio restrictions can delay or prevent sound.

## Manual installation

Download `main.js`, `manifest.json`, and `styles.css` from the [latest release](https://github.com/hhhynnn/EssorN-pomodoro/releases/latest). Copy the files into `.obsidian/plugins/essorn-pomodoro/` in your vault, restart Obsidian, and enable **EssorN Pomodoro** under **Settings → Community plugins**. No other plugin is required.

## 中文说明

点击左侧工具栏的番茄图标，或在命令面板运行 **EssorN Pomodoro → 打开番茄钟**，即可在右侧打开独立标签。切换笔记、收起侧栏或关闭标签后仍会计时。

<img src="./images/sidebar.png" width="302" alt="右侧栏的番茄钟，显示三种模式、钟面、快捷时长和专注记录">

- 工作钟、短休息和长休息默认分别为 25、5 和 15 分钟。点击钟面上的分钟或秒数即可输入，也可以上下拖动、滚动鼠标或使用滑块和预设按钮。范围为 1 秒至 120 分钟。
- 开始前调整会保存成该模式的默认时长。计时中或暂停时调整只影响本轮。归零后继续显示超时时间，每轮仅计次和提醒一次。超时也计入专注合计。
- 完成 4 轮工作钟后可进入长休息。切换阶段后手动开始。「结束本轮」停止计时和铃声，保留统计。「重置」经确认后清空累计数据。
- 打开右上角的设置，点击「提示音」。点选声音或按 ↑ ↓ 即可试听，切换时列表保持展开。再点同一项可以重听。点「确定」收起列表，再点「保存设置」生效。
- 可选木鱼、风铃、钢琴、水滴、颂钵、电子音和渐弱三连音。渐弱三连音以 932 Hz 连响三组，每组三声，音量逐组减弱。试听按当前音量播放一遍。音量或响铃时间设为 0 可以关闭到时铃声。
- 数据保存在本机当前库中，与网页版各自独立。关闭 Obsidian 后不会响铃，重新打开时会按截止时间恢复计时。

<img src="./images/sound-picker.png" width="390" alt="选择提示音，渐弱三连音已选中，点击确定收起列表">

## Development

Use Node.js 22.18 or newer and run `npm ci` followed by `npm run verify`. This checks types, runs the tests, builds `main.js`, and verifies its syntax. Git tags must match the version in `manifest.json` exactly.

The timer behavior and wood block sound are adapted from [hhhynnn's web timer](https://github.com/hhhynnn/pomodoro-timer/tree/92788cfff21a20dd2f6f607d1496bcc72315ae34). EssorN Pomodoro is an independent Obsidian plugin released under the [MIT license](./LICENSE).
