import { t } from './labels.ts';
import type PomodoroPlugin from './main.ts';
import { Alarm, tones, toneOrDefault, type Tone } from './sound.ts';

function dialog(root: HTMLElement, title: string) {
  const box = root.createEl('dialog', { cls: 'pomodoro-dialog', attr: { 'aria-label': title } });
  const head = box.createDiv({ cls: 'pomo-row' });
  head.createEl('strong', { text: title });
  const close = head.createEl('button', { text: '×', cls: 'pomo-icon', attr: { 'aria-label': t('Close', '关闭') } });
  close.onclick = () => box.close();
  box.onclose = () => box.remove();
  box.onkeydown = e => e.stopPropagation();
  return box;
}

export function resetDialog(root: HTMLElement, plugin: PomodoroPlugin) {
  const box = dialog(root, t('Reset timer', '重置番茄钟'));
  box.createEl('p', { text: t('End this session and clear the session count and total focus time? Your settings will stay the same.', '结束本轮并清空专注次数和累计时长？自定义设置会保留。') });
  const actions = box.createDiv({ cls: 'pomo-row' });
  actions.createEl('button', { text: t('Cancel', '取消') }).onclick = () => box.close();
  actions.createEl('button', { cls: 'pomo-primary', text: t('Reset timer', '确认重置') }).onclick = () => {
    plugin.change(timer => timer.reset(Date.now(), true));
    box.close();
  };
  box.showModal();
}

export function settingsDialog(root: HTMLElement, plugin: PomodoroPlugin) {
  const { prefs } = plugin;
  const box = dialog(root, t('Pomodoro settings', '番茄钟设置'));
  const form = box.createEl('form');
  const preview = new Alarm();
  box.addEventListener('close', () => preview.dispose(), { once: true });
  function field(label: string) {
    const row = form.createEl('label', { cls: 'pomo-field' });
    row.createSpan({ text: label });
    return row;
  }
  const labels: Record<Tone, string> = {
    wood: t('Wood block', '木鱼'), chime: t('Wind chimes', '风铃'), piano: t('Piano', '钢琴'),
    drop: t('Water drops', '水滴'), bowl: t('Singing bowl', '颂钵'), digital: t('Digital', '电子音')
  };
  const picker = field(t('Alarm sound', '提示音'));
  picker.addClass('pomo-sound-picker');
  const sound = picker.createEl('select');
  for (const tone of tones) sound.createEl('option', { text: labels[tone], value: tone });
  sound.value = prefs.tone;
  sound.onchange = () => preview.stop();
  const volume = field(t('Alarm volume', '提示音音量')).createEl('input', {
    type: 'range', value: String(prefs.volume), attr: { min: 0, max: 5, step: 1 }
  });
  const ring = field(t('Alarm length (sec)', '响铃时间（秒）')).createEl('input', {
    type: 'number', value: String(prefs.ringDuration), attr: { min: 0, max: 60, step: 1 }
  });
  ring.required = true;
  const records = field(t('Show focus totals', '显示专注记录')).createEl('input', { type: 'checkbox' });
  records.checked = prefs.showRecords;
  form.createEl('p', { text: t('Set volume or alarm length to zero to mute.', '音量或响铃时间设为 0 即静音。') });
  const actions = form.createDiv({ cls: 'pomo-row' });
  const test = actions.createEl('button', { text: t('Test sound', '试听提示音'), type: 'button' });
  test.onclick = () => { void preview.play(toneOrDefault(sound.value), volume.valueAsNumber); };
  const updatePreview = () => {
    test.disabled = volume.valueAsNumber === 0;
    if (test.disabled) preview.stop();
  };
  volume.oninput = updatePreview;
  updatePreview();
  actions.createEl('button', { cls: 'pomo-primary', text: t('Save settings', '保存设置'), type: 'submit' });
  form.onsubmit = e => {
    e.preventDefault();
    prefs.tone = toneOrDefault(sound.value);
    prefs.volume = volume.valueAsNumber;
    prefs.ringDuration = ring.valueAsNumber;
    prefs.showRecords = records.checked;
    plugin.savePreferences();
    box.close();
  };
  box.showModal();
}
