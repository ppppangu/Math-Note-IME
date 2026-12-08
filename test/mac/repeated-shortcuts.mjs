import assert from "node:assert/strict";

// Re-type each word in the reported note. Surrounding, previously written words must survive byte-for-byte.
export async function checkRepeatedShortcuts(setNote, typeWord, readNote, label) {
  const lines = ["$xy$", "${}{}$ ", "$$", "mk", "$$", "mk", "dm", "mk", "mk dm"];
  const note = lines.join("\n");
  const cases = [
    [4, 0, "mk", "mk", 2],
    [6, 0, "mk", "${}{}$", 3],
    [7, 0, "dm", "$$\n\n$$", 3],
    [8, 0, "mk", "${}{}$", 3],
    [9, 0, "mk", "${}{}$", 3],
    [9, 3, "dm", "\n$$\n\n$$", 4],
  ];
  for (const [line, column, word, replacement, offset] of cases) {
    const start = lines.slice(0, line - 1).join("\n").length + 1 + column;
    const left = note.slice(0, start),
      right = note.slice(start + word.length);
    await setNote(left + right, start);
    await typeWord(word);
    const actual = await readNote();
    assert.deepEqual(
      actual,
      [left + replacement + right, start + offset],
      label + " · line " + line + ", column " + column,
    );
    console.log(JSON.stringify({ label, line, column, word, replacement, head: actual[1] }));
  }
}
