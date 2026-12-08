const { execFile } = require("node:child_process");

function runTool(path, args, signal) {
  return new Promise((resolve, reject) => {
    execFile(path, args, { signal, timeout: 2500, maxBuffer: 64 * 1024 }, (error, stdout, stderr) => {
      if (error) reject(new Error(stderr.trim() || error.message));
      else resolve(stdout.trim());
    });
  });
}
function sourceKind(id, settings) {
  if (!id) return "unknown";
  if (id === settings.switchToEnglish) return "en";
  if (/^com\.apple\.keylayout\.|Kotoeri|Japanese|Korean|Hangul/i.test(id)) return "unknown";
  if (
    id === settings.switchToPrevious ||
    /(?:SCIM|TCIM|pinyin|wetype|shuangpin|wubixing|Sogou|inputmethod\.SC[.])/i.test(id)
  )
    return "zh";
  return "unknown";
}
class InputSources {
  constructor(settings, notify, changed, run = runTool) {
    this.settings = settings;
    this.notify = notify;
    this.changed = changed;
    this.run = run;
    this.serial = Promise.resolve();
  }
  async read(signal) {
    const source = await this.run(this.settings.imeSelectorPath, [], signal);
    if (!source) throw new Error("未获取到输入源 ID");
    return source;
  }
  remember(source) {
    if (sourceKind(source, this.settings) === "zh") this.lastChinese = source;
    this.changed(source);
  }
  cancel(owner, allowFinishingSwitch = false) {
    if (!this.pending || (owner && this.pending.owner !== owner)) return;
    const job = this.pending;
    this.pending = null;
    job.valid = () => false;
    // macism activates a temporary native window *after* selecting a CJK
    // source. Let it finish restoring focus if that is what caused the blur.
    if (
      allowFinishingSwitch &&
      job.switching &&
      job.target !== this.settings.switchToEnglish &&
      /(?:^|\/)macism$/.test(this.settings.imeSelectorPath)
    ) {
      this.read().then(
        (source) => {
          if (source !== job.target) job.controller.abort();
        },
        () => job.controller.abort(),
      );
    } else job.controller.abort();
  }
  request(owner, target, valid, observed) {
    if (!target || !valid()) return Promise.resolve();
    if (this.pending?.owner === owner && this.pending.target === target) {
      this.pending.valid = valid;
      return this.serial;
    }
    const behindOther = !!this.pending || !!this.running;
    this.cancel();
    const job = { owner, target, valid, controller: new AbortController() };
    const signal = job.controller.signal;
    this.pending = job;
    this.serial = this.serial
      .then(async () => {
        if (signal.aborted || !job.valid()) return;
        this.running = job;
        const current = !behindOther && observed ? observed : await this.read(signal);
        if (signal.aborted || !job.valid()) return;
        this.remember(current);
        if (current !== target) {
          job.switching = true;
          await this.run(this.settings.imeSelectorPath, [target], signal);
          if (!signal.aborted && job.valid() && (await this.read(signal)) !== target)
            throw new Error("系统未切到 " + target);
        }
        if (!signal.aborted && job.valid()) {
          this.remember(target);
          return target;
        }
      })
      .catch((error) => {
        if (!signal.aborted && job.valid()) this.notify(error.message);
      })
      .finally(() => {
        if (this.pending === job) this.pending = null;
        if (this.running === job) this.running = null;
      });
    return this.serial;
  }
  target(action, source) {
    if (action === "switchToEnglish") return this.settings.switchToEnglish;
    if (action === "switchToBody") return this.settings.switchToPrevious;
    if (action === "switchToChinese")
      return sourceKind(source, this.settings) === "zh"
        ? source
        : this.lastChinese || this.settings.switchToPrevious;
    return action?.switchToSource;
  }
}
module.exports = { InputSources, sourceKind };
