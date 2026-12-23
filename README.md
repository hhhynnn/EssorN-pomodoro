# EssorN Pomodoro

**The standalone plugin has been discontinued.** The timer is now part of [EssorN Calendar](https://community.obsidian.md/plugins/essorn-calendar) **1.4.0 or later**. Future updates and support are available in the [Calendar repository](https://github.com/hhhynnn/EssorN-calendar).

**独立版已下线，番茄钟已集成到 [EssorN Calendar](https://community.obsidian.md/plugins/essorn-calendar) 1.4.0 及以上版本。** 后续更新和问题反馈请前往 [Calendar 仓库](https://github.com/hhhynnn/EssorN-calendar)。

## 迁移到 EssorN Calendar

1. 结束当前计时，在 Obsidian「设置 → 第三方插件」中停用 **EssorN Pomodoro**。
2. 在同一设备、同一笔记库中安装或更新 **EssorN Calendar**，确认版本为 **1.4.0 或以上**。如果社区仍显示旧版，可以从 [GitHub Releases](https://github.com/hhhynnn/EssorN-calendar/releases/latest) 下载。
3. 启用 Calendar，在命令面板运行 **EssorN Calendar → 打开番茄钟**。右键日程任务可以关联番茄钟，点击今日统计可以查看历史。

集成版首次加载时会读取本机独立版的计时时长和偏好设置。旧版累计数据没有日期，仍保留在原设备上，无法拆分为每日记录。此后的专注记录会写入当天日记。

## Move to EssorN Calendar

1. End any active session and disable **EssorN Pomodoro** in **Settings → Community plugins**.
2. Install or update **EssorN Calendar** in the same vault on the same device. Check that you have **1.4.0 or later**. If the directory still shows an older version, use [GitHub Releases](https://github.com/hhhynnn/EssorN-calendar/releases/latest).
3. Enable Calendar and run **EssorN Calendar → Open Pomodoro** from the command palette. Right-click a task to link it to the timer, or select today’s totals to view your history.

On first load, the integrated timer imports local durations and preferences. The standalone timer's lifetime totals have no dates, so they remain on the original device and cannot be split into daily records. Calendar saves new focus sessions in your daily notes.

[Standalone 1.2.0 guide · 独立版 1.2.0 使用说明](https://github.com/hhhynnn/EssorN-pomodoro/blob/1.2.0/README.md)

## Legacy source code

Use Node.js 22.18 or newer and run `npm ci` followed by `npm run verify`. This checks types, runs the tests, builds `main.js`, and verifies its syntax. Git tags must match the version in `manifest.json` exactly.

The timer behavior and wood block sound are adapted from [hhhynnn's web timer](https://github.com/hhhynnn/pomodoro-timer/tree/92788cfff21a20dd2f6f607d1496bcc72315ae34). The standalone plugin was released under the [MIT license](./LICENSE).
