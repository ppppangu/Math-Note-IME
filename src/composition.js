// One record per focused editor. A key without a completed, anchored CM write is never a commit.
class Composition {
  constructor(from, environment) {
    this.from = this.to = from;
    this.environment = environment;
    this.written = false;
    this.enter = false;
    this.ended = false;
    this.finalText = "";
  }
  key(event) {
    if (this.ended) return false;
    this.enter =
      !event.repeat &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      (event.key === "Enter" || ["Enter", "NumpadEnter"].includes(event.code));
    return !["Escape", "Tab", "ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key);
  }
  observeInput(type, text) {
    if (
      ["insertCompositionText", "insertFromComposition", "insertText"].includes(type) &&
      typeof text === "string"
    ) {
      this.inputText = text;
      return true;
    }
    return false;
  }
  write(ranges, doc, head, composingEdit) {
    if (this.adopted || !ranges.length || ranges.some((r) => r.fromA < this.from || r.toA > this.to))
      return false;
    const end = this.to + ranges.reduce((delta, r) => delta + r.toB - r.fromB - (r.toA - r.fromA), 0);
    const value = doc.sliceString(this.from, end);
    if (composingEdit && head === end && value === this.inputText) {
      this.to = end;
      this.written = true;
      return true;
    }
    // Another snippet provider can replace this exact span before compositionend.
    if (
      this.enter &&
      this.written &&
      value.startsWith("$") &&
      /\$[ \t]*$/.test(value) &&
      head > this.from &&
      head < end &&
      value.slice(head - this.from).includes("$")
    ) {
      this.adopted = { head, value };
      this.to = end;
      return true;
    }
    return false;
  }
  end(data) {
    if (this.ended) return this.finalText === data;
    if (!this.enter || typeof data !== "string" || !data.length) return false;
    this.ended = true;
    this.finalText = data;
    return true;
  }
  result(doc, head) {
    if (!this.ended || !this.written || this.inputText !== this.finalText) return null;
    if (this.adopted) {
      if (head !== this.adopted.head || doc.sliceString(this.from, this.to) !== this.adopted.value)
        return null;
      return { text: this.finalText, from: this.from, to: this.to, adopted: true };
    }
    if (head !== this.to || doc.sliceString(this.from, this.to) !== this.finalText) return null;
    return { text: this.finalText, from: this.from, to: this.to, adopted: false };
  }
}
module.exports = { Composition };
