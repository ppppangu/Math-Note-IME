const { actionName } = require("./rules");

function editFor(action, span, ctx) {
  const from = span.from,
    to = span.to;
  switch (actionName(action)) {
    case "insertInlineMath":
      return { from, to, insert: "$$", head: from + 1 };
    case "insertSuiteInline":
      return { from, to, insert: "${}{}$", head: from + 3 };
    case "insertSuiteBlock":
    case "insertBlockMath": {
      const lead = ctx.before.trim() ? "\n" : "";
      return {
        from,
        to: action === "insertSuiteBlock" ? to : to + ctx.after.length,
        insert: lead + "$$\n\n$$",
        head: from + lead.length + 3,
      };
    }
    case "collapseSpace":
      return { from: to - 1, to, insert: "", head: to - 1 };
    case "insertText":
      return { from, to, insert: action.insertText.text, head: from + action.insertText.cursor };
  }
}
module.exports = { editFor };
