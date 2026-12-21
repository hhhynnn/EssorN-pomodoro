import { t, names } from './labels.ts';
import { addIcon, Notice, Plugin, removeIcon } from 'obsidian';
import { Timer, preferences, type Preferences } from './timer.ts';
import { Alarm } from './sound.ts';
import { ICON, PomodoroView, VIEW } from './view.ts';

type Saved = { timer?: Partial<Timer>; prefs?: Partial<Preferences> };
const KEY = 'essorn-pomodoro:v1';
const tomato = `<g fill="none" stroke="currentColor" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round">
  <path d="M35 23C18 21 7 34 7 52c0 22 15 38 35 38 5 0 6-2 8-2s4 2 9 2c19 0 34-17 34-38 0-18-11-31-28-29"/>
  <path d="M33 11l17 12 17-12M50 23V6M34 34l16-11 16 11M50 47v12l11 7"/>
</g>`;

export default class PomodoroPlugin extends Plugin {
  timer!: Timer;
  prefs!: ReturnType<typeof preferences>;
  alarm = new Alarm();
  private opening?: Promise<void>;
  private interval?: number;
  private notice?: Notice;
  private storageError = false;
  private lastDisplay = '';

  onload() {
    let saved: Saved | null = null;
    try { saved = this.app.loadLocalStorage(KEY) as Saved | null; }
    catch { this.warnStorage(); }
    this.timer = new Timer(saved?.timer ?? {});
    this.prefs = preferences(saved?.prefs);
    addIcon(ICON, tomato);
    this.register(() => removeIcon(ICON));
    this.registerView(VIEW, leaf => new PomodoroView(leaf, this));
    const open = () => {
      this.opening ??= this.reveal()
        .catch(() => { new Notice(t('Unable to open the timer in the right sidebar.', '无法打开番茄钟，请检查右侧栏。')); })
        .finally(() => { this.opening = undefined; });
      return this.opening;
    };
    this.addRibbonIcon(ICON, t('Open timer', '打开番茄钟'), open);
    this.addCommand({ id: 'open', name: t('Open timer', '打开番茄钟'), callback: open });
    this.registerEvent(this.app.workspace.on('css-change', () => this.render()));
    this.registerDomEvent(activeDocument, 'visibilitychange', () => this.tick());
    this.registerDomEvent(window, 'focus', () => this.tick());
    this.register(() => {
      window.clearInterval(this.interval);
      this.alarm.dispose();
      this.notice?.hide();
    });
    if (this.timer.status === 'running') {
      // Restore elapsed time without sounding an old alarm on startup.
      if (this.timer.tick()) this.save();
      void this.alarm.unlock();
      this.schedule();
    }
  }

  private async reveal() {
    const { workspace } = this.app;
    let leaf = workspace.getLeavesOfType(VIEW)[0];
    if (!leaf) {
      const right = workspace.getRightLeaf(false);
      if (!right) throw new Error('Sidebar unavailable');
      leaf = right;
      await leaf.setViewState({ type: VIEW, active: true });
    }
    await workspace.revealLeaf(leaf);
    if (leaf.view instanceof PomodoroView) leaf.view.focusPanel();
  }

  private warnStorage() {
    if (!this.storageError) new Notice(t('Local storage unavailable. Timer settings and totals may be lost.', '番茄钟无法读写本地数据，设置或记录可能丢失。'));
    this.storageError = true;
  }

  private save() {
    try {
      this.app.saveLocalStorage(KEY, { timer: this.timer, prefs: this.prefs });
      this.storageError = false;
    } catch { this.warnStorage(); }
  }

  private schedule() {
    if (this.timer.status !== 'running') {
      window.clearInterval(this.interval);
      this.interval = undefined;
    } else {
      this.interval ??= window.setInterval(() => this.tick(), 250);
    }
  }

  private render() {
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW)) {
      if (leaf.view instanceof PomodoroView) leaf.view.render();
    }
  }

  private finish() {
    this.notice?.hide();
    this.notice = new Notice(t(
      `${names[this.timer.mode]} finished. Up next is ${names[this.timer.nextMode]}.`,
      `${names[this.timer.mode]}已结束，可以进入${names[this.timer.nextMode]}。`
    ), 8000);
    void this.alarm.play(this.prefs.tone, this.prefs.volume, this.prefs.ringDuration);
    this.save();
  }

  tick() {
    if (this.timer.status !== 'running') return;
    if (this.timer.tick()) this.finish();
    const display = Math.ceil(this.timer.remainingMs / 1000) + '/' + Math.floor(this.timer.focusMs / 1000);
    if (display !== this.lastDisplay) {
      this.lastDisplay = display;
      this.render();
    }
  }

  change(action: (timer: Timer) => void | boolean) {
    this.alarm.stop();
    this.notice?.hide();
    this.lastDisplay = '';
    const completed = action(this.timer);
    if (completed && this.timer.expired) this.finish();
    else this.save();
    this.schedule();
    this.render();
  }

  toggle() {
    void this.alarm.unlock();
    this.change(timer => timer.toggle());
  }

  savePreferences() {
    if (!this.prefs.volume || !this.prefs.ringDuration) this.alarm.stop();
    this.save();
    this.render();
  }
}
