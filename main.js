// Generated from src/ with npm run build. See LICENSE.
var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// node_modules/json-logic-js/logic.js
var require_logic = __commonJS({
  "node_modules/json-logic-js/logic.js"(exports2, module2) {
    (function(root, factory) {
      if (typeof define === "function" && define.amd) {
        define(factory);
      } else if (typeof exports2 === "object") {
        module2.exports = factory();
      } else {
        root.jsonLogic = factory();
      }
    })(exports2, function() {
      "use strict";
      if (!Array.isArray) {
        Array.isArray = function(arg) {
          return Object.prototype.toString.call(arg) === "[object Array]";
        };
      }
      function arrayUnique(array) {
        var a = [];
        for (var i = 0, l = array.length; i < l; i++) {
          if (a.indexOf(array[i]) === -1) {
            a.push(array[i]);
          }
        }
        return a;
      }
      var jsonLogic = {};
      var operations = {
        "==": function(a, b) {
          return a == b;
        },
        "===": function(a, b) {
          return a === b;
        },
        "!=": function(a, b) {
          return a != b;
        },
        "!==": function(a, b) {
          return a !== b;
        },
        ">": function(a, b) {
          return a > b;
        },
        ">=": function(a, b) {
          return a >= b;
        },
        "<": function(a, b, c) {
          return c === void 0 ? a < b : a < b && b < c;
        },
        "<=": function(a, b, c) {
          return c === void 0 ? a <= b : a <= b && b <= c;
        },
        "!!": function(a) {
          return jsonLogic.truthy(a);
        },
        "!": function(a) {
          return !jsonLogic.truthy(a);
        },
        "%": function(a, b) {
          return a % b;
        },
        "log": function(a) {
          console.log(a);
          return a;
        },
        "in": function(a, b) {
          if (!b || typeof b.indexOf === "undefined") return false;
          return b.indexOf(a) !== -1;
        },
        "cat": function() {
          return Array.prototype.join.call(arguments, "");
        },
        "substr": function(source, start, end) {
          if (end < 0) {
            var temp = String(source).substr(start);
            return temp.substr(0, temp.length + end);
          }
          return String(source).substr(start, end);
        },
        "+": function() {
          return Array.prototype.reduce.call(arguments, function(a, b) {
            return parseFloat(a, 10) + parseFloat(b, 10);
          }, 0);
        },
        "*": function() {
          return Array.prototype.reduce.call(arguments, function(a, b) {
            return parseFloat(a, 10) * parseFloat(b, 10);
          });
        },
        "-": function(a, b) {
          if (b === void 0) {
            return -a;
          } else {
            return a - b;
          }
        },
        "/": function(a, b) {
          return a / b;
        },
        "min": function() {
          return Math.min.apply(this, arguments);
        },
        "max": function() {
          return Math.max.apply(this, arguments);
        },
        "merge": function() {
          return Array.prototype.reduce.call(arguments, function(a, b) {
            return a.concat(b);
          }, []);
        },
        "var": function(a, b) {
          var not_found = b === void 0 ? null : b;
          var data = this;
          if (typeof a === "undefined" || a === "" || a === null) {
            return data;
          }
          var sub_props = String(a).split(".");
          for (var i = 0; i < sub_props.length; i++) {
            if (data === null || data === void 0) {
              return not_found;
            }
            data = data[sub_props[i]];
            if (data === void 0) {
              return not_found;
            }
          }
          return data;
        },
        "missing": function() {
          var missing = [];
          var keys = Array.isArray(arguments[0]) ? arguments[0] : arguments;
          for (var i = 0; i < keys.length; i++) {
            var key = keys[i];
            var value = jsonLogic.apply({ "var": key }, this);
            if (value === null || value === "") {
              missing.push(key);
            }
          }
          return missing;
        },
        "missing_some": function(need_count, options) {
          var are_missing = jsonLogic.apply({ "missing": options }, this);
          if (options.length - are_missing.length >= need_count) {
            return [];
          } else {
            return are_missing;
          }
        }
      };
      jsonLogic.is_logic = function(logic) {
        return typeof logic === "object" && // An object
        logic !== null && // but not null
        !Array.isArray(logic) && // and not an array
        Object.keys(logic).length === 1;
      };
      jsonLogic.truthy = function(value) {
        if (Array.isArray(value) && value.length === 0) {
          return false;
        }
        return !!value;
      };
      jsonLogic.get_operator = function(logic) {
        return Object.keys(logic)[0];
      };
      jsonLogic.get_values = function(logic) {
        return logic[jsonLogic.get_operator(logic)];
      };
      jsonLogic.apply = function(logic, data) {
        if (Array.isArray(logic)) {
          return logic.map(function(l) {
            return jsonLogic.apply(l, data);
          });
        }
        if (!jsonLogic.is_logic(logic)) {
          return logic;
        }
        var op = jsonLogic.get_operator(logic);
        var values = logic[op];
        var i;
        var current;
        var scopedLogic;
        var scopedData;
        var initial;
        if (!Array.isArray(values)) {
          values = [values];
        }
        if (op === "if" || op == "?:") {
          for (i = 0; i < values.length - 1; i += 2) {
            if (jsonLogic.truthy(jsonLogic.apply(values[i], data))) {
              return jsonLogic.apply(values[i + 1], data);
            }
          }
          if (values.length === i + 1) {
            return jsonLogic.apply(values[i], data);
          }
          return null;
        } else if (op === "and") {
          for (i = 0; i < values.length; i += 1) {
            current = jsonLogic.apply(values[i], data);
            if (!jsonLogic.truthy(current)) {
              return current;
            }
          }
          return current;
        } else if (op === "or") {
          for (i = 0; i < values.length; i += 1) {
            current = jsonLogic.apply(values[i], data);
            if (jsonLogic.truthy(current)) {
              return current;
            }
          }
          return current;
        } else if (op === "filter") {
          scopedData = jsonLogic.apply(values[0], data);
          scopedLogic = values[1];
          if (!Array.isArray(scopedData)) {
            return [];
          }
          return scopedData.filter(function(datum) {
            return jsonLogic.truthy(jsonLogic.apply(scopedLogic, datum));
          });
        } else if (op === "map") {
          scopedData = jsonLogic.apply(values[0], data);
          scopedLogic = values[1];
          if (!Array.isArray(scopedData)) {
            return [];
          }
          return scopedData.map(function(datum) {
            return jsonLogic.apply(scopedLogic, datum);
          });
        } else if (op === "reduce") {
          scopedData = jsonLogic.apply(values[0], data);
          scopedLogic = values[1];
          initial = typeof values[2] !== "undefined" ? jsonLogic.apply(values[2], data) : null;
          if (!Array.isArray(scopedData)) {
            return initial;
          }
          return scopedData.reduce(
            function(accumulator, current2) {
              return jsonLogic.apply(
                scopedLogic,
                { current: current2, accumulator }
              );
            },
            initial
          );
        } else if (op === "all") {
          scopedData = jsonLogic.apply(values[0], data);
          scopedLogic = values[1];
          if (!Array.isArray(scopedData) || !scopedData.length) {
            return false;
          }
          for (i = 0; i < scopedData.length; i += 1) {
            if (!jsonLogic.truthy(jsonLogic.apply(scopedLogic, scopedData[i]))) {
              return false;
            }
          }
          return true;
        } else if (op === "none") {
          scopedData = jsonLogic.apply(values[0], data);
          scopedLogic = values[1];
          if (!Array.isArray(scopedData) || !scopedData.length) {
            return true;
          }
          for (i = 0; i < scopedData.length; i += 1) {
            if (jsonLogic.truthy(jsonLogic.apply(scopedLogic, scopedData[i]))) {
              return false;
            }
          }
          return true;
        } else if (op === "some") {
          scopedData = jsonLogic.apply(values[0], data);
          scopedLogic = values[1];
          if (!Array.isArray(scopedData) || !scopedData.length) {
            return false;
          }
          for (i = 0; i < scopedData.length; i += 1) {
            if (jsonLogic.truthy(jsonLogic.apply(scopedLogic, scopedData[i]))) {
              return true;
            }
          }
          return false;
        }
        values = values.map(function(val) {
          return jsonLogic.apply(val, data);
        });
        if (operations.hasOwnProperty(op) && typeof operations[op] === "function") {
          return operations[op].apply(data, values);
        } else if (op.indexOf(".") > 0) {
          var sub_ops = String(op).split(".");
          var operation = operations;
          for (i = 0; i < sub_ops.length; i++) {
            if (!operation.hasOwnProperty(sub_ops[i])) {
              throw new Error("Unrecognized operation " + op + " (failed at " + sub_ops.slice(0, i + 1).join(".") + ")");
            }
            operation = operation[sub_ops[i]];
          }
          return operation.apply(data, values);
        }
        throw new Error("Unrecognized operation " + op);
      };
      jsonLogic.uses_data = function(logic) {
        var collection = [];
        if (jsonLogic.is_logic(logic)) {
          var op = jsonLogic.get_operator(logic);
          var values = logic[op];
          if (!Array.isArray(values)) {
            values = [values];
          }
          if (op === "var") {
            collection.push(values[0]);
          } else {
            values.forEach(function(val) {
              collection.push.apply(collection, jsonLogic.uses_data(val));
            });
          }
        }
        return arrayUnique(collection);
      };
      jsonLogic.add_operation = function(name, code) {
        operations[name] = code;
      };
      jsonLogic.rm_operation = function(name) {
        delete operations[name];
      };
      jsonLogic.rule_like = function(rule, pattern) {
        if (pattern === rule) {
          return true;
        }
        if (pattern === "@") {
          return true;
        }
        if (pattern === "number") {
          return typeof rule === "number";
        }
        if (pattern === "string") {
          return typeof rule === "string";
        }
        if (pattern === "array") {
          return Array.isArray(rule) && !jsonLogic.is_logic(rule);
        }
        if (jsonLogic.is_logic(pattern)) {
          if (jsonLogic.is_logic(rule)) {
            var pattern_op = jsonLogic.get_operator(pattern);
            var rule_op = jsonLogic.get_operator(rule);
            if (pattern_op === "@" || pattern_op === rule_op) {
              return jsonLogic.rule_like(
                jsonLogic.get_values(rule, false),
                jsonLogic.get_values(pattern, false)
              );
            }
          }
          return false;
        }
        if (Array.isArray(pattern)) {
          if (Array.isArray(rule)) {
            if (pattern.length !== rule.length) {
              return false;
            }
            for (var i = 0; i < pattern.length; i += 1) {
              if (!jsonLogic.rule_like(rule[i], pattern[i])) {
                return false;
              }
            }
            return true;
          } else {
            return false;
          }
        }
        return false;
      };
      return jsonLogic;
    });
  }
});

// src/rules.js
var require_rules = __commonJS({
  "src/rules.js"(exports2, module2) {
    var logic = require_logic();
    var EVENTS = {
      imeCommit: "\u8F93\u5165\u6CD5\u6309\u56DE\u8F66\u63D0\u4EA4",
      textInput: "\u76F4\u63A5\u952E\u5165\u6587\u5B57",
      directSequence: "\u82F1\u6587\u8FDE\u7EED\u952E\u5165\u89E6\u53D1\u8BCD",
      cursorMove: "\u5149\u6807\u6216\u5DE6\u4FA7\u5B57\u7B26\u53D8\u5316",
      enterScope: "\u8FDB\u5165\u8BED\u6CD5\u8303\u56F4",
      leaveScope: "\u79BB\u5F00\u8BED\u6CD5\u8303\u56F4"
    };
    var REGIONS2 = {
      prose: "\u6B63\u6587",
      math: "\u516C\u5F0F",
      comment: "\u6CE8\u91CA",
      string: "\u5B57\u7B26\u4E32",
      code: "\u4EE3\u7801",
      properties: "\u5C5E\u6027",
      unknown: "\u672A\u77E5"
    };
    var FIELDS = {
      ime: "\u8F93\u5165\u6CD5\u7C7B\u522B\uFF08zh / en / unknown\uFF09",
      source: "\u8F93\u5165\u6E90 ID",
      commitKey: "\u63D0\u4EA4\u952E",
      text: "\u672C\u6B21\u5B8C\u6574\u6587\u5B57",
      region: "\u5F53\u524D\u533A\u57DF",
      previousRegion: "\u539F\u533A\u57DF",
      before: "\u624B\u52BF\u524D\u7684\u884C\u5185\u6587\u5B57",
      linePrefix: "\u5149\u6807\u524D\u7684\u884C\u5185\u6587\u5B57",
      leftChar: "\u5149\u6807\u5DE6\u4FA7\u5B57\u7B26",
      charClass: "\u5DE6\u4FA7\u5B57\u7B26\u7C7B\u522B\uFF08han / latin1 / other / empty\uFF09",
      lineHasHan: "\u672C\u884C\u524D\u9762\u6709\u6C49\u5B57",
      hanSpace: "\u521A\u5728\u6C49\u5B57\u540E\u8F93\u5165\u534A\u89D2\u7A7A\u683C",
      latinDoubleSpace: "Latin-1 \u5B57\u7B26\u540E\u8F93\u5165\u7B2C\u4E8C\u4E2A\u7A7A\u683C",
      intervalReady: "\u5DF2\u5230\u5B57\u7B26\u68C0\u6D4B\u95F4\u9694",
      scopes: "\u5F53\u524D\u8BED\u6CD5\u8303\u56F4",
      enteredScopes: "\u521A\u8FDB\u5165\u7684\u8303\u56F4",
      leftScopes: "\u521A\u79BB\u5F00\u7684\u8303\u56F4",
      path: "\u5E93\u5185\u7B14\u8BB0\u8DEF\u5F84"
    };
    var ACTIONS = {
      insertInlineMath: "\u63D2\u5165\u884C\u5185\u516C\u5F0F",
      insertBlockMath: "\u63D2\u5165\u5757\u516C\u5F0F",
      insertSuiteInline: "LaTeX Suite \u884C\u5185\u516C\u5F0F",
      insertSuiteBlock: "LaTeX Suite \u5757\u516C\u5F0F",
      collapseSpace: "\u6536\u6210\u4E00\u4E2A\u7A7A\u683C",
      insertText: "\u63D2\u5165\u81EA\u5B9A\u4E49\u6587\u5B57",
      switchToEnglish: "\u5207\u82F1\u6587",
      switchToBody: "\u56DE\u6B63\u6587\u8F93\u5165\u6CD5",
      switchToChinese: "\u5207\u4E2D\u6587",
      switchToSource: "\u5207\u6307\u5B9A\u8F93\u5165\u6E90",
      keep: "\u4FDD\u6301\u5F53\u524D\u8F93\u5165\u6CD5"
    };
    var OPS = {
      "===": "\u7B49\u4E8E",
      "!==": "\u4E0D\u7B49\u4E8E",
      in: "\u5305\u542B\u4E8E",
      startsWith: "\u5F00\u5934\u662F",
      endsWith: "\u7ED3\u5C3E\u662F",
      scopePrefix: "\u5339\u914D\u8303\u56F4\u524D\u7F00"
    };
    var BOOL_FIELDS = /* @__PURE__ */ new Set(["lineHasHan", "hanSpace", "latinDoubleSpace", "intervalReady"]);
    var SCOPE_FIELDS = /* @__PURE__ */ new Set(["scopes", "enteredScopes", "leftScopes"]);
    var EDITS = /* @__PURE__ */ new Set([
      "insertInlineMath",
      "insertBlockMath",
      "insertSuiteInline",
      "insertSuiteBlock",
      "collapseSpace",
      "insertText"
    ]);
    var actionName = (action) => typeof action === "string" ? action : Object.keys(action)[0];
    var eq = (field, value) => ({ "===": [{ var: field }, value] });
    var prefix = (field, value) => ({ scopePrefix: [{ var: field }, value] });
    var splitList = (value) => value.split(/[,\n，]/).map((s) => s.trim()).filter(Boolean);
    function scopeMatches(value, prefixes) {
      if (!value || typeof prefixes !== "string") return false;
      const has = (scopes, p) => scopes.some((s) => s.startsWith(p));
      if (Array.isArray(value)) return splitList(prefixes).some((p) => has(value, p));
      return splitList(prefixes).some((p) => has(value.now, p) && !has(value.was, p));
    }
    logic.add_operation("scopePrefix", scopeMatches);
    logic.add_operation("startsWith", (text, part) => typeof text === "string" && text.startsWith(part));
    logic.add_operation("endsWith", (text, part) => typeof text === "string" && text.endsWith(part));
    function invalid(path, why) {
      throw new Error(path + " \xB7 " + why);
    }
    function singleKey(obj) {
      return obj && typeof obj === "object" && !Array.isArray(obj) && Object.keys(obj).length === 1 ? Object.keys(obj)[0] : null;
    }
    function checkCondition(expr, path) {
      if (typeof expr === "boolean") return;
      const op = singleKey(expr);
      if (!op) invalid(path, "\u8BF7\u9009\u62E9\u6761\u4EF6\u8FD0\u7B97\u7B26");
      const args = expr[op];
      if (op === "and" || op === "or" || op === "!") {
        if (!Array.isArray(args) || !args.length || op === "!" && args.length !== 1)
          invalid(path + "." + op, "\u6761\u4EF6\u6570\u91CF\u65E0\u6548");
        args.forEach((child, i) => checkCondition(child, path + "." + op + "[" + i + "]"));
        return;
      }
      if (!Object.hasOwn(OPS, op)) invalid(path, "\u672A\u77E5\u6761\u4EF6 " + op);
      if (!Array.isArray(args) || args.length !== 2) invalid(path + "." + op, "\u9700\u8981\u5B57\u6BB5\u548C\u6BD4\u8F83\u503C");
      const [v, literal] = args;
      if (singleKey(v) !== "var" || typeof v.var !== "string" || !Object.hasOwn(FIELDS, v.var))
        invalid(path + "." + op + "[0].var", "\u672A\u77E5\u5B57\u6BB5");
      if (SCOPE_FIELDS.has(v.var) !== (op === "scopePrefix")) invalid(path, "\u8BED\u6CD5\u8303\u56F4\u8BF7\u4F7F\u7528 scopePrefix");
      const type = BOOL_FIELDS.has(v.var) ? "boolean" : "string";
      if (typeof literal !== type || type === "boolean" && !["===", "!=="].includes(op))
        invalid(path + "." + op + "[1]", "\u9700\u8981" + (type === "boolean" ? "\u5E03\u5C14\u503C" : "\u6587\u5B57"));
    }
    function validateRule(spec) {
      if (!spec || typeof spec !== "object" || Array.isArray(spec)) invalid("rule", "\u9700\u8981 JSON \u5BF9\u8C61");
      for (const k of Object.keys(spec)) if (!["on", "when", "then"].includes(k)) invalid(k, "\u672A\u77E5\u5B57\u6BB5");
      if (typeof spec.on !== "string" || !Object.hasOwn(EVENTS, spec.on)) invalid("on", "\u672A\u77E5\u4E8B\u4EF6");
      checkCondition(spec.when, "when");
      if (spec.on === "directSequence" && !/^[!-~]+$/.test(literalTrigger(spec.when) || "")) {
        invalid("when", "\u82F1\u6587\u7247\u6BB5\u9700\u8981\u4E00\u4E2A\u975E\u7A7A\u7684\u300C\u672C\u6B21\u5B8C\u6574\u6587\u5B57\u7B49\u4E8E\u89E6\u53D1\u8BCD\u300D\u6761\u4EF6");
      }
      if (!Array.isArray(spec.then) || !spec.then.length) invalid("then", "\u81F3\u5C11\u9700\u8981\u4E00\u4E2A\u52A8\u4F5C");
      let edit = false, destination = false;
      spec.then.forEach((action, i) => {
        const path = "then[" + i + "]";
        const key = typeof action === "string" ? action : singleKey(action);
        if (!key || !Object.hasOwn(ACTIONS, key)) invalid(path, "\u672A\u77E5\u52A8\u4F5C");
        if (key === "insertText") {
          const arg = action[key];
          if (!arg || typeof arg.text !== "string" || !Number.isInteger(arg.cursor) || arg.cursor < 0 || arg.cursor > arg.text.length || Object.keys(arg).some((k) => k !== "text" && k !== "cursor"))
            invalid(path + ".insertText", "\u8BF7\u586B\u5199\u6587\u5B57\u548C\u6709\u6548\u7684\u5149\u6807\u504F\u79FB");
        } else if (key === "switchToSource") {
          if (typeof action[key] !== "string" || !action[key].trim())
            invalid(path + ".switchToSource", "\u8BF7\u586B\u5199\u8F93\u5165\u6E90 ID");
        } else if (typeof action !== "string") invalid(path, "\u6B64\u52A8\u4F5C\u65E0\u9700\u53C2\u6570");
        if (EDITS.has(key)) {
          if (edit || destination || !["imeCommit", "textInput", "directSequence"].includes(spec.on))
            invalid(path, "\u7F16\u8F91\u52A8\u4F5C\u987B\u7531\u6587\u5B57\u4E8B\u4EF6\u89E6\u53D1\uFF0C\u4E14\u4F4D\u4E8E\u5207\u6362\u4E4B\u524D");
          edit = true;
        } else {
          if (destination || key === "keep" && spec.then.length !== 1)
            invalid(path, "\u8BF7\u9009\u62E9\u4E00\u4E2A\u8F93\u5165\u6E90\uFF0C\u6216\u5355\u72EC\u4FDD\u6301\u5F53\u524D\u8F93\u5165\u6CD5");
          destination = true;
        }
      });
      return spec;
    }
    function formulaSpec(word = "mk", block = false) {
      return {
        on: "imeCommit",
        when: { and: [eq("ime", "zh"), eq("commitKey", "Enter"), eq("region", "prose"), eq("text", word)] },
        then: [block ? "insertBlockMath" : "insertInlineMath", "switchToEnglish"]
      };
    }
    var scopeFields = ["folders", "notes", "tags", "excludeFolders", "excludeNotes", "excludeTags"];
    var emptyScope = () => Object.fromEntries(scopeFields.map((k) => [k, []]));
    function group(id, name, rules = []) {
      return { id, name, enabled: true, scope: emptyScope(), rules };
    }
    function rule(id, name, spec, enabled = true) {
      return { id, name, enabled, spec };
    }
    function literalTrigger(when) {
      if (!when || typeof when !== "object") return void 0;
      if (when["==="]?.[0]?.var === "text") return when["==="][1];
      return (when.and || []).map(literalTrigger).find((v) => v !== void 0);
    }
    function englishPresets() {
      const entry = (id, name, word, action) => rule(id, name, {
        on: "directSequence",
        when: { and: [eq("region", "prose"), eq("text", word)] },
        then: [action]
      });
      return [
        entry("english-inline", "\u82F1\u6587\u884C\u5185\u516C\u5F0F", "mk", "insertSuiteInline"),
        entry("english-block", "\u82F1\u6587\u5757\u516C\u5F0F", "dm", "insertSuiteBlock")
      ];
    }
    function defaults() {
      const scopeRule = (id, name, on, scopes, target) => rule(id, name, {
        on,
        when: prefix(on === "enterScope" ? "enteredScopes" : "leftScopes", scopes),
        then: [target]
      });
      return {
        schemaVersion: 2,
        switchToEnglish: "com.apple.keylayout.ABC",
        switchToPrevious: "com.tencent.inputmethod.wetype.pinyin",
        imeSelectorPath: "/opt/homebrew/bin/macism",
        options: {
          interval: 2e3,
          englishLimit: 100,
          pauseEnglish: false,
          pauseMarker: true,
          pauseVim: true,
          warnPaused: true,
          showSource: false
        },
        tree: {
          custom: { enabled: true, groups: [] },
          builtin: {
            enabled: true,
            groups: [
              group("formula", "\u516C\u5F0F\u5FEB\u6377\u8F93\u5165", [
                rule("mk", "\u4E2D\u6587\u884C\u5185\u516C\u5F0F", formulaSpec()),
                rule("dm", "\u4E2D\u6587\u5757\u516C\u5F0F", formulaSpec("dm", true)),
                ...englishPresets()
              ]),
              group("position", "\u6309\u5149\u6807\u4F4D\u7F6E\u5207\u6362", [
                scopeRule("enterMath", "\u8FDB\u5165\u516C\u5F0F", "enterScope", "math", "switchToEnglish"),
                scopeRule("enterComment", "\u8FDB\u5165\u6CE8\u91CA", "enterScope", "comment", "switchToChinese"),
                scopeRule("leaveMath", "\u79BB\u5F00\u516C\u5F0F", "leaveScope", "math", "switchToBody"),
                scopeRule("leaveComment", "\u79BB\u5F00\u6CE8\u91CA\u6216\u5B57\u7B26\u4E32", "leaveScope", "comment,string", "switchToEnglish")
              ]),
              group("mixed", "\u4E2D\u82F1\u6DF7\u6392", [
                rule("han", "\u5149\u6807\u7D27\u8DDF\u6C49\u5B57", {
                  on: "cursorMove",
                  when: { and: [eq("region", "prose"), eq("charClass", "han"), eq("intervalReady", true)] },
                  then: ["switchToChinese"]
                }),
                rule("space", "\u6C49\u5B57\u540E\u624B\u6253\u7A7A\u683C", {
                  on: "textInput",
                  when: { and: [eq("region", "prose"), eq("hanSpace", true)] },
                  then: ["switchToEnglish"]
                }),
                rule("double", "\u82F1\u6587\u540E\u53CC\u7A7A\u683C", {
                  on: "textInput",
                  when: {
                    and: [
                      eq("region", "prose"),
                      eq("ime", "en"),
                      eq("latinDoubleSpace", true),
                      eq("lineHasHan", true)
                    ]
                  },
                  then: ["collapseSpace", "switchToChinese"]
                })
              ])
            ]
          }
        }
      };
    }
    function loadSettings2(data = {}) {
      const fresh = defaults();
      for (const k of ["switchToEnglish", "switchToPrevious", "imeSelectorPath"])
        if (typeof data?.[k] === "string") fresh[k] = data[k];
      Object.assign(fresh.options, data?.options);
      if (data?.tree?.custom && data?.tree?.builtin) {
        fresh.tree = JSON.parse(JSON.stringify(data.tree));
        if ((data.schemaVersion || 1) < 2) {
          const formulas = fresh.tree.builtin.groups.find((g) => g.id === "formula");
          if (formulas)
            for (const entry of englishPresets()) {
              if (!formulas.rules.some((r) => r.id === entry.id)) formulas.rules.push(entry);
            }
          if (data.options?.englishLimit !== void 0) {
            const limit = data.options.englishLimit;
            fresh.options.pauseEnglish = data.options.pauseEnglish ?? (limit >= 0 && limit !== 100);
          }
        }
      }
      return fresh;
    }
    function scopeAllows(scope, file) {
      const path = file.path, tags = file.tags || [];
      const trim = (s) => s.replace(/^\/+|\/+$/g, "");
      const folder = (s) => !trim(s) || path.startsWith(trim(s) + "/");
      const note = (s) => path === trim(s);
      const tag = (s) => tags.some(
        (t) => t.replace(/^#/, "") === s.replace(/^#/, "") || t.replace(/^#/, "").startsWith(s.replace(/^#/, "") + "/")
      );
      return [
        [scope.folders, scope.excludeFolders, folder],
        [scope.notes, scope.excludeNotes, note],
        [scope.tags, scope.excludeTags, tag]
      ].every(
        ([include, exclude, matches]) => !exclude.some(matches) && (!include.length || include.some(matches))
      );
    }
    function pauseReason(facts, options, vim) {
      if (options.pauseMarker && facts.markers > 0) return "\u6587\u4EF6\u542B DISABLE_SMART_IME";
      if (options.pauseEnglish && options.englishLimit >= 0 && !facts.nonLatin && facts.chars > options.englishLimit)
        return "\u7EAF\u82F1\u6587\u7B14\u8BB0\u8D85\u8FC7 " + options.englishLimit + " \u5B57\u7B26";
      if (options.pauseVim && vim === "normal") return "Vim \u666E\u901A\u6A21\u5F0F";
      return "";
    }
    function canEdit(actions, ctx) {
      const block = actions.includes("insertBlockMath") || actions.includes("insertSuiteBlock");
      if (block && (ctx.scopes.some((s) => /^(?:header|heading|table|HyperMD-table|hmd-table)/i.test(s)) || /^ {0,3}#{1,6}[ \t]/.test(ctx.before)))
        return false;
      if (actions.includes("insertSuiteBlock")) {
        const delimiters = "., +-\n	:;!?\\/{}[]()=~$'\"|`<>*^%#@&";
        if (ctx.before && !delimiters.includes(ctx.before.slice(-1)) || !/^[\t ]*$/.test(ctx.after))
          return false;
      }
      if (actions.includes("insertBlockMath")) {
        if (/[\p{Script=Latin}\p{N}_]$/u.test(ctx.before) || !/^[\t ]*$/.test(ctx.after)) return false;
      }
      if (actions.includes("collapseSpace") && !(ctx.text === " " && ctx.latinDoubleSpace && ctx.ime === "en"))
        return false;
      return true;
    }
    var sourceFields = /* @__PURE__ */ new WeakMap();
    function sourceRequirement(spec) {
      if (!sourceFields.has(spec)) {
        const expression = JSON.stringify(spec.when);
        sourceFields.set(
          spec,
          expression.includes('"var":"source"') ? "id" : expression.includes('"var":"ime"') ? "kind" : ""
        );
      }
      return sourceFields.get(spec);
    }
    function decide(settings, events, file, paused, explain = false, resolveSource = false) {
      if (paused) return { reason: paused };
      const commit = events.imeCommit;
      if (commit && (commit.ime !== "zh" || commit.commitKey !== "Enter" || commit.region !== "prose" || !commit.text)) {
        return { reason: "\u9700\u8981\u5728\u6B63\u6587\u7531\u4E2D\u6587\u8F93\u5165\u6CD5\u6309\u56DE\u8F66\u63D0\u4EA4\u5B8C\u6574\u6587\u5B57" };
      }
      let reason = "\u6CA1\u6709\u5339\u914D\u7684\u89C4\u5219", winner;
      const skipped = /* @__PURE__ */ new Set();
      for (const branch of [settings.tree.custom, settings.tree.builtin]) {
        if (!branch.enabled) {
          if (explain) skipped.add((branch === settings.tree.custom ? "\u6211\u7684\u89C4\u5219" : "\u9884\u5B9A\u4E49\u89C4\u5219") + "\u5DF2\u5173\u95ED");
          continue;
        }
        for (const group2 of branch.groups) {
          if (!group2.enabled) {
            if (explain) skipped.add(group2.name + "\u5DF2\u5173\u95ED");
            continue;
          }
          if (!scopeAllows(group2.scope, file)) {
            if (explain) skipped.add(group2.name + " \xB7 \u7B14\u8BB0\u4E0D\u5728\u9002\u7528\u8303\u56F4");
            continue;
          }
          for (const rule2 of group2.rules) {
            let ctx = events[rule2.spec.on];
            if (!ctx) continue;
            if (rule2.spec.on === "directSequence") {
              const word = literalTrigger(rule2.spec.when);
              if (!word || ctx.region !== "prose" || (ctx.directLength ?? ctx.text.length) < word.length || !ctx.linePrefix.endsWith(word))
                continue;
              ctx = { ...ctx, text: word, before: ctx.linePrefix.slice(0, -word.length) };
            }
            if (!rule2.enabled) {
              if (explain && logic.truthy(logic.apply(rule2.spec.when, ctx)))
                skipped.add(group2.name + " / " + rule2.name + "\u5DF2\u5173\u95ED");
              continue;
            }
            if (resolveSource) {
              const need = sourceRequirement(rule2.spec);
              if (need === "id" || need === "kind" && ["en", "zh", "unknown"].some(
                (ime) => logic.truthy(logic.apply(rule2.spec.when, { ...ctx, ime }))
              ))
                return { needsSource: true };
            }
            if (logic.truthy(logic.apply(rule2.spec.when, ctx))) {
              if (!canEdit(rule2.spec.then, ctx)) {
                reason = group2.name + " / " + rule2.name + " \xB7 \u4E0D\u7B26\u5408\u6587\u5B57\u6216\u884C\u5C3E\u8FB9\u754C";
                continue;
              }
              if (!explain) return { group: group2, rule: rule2, ctx };
              if (!winner) winner = { group: group2, rule: rule2, ctx, overridden: [] };
              else winner.overridden.push(group2.name + " / " + rule2.name);
            }
          }
        }
      }
      return winner || { reason: [reason, ...skipped].join("\n") };
    }
    function cursorEvents(ctx, typed) {
      const events = { cursorMove: ctx };
      if (typed) events.textInput = ctx;
      const { now, was } = ctx.enteredScopes;
      if (now.some((s) => !was.includes(s))) events.enterScope = ctx;
      if (was.some((s) => !now.includes(s))) events.leaveScope = ctx;
      return events;
    }
    var HAN = /\p{Script=Han}/u;
    function context({
      linePrefix = "",
      before = linePrefix,
      after = "",
      text = "",
      region = "prose",
      previousRegion = region,
      scopes = [region],
      oldScopes = scopes,
      ime = "unknown",
      source = "",
      path = "",
      commitKey = "",
      intervalReady = true
    } = {}) {
      const leftChar = Array.from(linePrefix.slice(-2)).pop() || "";
      return {
        linePrefix,
        before,
        after,
        text,
        region,
        previousRegion,
        ime,
        source,
        path,
        commitKey,
        intervalReady,
        leftChar,
        charClass: !leftChar ? "empty" : HAN.test(leftChar) ? "han" : leftChar.charCodeAt(0) <= 255 ? "latin1" : "other",
        lineHasHan: HAN.test(linePrefix),
        hanSpace: text === " " && /\p{Script=Han}$/u.test(before),
        latinDoubleSpace: text === " " && /[\x00-\xff] $/.test(before),
        scopes,
        enteredScopes: { now: scopes, was: oldScopes },
        leftScopes: { now: oldScopes, was: scopes }
      };
    }
    module2.exports = {
      REGIONS: REGIONS2,
      literalTrigger,
      EVENTS,
      FIELDS,
      ACTIONS,
      OPS,
      BOOL_FIELDS,
      SCOPE_FIELDS,
      EDITS,
      actionName,
      eq,
      validateRule,
      formulaSpec,
      emptyScope,
      scopeFields,
      group,
      rule,
      defaults,
      loadSettings: loadSettings2,
      splitList,
      scopeAllows,
      pauseReason,
      decide,
      context,
      cursorEvents
    };
  }
});

// src/system.js
var require_system = __commonJS({
  "src/system.js"(exports2, module2) {
    var { execFile } = require("node:child_process");
    function runTool(path, args, signal) {
      return new Promise((resolve, reject) => {
        execFile(path, args, { signal, timeout: 2500, maxBuffer: 64 * 1024 }, (error, stdout, stderr) => {
          if (error) reject(new Error(stderr.trim() || error.message));
          else resolve(stdout.trim());
        });
      });
    }
    function sourceKind2(id, settings) {
      if (!id) return "unknown";
      if (id === settings.switchToEnglish) return "en";
      if (/^com\.apple\.keylayout\.|Kotoeri|Japanese|Korean|Hangul/i.test(id)) return "unknown";
      if (id === settings.switchToPrevious || /(?:SCIM|TCIM|pinyin|wetype|shuangpin|wubixing|Sogou|inputmethod\.SC[.])/i.test(id))
        return "zh";
      return "unknown";
    }
    var InputSources2 = class {
      constructor(settings, notify, changed, run = runTool) {
        this.settings = settings;
        this.notify = notify;
        this.changed = changed;
        this.run = run;
        this.serial = Promise.resolve();
      }
      async read(signal) {
        const source = await this.run(this.settings.imeSelectorPath, [], signal);
        if (!source) throw new Error("\u672A\u83B7\u53D6\u5230\u8F93\u5165\u6E90 ID");
        return source;
      }
      remember(source) {
        if (sourceKind2(source, this.settings) === "zh") this.lastChinese = source;
        this.changed(source);
      }
      cancel(owner, allowFinishingSwitch = false) {
        if (!this.pending || owner && this.pending.owner !== owner) return;
        const job = this.pending;
        this.pending = null;
        job.valid = () => false;
        if (allowFinishingSwitch && job.switching && job.target !== this.settings.switchToEnglish && /(?:^|\/)macism$/.test(this.settings.imeSelectorPath)) {
          this.read().then(
            (source) => {
              if (source !== job.target) job.controller.abort();
            },
            () => job.controller.abort()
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
        this.serial = this.serial.then(async () => {
          if (signal.aborted || !job.valid()) return;
          this.running = job;
          const current = !behindOther && observed ? observed : await this.read(signal);
          if (signal.aborted || !job.valid()) return;
          this.remember(current);
          if (current !== target) {
            job.switching = true;
            await this.run(this.settings.imeSelectorPath, [target], signal);
            if (!signal.aborted && job.valid() && await this.read(signal) !== target)
              throw new Error("\u7CFB\u7EDF\u672A\u5207\u5230 " + target);
          }
          if (!signal.aborted && job.valid()) {
            this.remember(target);
            return target;
          }
        }).catch((error) => {
          if (!signal.aborted && job.valid()) this.notify(error.message);
        }).finally(() => {
          if (this.pending === job) this.pending = null;
          if (this.running === job) this.running = null;
        });
        return this.serial;
      }
      target(action, source) {
        if (action === "switchToEnglish") return this.settings.switchToEnglish;
        if (action === "switchToBody") return this.settings.switchToPrevious;
        if (action === "switchToChinese")
          return sourceKind2(source, this.settings) === "zh" ? source : this.lastChinese || this.settings.switchToPrevious;
        return action?.switchToSource;
      }
    };
    module2.exports = { InputSources: InputSources2, sourceKind: sourceKind2 };
  }
});

// src/edit.js
var require_edit = __commonJS({
  "src/edit.js"(exports2, module2) {
    var { actionName } = require_rules();
    function editFor(action, span, ctx) {
      const from = span.from, to = span.to;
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
            head: from + lead.length + 3
          };
        }
        case "collapseSpace":
          return { from: to - 1, to, insert: "", head: to - 1 };
        case "insertText":
          return { from, to, insert: action.insertText.text, head: from + action.insertText.cursor };
      }
    }
    module2.exports = { editFor };
  }
});

// src/composition.js
var require_composition = __commonJS({
  "src/composition.js"(exports2, module2) {
    var Composition = class {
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
        this.enter = !event.repeat && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && (event.key === "Enter" || ["Enter", "NumpadEnter"].includes(event.code));
        return !["Escape", "Tab", "ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key);
      }
      observeInput(type, text) {
        if (["insertCompositionText", "insertFromComposition", "insertText"].includes(type) && typeof text === "string") {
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
        if (this.enter && this.written && value.startsWith("$") && /\$[ \t]*$/.test(value) && head > this.from && head < end && value.slice(head - this.from).includes("$")) {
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
    };
    module2.exports = { Composition };
  }
});

// src/tab.js
var require_tab = __commonJS({
  "src/tab.js"(exports2, module2) {
    var closing = /* @__PURE__ */ new Set([
      ")",
      "]",
      "}",
      "\\}",
      "\\rbrack",
      "\\rbrace",
      "\\rangle",
      "\\rvert",
      "\\rVert",
      "\\rfloor",
      "\\rceil",
      "\\urcorner"
    ]);
    var opening = /* @__PURE__ */ new Set([
      "(",
      "[",
      "{",
      "<",
      "\\lbrack",
      "\\lbrace",
      "\\langle",
      "\\lvert",
      "\\lVert",
      "\\lfloor",
      "\\lceil",
      "\\ulcorner"
    ]);
    var delimiter = /* @__PURE__ */ new Set([
      ...opening,
      ...closing,
      ">",
      "|",
      "/",
      ".",
      "\\{",
      "\\vert",
      "\\Vert",
      "\\|",
      "\\lt",
      "\\gt",
      "\\backslash",
      "\\\\",
      "\\uparrow",
      "\\downarrow",
      "\\Uparrow",
      "\\Downarrow"
    ]);
    var leftCommand = /^(?:\\left|\\(?:big|Big)g?l)$/;
    var rightCommand = /^(?:\\right|\\(?:big|Big)g?r)$/;
    function enteredBracket(text, offset, reverse) {
      const tokens = [...text.matchAll(/\\(?:[a-zA-Z]+|[^\n])|%[^\n]*|[^\s]/g)];
      let previousOpen;
      for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i][0], start = tokens[i].index, end = start + token.length, prior = tokens[i - 1]?.[0];
        if (reverse) {
          if (start >= offset) break;
          if (opening.has(token) && !rightCommand.test(prior || ""))
            previousOpen = leftCommand.test(prior || "") ? tokens[i - 1].index : start;
        } else if (end > offset) {
          if (rightCommand.test(token) && !delimiter.has(tokens[i + 1]?.[0])) return end;
          if (closing.has(token) && !leftCommand.test(prior || "") || rightCommand.test(prior || "") && delimiter.has(token))
            return end;
        }
      }
      return previousOpen;
    }
    function formulaTab(doc, bounds, head, reverse = false) {
      if (!bounds || head <= bounds.start || head >= bounds.end) return null;
      const width = bounds.block ? 2 : 1;
      let from = bounds.start + width, to = bounds.end - width;
      if (!bounds.block && doc.sliceString(from, from + 2) === "{}" && doc.sliceString(to - 2, to) === "{}" && head >= from + 2 && head <= to - 2) {
        from += 2;
        to -= 2;
      }
      const content = doc.sliceString(from, to), offset = Math.max(0, head - from);
      const bracket = enteredBracket(content, offset, reverse);
      if (bracket !== void 0) return { selection: { anchor: from + bracket } };
      if (reverse) return content.slice(0, offset).trim() ? null : { selection: { anchor: bounds.start } };
      const firstLine = doc.lineAt(bounds.start), lastLine = doc.lineAt(bounds.end);
      if (firstLine.number === lastLine.number) return { selection: { anchor: bounds.end } };
      const indent = firstLine.text.match(/^[\t ]*/)[0], changes = [];
      const line = doc.lineAt(head), trimmed = line.text.trimEnd();
      const removed = line.text.length - trimmed.length;
      if (removed && line.number < lastLine.number)
        changes.push({ from: line.from + trimmed.length, to: line.to, insert: "" });
      const adjustment = changes.length ? removed : 0;
      let anchor = lastLine.to + 1 - adjustment;
      if (lastLine.number === doc.lines) {
        changes.push({ from: lastLine.to, insert: "\n" + indent });
        anchor += indent.length;
      } else {
        const next = doc.line(lastLine.number + 1);
        if (!next.text.trim()) {
          if (next.text !== indent) changes.push({ from: next.from, to: next.to, insert: indent });
          anchor += indent.length;
        }
      }
      return { changes, selection: { anchor } };
    }
    module2.exports = { formulaTab };
  }
});

// src/region.js
var require_region = __commonJS({
  "src/region.js"(exports2, module2) {
    var { StateField } = require("@codemirror/state");
    var { ensureSyntaxTree } = require("@codemirror/language");
    var marker = "DISABLE_SMART_IME";
    function countLines(doc, ranges) {
      let markers = 0, nonLatin = 0, last = 0;
      for (const [from, to] of ranges) {
        const first = Math.max(last + 1, doc.lineAt(from).number);
        last = doc.lineAt(to).number;
        if (first > last) continue;
        for (const line of doc.iterLines(first, last + 1)) {
          if (line.includes(marker)) markers++;
          if (/[^\x00-\xff]/.test(line)) nonLatin++;
        }
      }
      return { markers, nonLatin };
    }
    var fileFacts = StateField.define({
      create({ doc }) {
        return { ...countLines(doc, [[0, doc.length]]), chars: doc.length - doc.lines + 1 };
      },
      update(value, tr) {
        if (!tr.docChanged) return value;
        const oldRanges = [], newRanges = [];
        tr.changes.iterChangedRanges((a, b, c, d) => {
          oldRanges.push([a, b]);
          newRanges.push([c, d]);
        });
        const old = countLines(tr.startState.doc, oldRanges), next = countLines(tr.newDoc, newRanges);
        return {
          chars: tr.newDoc.length - tr.newDoc.lines + 1,
          markers: value.markers - old.markers + next.markers,
          nonLatin: value.nonLatin - old.nonLatin + next.nonLatin
        };
      }
    });
    function info(region, names = []) {
      const scopes = /* @__PURE__ */ new Set([region]);
      if (region === "math") {
        scopes.add("markup.math");
        scopes.add("meta.math");
      }
      for (const name of names) {
        scopes.add(name);
        for (const token of name.split("_")) if (token) scopes.add(token);
      }
      return { region, scopes: [...scopes] };
    }
    function regionAt2(state, pos) {
      const tree = ensureSyntaxTree(state, Math.min(state.doc.length, pos + 1), 20);
      if (!tree || tree.length < pos) return info("unknown");
      const doc = state.doc, line = doc.lineAt(pos);
      let node = tree.resolveInner(pos, -1);
      const gap = !node.parent;
      if (gap) {
        node = tree.topNode.childBefore(pos);
        while (node?.lastChild) node = node.lastChild;
      }
      if (!node) return info("prose");
      const names = [];
      for (let n = node; n?.parent; n = n.parent) names.push(n.name);
      const raw = names.join("_"), atEnd = pos >= node.to;
      const sameLine = doc.lineAt(node.to).number === line.number;
      if (/frontmatter/i.test(raw)) {
        const tokenLine = doc.lineAt(node.from);
        return !sameLine && tokenLine.number > 1 && /^(---|\.\.\.)\s*$/.test(tokenLine.text) ? info("prose") : info("properties", names);
      }
      const fence = /codeblock/i.test(raw);
      if (fence && !sameLine && /codeblock-end/.test(raw)) return info("prose");
      if (/comment/i.test(raw) && !(atEnd && /comment-end/.test(raw)) && (!fence || sameLine))
        return info("comment", names);
      if (fence && sameLine && /(?:^|_)string(?:-|_|$)|String/.test(raw) && !(gap || atEnd && /["'\x60]$/.test(doc.sliceString(node.from, node.to))))
        return info("string", names);
      if (fence) {
        const activeNames = /string|comment/i.test(raw) ? names.flatMap((n) => n.split("_").filter((t) => !/string|comment/i.test(t))) : names;
        return info("code", activeNames);
      }
      if (/inline-code/.test(raw) && !gap && !(atEnd && /formatting-code-end/.test(raw)))
        return info("code", names);
      if (/math/.test(raw) && !(atEnd && /math-end/.test(raw))) return info("math", names);
      return info("prose", gap || /math-end|comment-end|formatting-code-end/.test(raw) ? [] : names);
    }
    function mathBoundsAt(state, pos) {
      const region = regionAt2(state, pos).region;
      if (region !== "math" && region !== "prose") return null;
      const line = state.doc.lineAt(pos), index = pos - line.from;
      if (index > 0 && line.text.slice(index - 1, index + 1) === "$$" && line.text[index - 2] !== "$" && line.text[index + 1] !== "$" && (line.text.slice(0, index - 1).match(/\\+$/)?.[0].length || 0) % 2 === 0) {
        return { start: pos - 1, end: pos + 1, block: false };
      }
      if (region !== "math") return null;
      const tree = ensureSyntaxTree(state, state.doc.length, 35);
      if (!tree) return null;
      let node = tree.resolveInner(pos, -1);
      if (!node.parent) {
        node = tree.topNode.childBefore(pos);
        while (node?.lastChild) node = node.lastChild;
      }
      if (!node) return null;
      const cursor = node.cursor();
      do {
        if (cursor.name.includes("math-end") && cursor.to <= pos) return null;
        if (!cursor.name.includes("math-begin")) continue;
        const start = cursor.from, width = cursor.to - start;
        while (cursor.next()) {
          if (cursor.name.includes("math-begin")) return null;
          if (cursor.name.includes("math-end")) return { start, end: cursor.to, block: width === 2 };
        }
        return null;
      } while (cursor.prev());
      return null;
    }
    function vimMode(view, enabled) {
      if (!enabled) return "off";
      const vim = view.cm?.state?.vim || view.contentDOM.ownerDocument.defaultView.CodeMirrorAdapter?.fromCM6?.(view)?.state?.vim;
      if (!vim) return "unknown";
      if (vim.insertMode) return "insert";
      if (vim.visualMode) return "visual";
      if (vim.replaceMode) return "replace";
      return "normal";
    }
    module2.exports = { fileFacts, regionAt: regionAt2, mathBoundsAt, vimMode };
  }
});

// src/editor.js
var require_editor = __commonJS({
  "src/editor.js"(exports2, module2) {
    var { editorInfoField, getAllTags } = require("obsidian");
    var { ViewPlugin, EditorView, runScopeHandlers } = require("@codemirror/view");
    var { Annotation, Transaction } = require("@codemirror/state");
    var { syntaxTree } = require("@codemirror/language");
    var { isolateHistory } = require("@codemirror/commands");
    var { editFor } = require_edit();
    var { Composition } = require_composition();
    var { context, cursorEvents, scopeAllows, decide, pauseReason, actionName, EDITS } = require_rules();
    var { sourceKind: sourceKind2 } = require_system();
    var { formulaTab } = require_tab();
    var { fileFacts, regionAt: regionAt2, mathBoundsAt, vimMode } = require_region();
    var ownEdit = Annotation.define();
    var mathEdits = /* @__PURE__ */ new Set(["insertInlineMath", "insertBlockMath", "insertSuiteInline", "insertSuiteBlock"]);
    var single = (state) => state.selection.ranges.length === 1 && state.selection.main.empty;
    var prose = { region: "prose", scopes: ["prose"] };
    function fileContext(app, file) {
      const cache = app.metadataCache.getFileCache(file);
      return { path: file.path, tags: cache ? getAllTags(cache) || [] : [] };
    }
    var EditorSession = class {
      constructor(view, plugin) {
        this.view = view;
        this.plugin = plugin;
        this.epoch = 0;
        this.lastCheck = -Infinity;
        this.location = prose;
        this.listeners = [];
        this.file = this.currentFile();
        for (const name of [
          "keydown",
          "keyup",
          "compositionstart",
          "compositionupdate",
          "compositionend",
          "beforeinput",
          "input",
          "paste",
          "cut",
          "drop",
          "pointerdown",
          "focus",
          "blur"
        ]) {
          const fn = (e) => {
            if (e.isTrusted || e.type === "compositionend") this.event(e);
          };
          view.contentDOM.addEventListener(name, fn, true);
          this.listeners.push([name, fn]);
        }
        plugin.sessions.set(view, this);
        if (view.hasFocus) this.focused();
      }
      currentFile() {
        const info = editorInfoField && this.view.state.field(editorInfoField, false);
        const active = this.plugin.app.workspace.activeEditor || this.plugin.activeNote();
        return info?.file || (active?.editor?.cm === this.view ? active.file : null);
      }
      active() {
        const workspace = this.plugin.app.workspace;
        return this.view.hasFocus && !this.view.state.readOnly && this.file?.extension?.toLowerCase() === "md" && this.file === this.currentFile() && (workspace.activeEditor || this.plugin.activeNote())?.editor?.cm === this.view && single(this.view.state);
      }
      clear(allowFinishingSwitch = false) {
        this.epoch++;
        this.directRun = this.tabstop = null;
        this.endHandoff();
        this.composition = this.typed = this.claimed = this.lastSpace = this.period = null;
        this.preediting = false;
        this.plugin.sources.cancel(this, allowFinishingSwitch);
      }
      destroy() {
        this.clear();
        for (const [name, fn] of this.listeners) this.view.contentDOM.removeEventListener(name, fn, true);
        this.plugin.sessions.delete(this.view);
      }
      paused() {
        const { app, settings } = this.plugin;
        const mode = vimMode(this.view, app.vault.getConfig("vimMode"));
        const reason = pauseReason(this.view.state.field(fileFacts), settings.options, mode);
        if (reason) this.plugin.pauseNotice(this.file.path, reason);
        return reason;
      }
      focused() {
        this.clear();
        this.file = this.currentFile();
        this.location = prose;
        const epoch = this.epoch;
        queueMicrotask(() => {
          if (epoch !== this.epoch || !this.active()) return;
          this.cursorChange();
          if (this.plugin.settings.options.showSource) this.plugin.refreshSource(this);
        });
      }
      event(e) {
        if (e.type === "focus") return this.focused();
        if (e.type === "blur") return this.clear(true);
        if (!this.active()) {
          this.clear(!this.view.hasFocus);
          return;
        }
        switch (e.type) {
          case "compositionstart":
            return this.start();
          case "compositionupdate":
            return;
          // Preedit data may contain IME separators, e.g. Apple's "m k".
          case "compositionend": {
            if (!this.preediting && !this.composition) return;
            this.preediting = false;
            if (!this.composition?.end(e.data)) {
              this.composition = null;
              queueMicrotask(() => {
                if (this.active() && !this.preediting) this.cursorChange();
              });
            } else this.finishSoon();
            return;
          }
          case "keydown": {
            if (e.key === "Tab" && !e.ctrlKey && !e.metaKey && !e.altKey && this.leaveSnippet(e)) return;
            if (this.handoff && this.writeDuringSwitch(e)) return;
            if (e.key !== " " || e.ctrlKey || e.altKey || e.metaKey) this.lastSpace = null;
            const period = this.period;
            this.period = null;
            if (period?.confirmed && e.key === " " && !e.isComposing && !e.metaKey && !e.ctrlKey && !e.altKey && this.view.state.doc === period.doc && this.view.state.selection.main.head === period.head) {
              this.period = { ...period, secondDown: true };
              return;
            }
            this.typed = this.claimed = null;
            if (this.composition && !this.composition.key(e)) this.composition = null;
            if (!this.preediting && !e.isComposing && e.keyCode !== 229 && !e.ctrlKey && !e.metaKey && !e.altKey && [...e.key].length === 1) {
              this.typed = { from: this.view.state.selection.main.head, text: e.key, physical: true };
            }
            return;
          }
          case "keyup": {
            if (this.period?.secondDown && e.key === " ") {
              const period = this.period;
              this.period = null;
              if (this.view.state.doc === period.doc && this.view.state.selection.main.head === period.head)
                this.systemDoubleSpace(period.head);
            }
            if (e.key === "Enter" || e.code === "NumpadEnter" || e.code === "Enter") this.claimed = null;
            this.typed = null;
            return;
          }
          case "beforeinput":
          case "input": {
            if (e.type === "beforeinput" && this.handoff) this.endHandoff();
            if (this.claimed && e.type === "beforeinput" && ["insertParagraph", "insertLineBreak"].includes(e.inputType) && this.view.state.doc === this.claimed.doc && this.view.state.selection.main.head === this.claimed.head && e.cancelable) {
              e.preventDefault();
              e.stopImmediatePropagation();
              this.claimed = null;
              return;
            }
            if (e.type === "beforeinput" && ["insertText", "insertReplacementText"].includes(e.inputType) && e.data === ". " && !e.isComposing && this.lastSpace?.doc === this.view.state.doc && this.lastSpace.head === this.view.state.selection.main.head) {
              this.period = {
                ...this.lastSpace,
                secondDown: !!this.typed?.physical && this.typed.text === " " && this.typed.from === this.lastSpace.head
              };
            }
            if (this.composition) {
              if (!this.composition.observeInput(e.inputType, e.data)) this.composition = null;
            } else if (e.type === "beforeinput" && !e.isComposing && !this.preediting && e.inputType === "insertText" && e.data) {
              const from = this.view.state.selection.main.head;
              const physical = !!this.typed?.physical && this.typed.from === from && this.typed.text === e.data;
              this.typed = { from, text: e.data, physical };
            } else if (e.type === "beforeinput") this.typed = null;
            return;
          }
          default:
            this.clear();
        }
      }
      leaveSnippet(e) {
        const { view, plugin } = this;
        if (this.preediting || view.composing || e.isComposing || this.paused()) return false;
        const state = view.state, head = state.selection.main.head;
        const file = fileContext(plugin.app, this.file), tree = plugin.settings.tree;
        const navigationGroup = (g) => g.enabled && scopeAllows(g.scope, file) && g.rules.some((r) => r.enabled && r.spec.then.some((action) => mathEdits.has(action)));
        const enabled = [tree.custom, tree.builtin].some((b) => b.enabled && b.groups.some(navigationGroup));
        if (!enabled) return false;
        const bounds = this.tabstop || mathBoundsAt(state, head);
        if (!bounds) return false;
        const suite = plugin.app.plugins?.plugins?.["obsidian-latex-suite"];
        if (suite) {
          if (runScopeHandlers(view, e, "latex-suite") || view.state !== state) {
            e.preventDefault();
            e.stopImmediatePropagation();
            return true;
          }
          if (e.shiftKey || !suite.settings.taboutEnabled || suite.settings.taboutTrigger !== "Tab") return false;
        }
        const tr = formulaTab(state.doc, bounds, head, e.shiftKey);
        if (!tr) return false;
        e.preventDefault();
        e.stopImmediatePropagation();
        this.endHandoff();
        view.dispatch({ ...tr, userEvent: "select" });
        return true;
      }
      start() {
        this.endHandoff();
        this.composition = this.typed = this.claimed = this.lastSpace = this.period = null;
        this.directRun = null;
        this.preediting = true;
        if (this.paused()) return;
        const settings = this.plugin.settings;
        if (![settings.tree.custom, settings.tree.builtin].some(
          (b) => b.enabled && b.groups.some((g) => g.enabled && g.rules.some((r) => r.enabled && r.spec.on === "imeCommit"))
        ))
          return;
        const { state } = this.view, pos = state.selection.main.head;
        const location = regionAt2(state, pos);
        if (location.region !== "prose") return;
        this.plugin.sources.cancel(this);
        const line = state.doc.lineAt(pos);
        const session = this.composition = new Composition(pos, {
          location,
          before: state.doc.sliceString(line.from, pos),
          after: state.doc.sliceString(pos, line.to)
        });
        this.plugin.sources.read().then((source) => {
          if (this.composition !== session || !this.active()) return;
          session.source = source;
          this.plugin.sources.remember(source);
          if (session.ended) this.finishSoon();
        }).catch((error) => {
          if (this.composition === session && this.active()) {
            this.composition = null;
            this.plugin.toolError(error.message);
          }
        });
      }
      finishSoon() {
        const session = this.composition;
        queueMicrotask(() => {
          if (!session || this.composition !== session || !session.source || !session.ended || !this.active())
            return;
          const { state } = this.view, span = session.result(state.doc, state.selection.main.head);
          if (!span) return;
          this.composition = null;
          if (this.paused() || sourceKind2(session.source, this.plugin.settings) !== "zh") return;
          const { location, before, after } = session.environment;
          const ctx = context({
            before,
            after,
            linePrefix: before + span.text,
            text: span.text,
            commitKey: "Enter",
            ...location,
            source: session.source,
            ime: "zh",
            path: this.file.path
          });
          this.evaluate({ imeCommit: ctx }, span, session.source);
        });
      }
      update(update) {
        const previousFile = this.file;
        this.file = this.currentFile();
        if (!this.active()) {
          this.clear(!this.view.hasFocus);
          return;
        }
        if (previousFile !== this.file) {
          this.focused();
          return;
        }
        if (!update.docChanged && !update.selectionSet) {
          if (!this.preediting && !this.composition && syntaxTree(update.startState) !== syntaxTree(update.state)) {
            const next = regionAt2(update.state, update.state.selection.main.head);
            if (next.scopes.length !== this.location.scopes.length || next.scopes.some((s) => !this.location.scopes.includes(s)))
              this.cursorChange(void 0, next);
          }
          return;
        }
        if (this.handoff && !this.handoff.writing) this.endHandoff();
        const own = update.transactions.some((tr) => tr.annotation(ownEdit));
        const skip = update.transactions.some(
          (tr) => ["undo", "redo", "input.paste", "input.drop", "delete.cut"].some((event) => tr.isUserEvent(event))
        );
        if (own || skip) {
          this.directRun = this.tabstop = null;
          this.composition = this.typed = this.lastSpace = this.period = null;
          this.location = regionAt2(update.state, update.state.selection.main.head);
          return;
        }
        const head = update.state.selection.main.head;
        if (this.tabstop) {
          const place = this.tabstop;
          place.start = update.changes.mapPos(place.start, -1);
          place.end = update.changes.mapPos(place.end, 1);
          if (head <= place.start || head >= place.end || !update.state.doc.sliceString(place.start, place.end).endsWith(place.block ? "$$" : "$"))
            this.tabstop = null;
        }
        if (this.period && !update.docChanged && head !== this.period.head) this.period = null;
        const ranges = [];
        update.changes.iterChangedRanges((fromA, toA, fromB, toB) => ranges.push({ fromA, toA, fromB, toB }));
        if (this.period && ranges.length) {
          const period = this.period, old = period.head;
          this.period = null;
          if (period.doc === update.startState.doc && ranges.length === 1 && ranges[0].fromA >= old - 1 && ranges[0].toA <= old && head === old + 1 && update.state.doc.sliceString(old - 1, head) === ". " && update.transactions.some((tr) => tr.isUserEvent("input.type"))) {
            this.period = { ...period, confirmed: true, doc: update.state.doc, head };
            this.typed = this.lastSpace = null;
            return;
          }
        }
        if (this.composition) {
          const session = this.composition;
          const writing = update.transactions.some(
            (tr) => tr.isUserEvent("input.type") || tr.isUserEvent("input.compose")
          );
          if (ranges.length ? !session.write(ranges, update.state.doc, head, writing) : head !== (session.adopted?.head ?? session.to))
            this.composition = null;
          else if (session.ended) this.finishSoon();
          return;
        }
        if (this.preediting || this.view.composing) return;
        let span;
        if (this.typed && ranges.length === 1) {
          const { fromA, toA, fromB, toB } = ranges[0], text = update.state.doc.sliceString(fromB, toB);
          if (fromA === toA && fromA === this.typed.from && text === this.typed.text && toB === head && update.transactions.some((tr) => tr.isUserEvent("input.type")))
            span = { from: fromB, to: toB, text, physical: this.typed.physical };
        }
        if (span?.physical && /^[!-~]$/.test(span.text)) {
          const previous = this.directRun;
          const from = previous?.doc === update.startState.doc && previous.to === span.from ? previous.from : span.from;
          this.directRun = { from, to: head, doc: update.state.doc };
          span.directLength = head - from;
        } else if (ranges.length || this.directRun?.to !== head) this.directRun = null;
        if (span?.text === " ") {
          span.consecutiveSpace = this.lastSpace?.doc === update.startState.doc && this.lastSpace.head === span.from;
          this.lastSpace = { doc: update.state.doc, head };
        } else this.lastSpace = null;
        this.typed = null;
        this.cursorChange(span);
      }
      // Keep focus on the same editor during the short native source change.
      // A focusable, non-editable surface gets actual Latin keydowns without a
      // second Pinyin preedit. Other keys and native editing gestures go to CM.
      beginHandoff() {
        if (process.platform !== "darwin" || !this.active()) return;
        this.endHandoff();
        const { view } = this, el = view.contentDOM;
        if (!el.isContentEditable || !view.state.facet(EditorView.editable)) return;
        const h = this.handoff = {
          editable: el.getAttribute("contenteditable"),
          tab: el.getAttribute("tabindex"),
          doc: view.state.doc,
          head: view.state.selection.main.head
        };
        if (h.tab === null) el.setAttribute("tabindex", "-1");
        el.setAttribute("contenteditable", "false");
        h.timer = setTimeout(() => this.endHandoff(h), 250);
        return h;
      }
      endHandoff(expected) {
        const h = this.handoff;
        if (!h || expected && h !== expected) return;
        this.handoff = null;
        clearTimeout(h.timer);
        const { view } = this, el = view.contentDOM;
        if (el.getAttribute("contenteditable") === "false" && view.state.facet(EditorView.editable)) {
          if (h.editable === null) el.removeAttribute("contenteditable");
          else el.setAttribute("contenteditable", h.editable);
        }
        if (h.tab === null && el.getAttribute("tabindex") === "-1") el.removeAttribute("tabindex");
      }
      writeDuringSwitch(e) {
        const h = this.handoff, view = this.view;
        if (!/^[a-z0-9]$/i.test(e.key) || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || !e.cancelable || h.doc !== view.state.doc || h.head !== view.state.selection.main.head || this.paused()) {
          this.endHandoff(h);
          return false;
        }
        e.preventDefault();
        e.stopImmediatePropagation();
        h.writing = true;
        try {
          view.dispatch(view.state.replaceSelection(e.key), { userEvent: "input.type" });
          h.doc = view.state.doc;
          h.head = view.state.selection.main.head;
        } finally {
          h.writing = false;
        }
        return true;
      }
      // On macOS the native double-space substitution can reach CM before the
      // second Space keydown. Only that key can confirm this specific replacement.
      systemDoubleSpace(head) {
        const { plugin, view } = this, { state } = view;
        const here = regionAt2(state, head), file = fileContext(plugin.app, this.file);
        if (here.region !== "prose" || this.paused()) return;
        const tree = plugin.settings.tree;
        const enabled = [tree.custom, tree.builtin].some(
          (b) => b.enabled && b.groups.some(
            (g) => g.enabled && scopeAllows(g.scope, file) && g.rules.some(
              (r) => r.enabled && r.spec.on === "textInput" && r.spec.then.includes("collapseSpace")
            )
          )
        );
        if (!enabled) return;
        const line = state.doc.lineAt(head), before = state.doc.sliceString(line.from, head - 2) + " ";
        const ctx = context({
          before,
          linePrefix: before + " ",
          after: state.doc.sliceString(head, line.to),
          text: " ",
          ...here,
          path: file.path
        });
        this.evaluate(cursorEvents(ctx, true), { from: head - 1, to: head, text: " ", systemPeriod: true });
      }
      cursorChange(span, parsed) {
        const { state } = this.view, head = state.selection.main.head;
        const old = this.location, next = this.location = parsed || regionAt2(state, head);
        if (this.paused()) return;
        const line = state.doc.lineAt(head), before = state.doc.sliceString(line.from, span ? span.from : head);
        const ctx = context({
          before,
          after: state.doc.sliceString(head, line.to),
          linePrefix: state.doc.sliceString(line.from, head),
          text: span?.text || "",
          ...next,
          previousRegion: old.region,
          oldScopes: old.scopes,
          path: this.file.path,
          intervalReady: Date.now() - this.lastCheck >= this.plugin.settings.options.interval
        });
        if (!span?.consecutiveSpace) ctx.latinDoubleSpace = false;
        const events = cursorEvents(ctx, !!span);
        if (span?.directLength && next.region === "prose")
          events.directSequence = { ...ctx, directLength: span.directLength };
        const epoch = this.epoch;
        queueMicrotask(() => {
          if (this.epoch === epoch && this.active() && this.view.state.doc === state.doc && this.view.state.selection.main.head === head)
            this.evaluate(events, span);
        });
      }
      evaluate(events, span, observed) {
        const { plugin, view } = this, { state } = view, epoch = this.epoch, file = this.file;
        const valid = () => this.epoch === epoch && this.active() && this.file === file;
        const atGesture = () => valid() && view.state.doc === state.doc && view.state.selection.eq(state.selection) && !this.paused();
        const choose = (source, probe) => {
          for (const ctx of Object.values(events)) {
            ctx.source = source || "";
            ctx.ime = sourceKind2(source, plugin.settings);
          }
          return decide(plugin.settings, events, fileContext(plugin.app, file), this.paused(), false, probe);
        };
        const act = (result2, source) => {
          if (!atGesture()) return;
          const dispatch = (change, head) => view.dispatch({
            changes: change,
            selection: { anchor: head },
            annotations: [
              ownEdit.of(true),
              isolateHistory.of("full"),
              Transaction.userEvent.of("input.ime-rule")
            ]
          });
          const { rule, ctx } = result2;
          if (span?.systemPeriod && !rule?.spec.then.some((a) => EDITS.has(actionName(a)))) {
            dispatch({ from: span.from - 1, to: span.to, insert: "  " }, span.to);
          }
          if (!rule) return;
          if (rule.spec.on === "directSequence") {
            const to = state.selection.main.head;
            span = { from: to - ctx.text.length, to, text: ctx.text };
          }
          if (rule.spec.on === "cursorMove" && ctx.charClass === "han") this.lastCheck = Date.now();
          let target;
          for (const action of rule.spec.then) {
            if (EDITS.has(actionName(action))) {
              if (!span) return;
              if (!span.adopted) {
                if (state.doc.sliceString(span.from, span.to) !== span.text) return;
                const { head, ...change } = editFor(action, span, ctx);
                if (span.systemPeriod) {
                  change.from--;
                  change.insert = " " + change.insert;
                }
                dispatch(change, head);
                if (mathEdits.has(action)) {
                  this.tabstop = {
                    start: change.from + change.insert.indexOf("$"),
                    end: change.from + change.insert.length,
                    block: action === "insertSuiteBlock" || action === "insertBlockMath"
                  };
                }
              }
              if (events.imeCommit) this.claimed = { doc: view.state.doc, head: view.state.selection.main.head };
            } else target = plugin.sources.target(action, source);
          }
          if (rule.spec.then.includes("keep")) plugin.sources.cancel(this);
          if (target) {
            const formula = events.imeCommit && rule.spec.then.some((a) => a === "insertInlineMath" || a === "insertBlockMath");
            const h = target === plugin.settings.switchToEnglish && (formula || events.textInput && ctx.hanSpace) && this.beginHandoff();
            const switched = plugin.sources.request(this, target, () => valid() && !this.paused(), source);
            if (h) switched.finally(() => this.endHandoff(h));
          }
        };
        const result = choose(observed, !observed);
        if (!result.needsSource) return act(result, observed);
        plugin.sources.read().then((source) => {
          if (atGesture()) {
            plugin.sources.remember(source);
            act(choose(source, false), source);
          }
        }).catch((error) => {
          if (atGesture()) plugin.toolError(error.message);
        });
      }
    };
    function editorExtension2(plugin) {
      return [fileFacts, ViewPlugin.define((view) => new EditorSession(view, plugin))];
    }
    module2.exports = { editorExtension: editorExtension2, fileContext };
  }
});

// src/forms.js
var require_forms = __commonJS({
  "src/forms.js"(exports2, module2) {
    var { Modal, Setting, setIcon } = require("obsidian");
    var {
      EVENTS,
      FIELDS,
      ACTIONS,
      OPS,
      BOOL_FIELDS,
      SCOPE_FIELDS,
      EDITS,
      actionName,
      eq,
      validateRule,
      scopeFields,
      splitList,
      group,
      emptyScope,
      formulaSpec,
      rule
    } = require_rules();
    var clone = (x) => JSON.parse(JSON.stringify(x));
    var uid = () => crypto.randomUUID();
    function option(select2, value, label) {
      select2.createEl("option", { value, text: label });
    }
    function select(parent, values, value, label, change) {
      const control = parent.createEl("select", { attr: { "aria-label": label } });
      for (const [v, text] of Object.entries(values)) option(control, v, text);
      control.value = value;
      control.onchange = () => change(control.value);
      return control;
    }
    function field(parent, label, value, change, placeholder = "") {
      return new Setting(parent).setName(label).addText((t) => t.setValue(value).setPlaceholder(placeholder).onChange(change));
    }
    function pick(parent, label, values, value, change) {
      return new Setting(parent).setName(label).addDropdown((d) => d.addOptions(values).setValue(value).onChange(change));
    }
    function icon(parent, name, label, click, disabled = false) {
      const b = parent.createEl("button", {
        cls: "clickable-icon",
        attr: { type: "button", "aria-label": label, title: label }
      });
      setIcon(b, name);
      b.disabled = disabled;
      b.onclick = click;
      return b;
    }
    function button(parent, label, click) {
      const b = parent.createEl("button", { text: label, attr: { type: "button" } });
      b.onclick = click;
      return b;
    }
    var scopeNames = {
      folders: "\u6587\u4EF6\u5939",
      notes: "\u7B14\u8BB0",
      tags: "\u6807\u7B7E",
      excludeFolders: "\u6392\u9664\u6587\u4EF6\u5939",
      excludeNotes: "\u6392\u9664\u7B14\u8BB0",
      excludeTags: "\u6392\u9664\u6807\u7B7E"
    };
    function scopeForm(parent, scope) {
      const details = parent.createEl("details");
      details.createEl("summary", { text: "\u9002\u7528\u8303\u56F4 \xB7 " + scopeLabel(scope) });
      details.createEl("p", {
        cls: "setting-item-description",
        text: "\u6BCF\u884C\u6216\u6BCF\u4E2A\u9017\u53F7\u5206\u9694\u4E00\u9879\u3002\u6587\u4EF6\u5939\u542B\u5B50\u76EE\u5F55\u3002\u540C\u7C7B\u4EFB\u9009\uFF0C\u4E0D\u540C\u7C7B\u987B\u540C\u65F6\u6EE1\u8DB3\uFF0C\u6392\u9664\u9879\u4F18\u5148\u3002"
      });
      for (const key of scopeFields)
        field(
          details,
          scopeNames[key],
          scope[key].join(", "),
          (text) => {
            scope[key] = splitList(text);
            details.querySelector("summary").textContent = "\u9002\u7528\u8303\u56F4 \xB7 " + scopeLabel(scope);
          },
          { folders: "\u8BFE\u7A0B/\u6570\u5B66/", notes: "\u8BFE\u7A0B/\u6570\u5B66/\u4EE3\u6570.md", tags: "#\u6570\u5B66" }[key] || ""
        );
      return details;
    }
    function scopeLabel(scope) {
      const parts = scopeFields.filter((k) => scope[k].length).map((k) => scopeNames[k] + " " + scope[k].join("\u3001"));
      return parts.join(" \xB7 ") || "\u5168\u90E8\u7B14\u8BB0";
    }
    var GroupModal = class extends Modal {
      constructor(app, existing, done) {
        super(app);
        this.draft = existing ? clone(existing) : group(uid(), "");
        this.done = done;
      }
      onOpen() {
        this.titleEl.setText("\u89C4\u5219\u7EC4");
        field(this.contentEl, "\u7EC4\u540D", this.draft.name, (v) => this.draft.name = v);
        scopeForm(this.contentEl, this.draft).open = true;
        const error = this.contentEl.createEl("p", { cls: "ime-error" });
        button(this.contentEl, "\u53D6\u6D88", () => this.close());
        button(this.contentEl, "\u4FDD\u5B58\u7EC4", () => {
          if (!this.draft.name.trim()) {
            error.setText("\u8BF7\u586B\u5199\u7EC4\u540D");
            return;
          }
          this.draft.name = this.draft.name.trim();
          this.done(this.draft);
          this.close();
        }).addClass("mod-cta");
      }
    };
    function conditionType(expr) {
      if (typeof expr === "boolean") return expr ? "true" : "false";
      const key = Object.keys(expr)[0];
      return ["and", "or", "!"].includes(key) ? key : "field";
    }
    function newCondition(type) {
      if (type === "true" || type === "false") return type === "true";
      if (type === "field") return eq("text", "");
      return { [type]: [eq("text", "")] };
    }
    function conditionEditor(parent, expr, replace, draw, remove) {
      const box = parent.createDiv({ cls: "ime-condition" }), row = box.createDiv({ cls: "ime-controls" });
      const type = conditionType(expr);
      select(
        row,
        { field: "\u5B57\u6BB5", and: "\u5168\u90E8\u6EE1\u8DB3", or: "\u4EFB\u4E00\u6EE1\u8DB3", "!": "\u53D6\u53CD", true: "\u603B\u662F", false: "\u4ECE\u4E0D" },
        type,
        "\u6761\u4EF6\u7C7B\u578B",
        (selected) => {
          replace(newCondition(selected));
          draw();
        }
      );
      if (type === "field") {
        const op = Object.keys(expr)[0], [v, value] = expr[op], name = v.var;
        const operations = SCOPE_FIELDS.has(name) ? { scopePrefix: OPS.scopePrefix } : Object.fromEntries(
          Object.entries(OPS).filter(
            ([k]) => k !== "scopePrefix" && (!BOOL_FIELDS.has(name) || ["===", "!=="].includes(k))
          )
        );
        select(row, FIELDS, name, "\u6761\u4EF6\u5B57\u6BB5", (f) => {
          const key = SCOPE_FIELDS.has(f) ? "scopePrefix" : "===";
          replace({ [key]: [{ var: f }, BOOL_FIELDS.has(f) ? true : ""] });
          draw();
        });
        select(row, operations, op, "\u6BD4\u8F83\u65B9\u5F0F", (key) => {
          replace({ [key]: [v, value] });
          draw();
        });
        if (BOOL_FIELDS.has(name))
          select(
            row,
            { true: "\u662F", false: "\u5426" },
            String(value),
            "\u6BD4\u8F83\u503C",
            (s) => replace({ [op]: [v, s === "true"] })
          );
        else {
          const input = row.createEl("input", {
            attr: { type: "text", "aria-label": name === "text" ? "\u5B8C\u6574\u89E6\u53D1\u8BCD" : "\u6BD4\u8F83\u503C" }
          });
          input.value = value;
          input.oninput = () => replace({ [op]: [v, input.value] });
        }
      }
      if (remove)
        icon(row, "x", "\u5220\u9664\u6761\u4EF6", () => {
          remove();
          draw();
        });
      if (["and", "or", "!"].includes(type)) {
        const children = expr[type];
        children.forEach(
          (child, i) => conditionEditor(
            box,
            child,
            (value) => children[i] = value,
            draw,
            type === "!" ? null : () => {
              children.splice(i, 1);
              if (!children.length) replace(true);
            }
          )
        );
        if (type !== "!")
          button(box, "\uFF0B \u6761\u4EF6", () => {
            children.push(eq("text", ""));
            draw();
          });
      }
    }
    var RuleModal = class extends Modal {
      constructor(app, plugin, existing, owner, branch, done) {
        super(app);
        this.plugin = plugin;
        this.existing = existing;
        this.done = done;
        this.owner = owner;
        this.branch = branch;
        this.draft = existing ? clone(existing) : rule(uid(), "", formulaSpec("blk", true));
        this.destination = owner?.id || "";
        this.newGroup = group(uid(), "");
      }
      onOpen() {
        this.modalEl.addClass("ime-rule-modal");
        this.draw();
      }
      draw() {
        const el = this.contentEl;
        el.empty();
        this.titleEl.setText(this.existing ? "\u7F16\u8F91\u89C4\u5219" : "\u81EA\u5B9A\u4E49\u89C4\u5219");
        field(el, "\u89C4\u5219\u540D", this.draft.name, (value) => this.draft.name = value, "\u8BFE\u7A0B\u5757\u516C\u5F0F");
        const spec = this.draft.spec;
        if (this.advanced) {
          const textarea = el.createEl("textarea", {
            cls: "ime-json",
            attr: { "aria-label": "\u89C4\u5219 JSON", spellcheck: "false" }
          });
          textarea.value = this.raw;
          textarea.oninput = () => this.raw = textarea.value;
        } else {
          pick(el, "\u5F53\u4EC0\u4E48\u53D1\u751F", EVENTS, spec.on, (value) => {
            spec.on = value;
          });
          const head = el.createDiv({ cls: "ime-controls" });
          head.createEl("strong", { text: "\u6EE1\u8DB3\u54EA\u4E9B\u6761\u4EF6" });
          button(head, "\u7EC4\u5408\u6761\u4EF6", () => {
            spec.when = { and: [spec.when, eq("region", "prose")] };
            this.draw();
          });
          conditionEditor(
            el,
            spec.when,
            (value) => spec.when = value,
            () => this.draw()
          );
          this.actions(el, spec);
        }
        const error = el.createDiv({ cls: "ime-error", attr: { role: "alert" } });
        const parse = () => {
          try {
            const next = this.advanced ? JSON.parse(this.raw) : spec;
            validateRule(next);
            this.draft.spec = next;
            return true;
          } catch (e) {
            error.setText((this.advanced && e instanceof SyntaxError ? "JSON \xB7 " : "") + e.message);
            return false;
          }
        };
        button(el, this.advanced ? "\u8FD4\u56DE\u8868\u5355" : "\u7F16\u8F91\u89C4\u5219\u6587\u672C", () => {
          if (this.advanced && !parse()) return;
          this.advanced = !this.advanced;
          this.raw = JSON.stringify(this.draft.spec, null, 2);
          this.draw();
        });
        if (this.branch !== "builtin") {
          const groups = this.plugin.settings.tree.custom.groups;
          const options = { "": "\u672A\u5206\u7EC4" };
          for (const g of groups) if (g.id !== "ungrouped") options[g.id] = g.name;
          options["@new"] = "\uFF0B \u65B0\u5EFA\u7EC4";
          pick(
            el,
            "\u4FDD\u5B58\u5230\u300C\u6211\u7684\u89C4\u5219\u300D",
            options,
            this.destination === "ungrouped" ? "" : this.destination,
            (id) => {
              this.destination = id;
              this.draw();
            }
          );
          if (this.destination === "@new") {
            field(el, "\u65B0\u7EC4\u540D\u79F0", this.newGroup.name, (value) => this.newGroup.name = value, "\u6570\u5B66\u8BFE");
            scopeForm(el, this.newGroup.scope).open = true;
          } else {
            const target = groups.find((g) => g.id === (this.destination || "ungrouped"));
            el.createEl("p", {
              cls: "setting-item-description",
              text: "\u9002\u7528\u8303\u56F4 \xB7 " + scopeLabel(target?.scope || emptyScope())
            });
          }
        }
        button(el, "\u53D6\u6D88", () => this.close());
        button(el, "\u4FDD\u5B58\u89C4\u5219", () => {
          if (!parse()) return;
          if (this.destination === "@new" && !this.newGroup.name.trim()) {
            error.setText("\u8BF7\u586B\u5199\u65B0\u7EC4\u540D\u79F0");
            return;
          }
          this.draft.name = this.draft.name.trim() || ACTIONS[actionName(this.draft.spec.then[0])];
          this.done(this.draft, this.destination, this.newGroup);
          this.close();
        }).addClass("mod-cta");
      }
      actions(el, spec) {
        const edit = spec.then.find((a) => EDITS.has(actionName(a))), target = spec.then.find((a) => !EDITS.has(actionName(a)));
        const build = (a, b) => {
          spec.then = [a, b].filter(Boolean);
          this.draw();
        };
        const edits = { "": "\u4FDD\u7559\u6587\u5B57" }, targets = { "": "\u4EC5\u7F16\u8F91\u6587\u5B57" };
        for (const [key, name] of Object.entries(ACTIONS)) (EDITS.has(key) ? edits : targets)[key] = name;
        pick(
          el,
          "\u505A\u4EC0\u4E48",
          edits,
          edit ? actionName(edit) : "",
          (key) => build(
            key === "insertText" ? { insertText: { text: "", cursor: 0 } } : key,
            key && target === "keep" ? null : target
          )
        );
        if (edit?.insertText) {
          new Setting(el).setName("\u63D2\u5165\u6587\u5B57").addTextArea((t) => t.setValue(edit.insertText.text).onChange((v) => edit.insertText.text = v));
          field(
            el,
            "\u5149\u6807\u504F\u79FB\uFF08\u4ECE 0 \u8D77\uFF09",
            String(edit.insertText.cursor),
            (v) => edit.insertText.cursor = Number(v)
          );
        }
        pick(
          el,
          "\u8F93\u5165\u6CD5\u52A8\u4F5C",
          targets,
          target ? actionName(target) : "",
          (key) => build(key === "keep" ? null : edit, key === "switchToSource" ? { switchToSource: "" } : key)
        );
        if (target && typeof target === "object")
          field(el, "\u8F93\u5165\u6E90 ID", target.switchToSource, (v) => target.switchToSource = v);
      }
    };
    module2.exports = { clone, uid, field, pick, icon, button, scopeLabel, GroupModal, RuleModal };
  }
});

// src/preview.js
var require_preview = __commonJS({
  "src/preview.js"(exports2, module2) {
    var { Modal, Setting } = require("obsidian");
    var {
      EVENTS,
      REGIONS: REGIONS2,
      ACTIONS,
      context,
      cursorEvents,
      decide,
      pauseReason,
      actionName,
      splitList
    } = require_rules();
    var { fileContext } = require_editor();
    var { regionAt: regionAt2, vimMode, fileFacts } = require_region();
    var { field, pick, button } = require_forms();
    var { sourceKind: sourceKind2 } = require_system();
    var Preview = class extends Modal {
      constructor(app, plugin) {
        super(app);
        this.plugin = plugin;
        const note = plugin.activeNote(), state = note?.editor?.cm?.state, pos = state?.selection.main.head || 0;
        const here = state ? regionAt2(state, pos) : { region: "prose", scopes: ["prose"] };
        this.sample = {
          path: note?.file?.path || "",
          on: "imeCommit",
          text: "mk",
          key: "Enter",
          before: state ? state.doc.sliceString(state.doc.lineAt(pos).from, pos) : "",
          after: state ? state.doc.sliceString(pos, state.doc.lineAt(pos).to) : "",
          region: here.region,
          scopes: here.scopes.join(","),
          previous: "prose",
          oldScopes: "prose",
          source: plugin.currentSource || plugin.settings.switchToPrevious,
          intervalReady: true
        };
      }
      onOpen() {
        this.titleEl.setText("\u8BD5\u89C4\u5219");
        const el = this.contentEl, s = this.sample;
        field(el, "\u7B14\u8BB0\u8DEF\u5F84", s.path, (v) => s.path = v, "\u8BFE\u7A0B/\u6570\u5B66/\u4EE3\u6570.md");
        pick(el, "\u4E8B\u4EF6", EVENTS, s.on, (v) => s.on = v);
        field(el, "\u672C\u6B21\u6587\u5B57", s.text, (v) => s.text = v);
        pick(el, "\u63D0\u4EA4\u952E", { Enter: "\u56DE\u8F66", Space: "\u7A7A\u683C\u9009\u8BCD", unknown: "\u6765\u6E90\u4E0D\u660E" }, s.key, (v) => s.key = v);
        field(el, "\u8F93\u5165\u6E90 ID", s.source, (v) => s.source = v);
        pick(el, "\u5F53\u524D\u533A\u57DF", REGIONS2, s.region, (v) => {
          s.region = v;
          s.scopes = scopeInput.value = v;
        });
        const extra = el.createEl("details");
        extra.createEl("summary", { text: "\u5149\u6807\u4E0E\u8BED\u6CD5\u8303\u56F4" });
        let scopeInput;
        new Setting(extra).setName("\u5F53\u524D\u8303\u56F4").addText((t) => {
          scopeInput = t.inputEl;
          t.setValue(s.scopes).onChange((v) => s.scopes = v);
        });
        pick(extra, "\u539F\u533A\u57DF", REGIONS2, s.previous, (v) => {
          s.previous = v;
          s.oldScopes = oldInput.value = v;
        });
        let oldInput;
        new Setting(extra).setName("\u539F\u8303\u56F4").addText((t) => {
          oldInput = t.inputEl;
          t.setValue(s.oldScopes).onChange((v) => s.oldScopes = v);
        });
        field(extra, "\u624B\u52BF\u5DE6\u4FA7", s.before, (v) => s.before = v);
        field(extra, "\u5149\u6807\u53F3\u4FA7", s.after, (v) => s.after = v);
        new Setting(extra).setName("\u5DF2\u5230\u5B57\u7B26\u68C0\u6D4B\u95F4\u9694").addToggle((t) => t.setValue(s.intervalReady).onChange((v) => s.intervalReady = v));
        button(el, "\u8BD5\u89C4\u5219", () => this.run()).addClass("mod-cta");
        this.output = el.createEl("pre", { cls: "ime-result", attr: { "aria-live": "polite" } });
        button(el, "\u5173\u95ED", () => this.close());
        this.run();
      }
      async run() {
        const revision = this.revision = (this.revision || 0) + 1;
        const s = { ...this.sample }, { app, plugin } = this, note = plugin.activeNote();
        const file = app.vault.getAbstractFileByPath(s.path);
        const known = file?.extension === "md";
        const fileInfo = known ? fileContext(app, file) : { path: s.path, tags: [] };
        let facts, vim = "off";
        if (note?.file === file && note?.editor?.cm) {
          const view = note.editor.cm;
          facts = view.state.field(fileFacts);
          vim = vimMode(view, app.vault.getConfig("vimMode"));
        } else {
          const text = known ? await app.vault.cachedRead(file) : "";
          facts = {
            chars: text.replace(/[\r\n]/g, "").length,
            nonLatin: /[^\x00-\xff]/.test(text),
            markers: +text.includes("DISABLE_SMART_IME")
          };
          if (app.vault.getConfig("vimMode")) vim = "unknown";
        }
        const typed = ["textInput", "imeCommit", "directSequence"].includes(s.on);
        const ctx = context({
          ...s,
          linePrefix: s.before + (typed ? s.text : ""),
          text: typed ? s.text : "",
          commitKey: s.key,
          ime: sourceKind2(s.source, plugin.settings),
          previousRegion: s.previous,
          scopes: splitList(s.scopes),
          oldScopes: splitList(s.oldScopes)
        });
        const events = s.on === "imeCommit" ? { imeCommit: ctx } : cursorEvents(ctx, s.on === "textInput");
        if (s.on === "directSequence") events.directSequence = ctx;
        const found = decide(
          plugin.settings,
          events,
          fileInfo,
          pauseReason(facts, plugin.settings.options, vim),
          true
        );
        const lines = [s.path || "\u672A\u6307\u5B9A\u7B14\u8BB0", EVENTS[s.on] + " \xB7 " + s.region];
        if (found.rule)
          lines.push(
            found.group.name + " / " + found.rule.name,
            found.rule.spec.then.map((action) => typeof action === "string" ? ACTIONS[action] : JSON.stringify(action)).join(" \u2192 ")
          );
        else lines.push("\u8DF3\u8FC7 \xB7 " + found.reason);
        if (found.overridden?.length) lines.push("\u8F83\u4F4E\u4F18\u5148\u7EA7 \xB7 " + found.overridden.join("\u3001"));
        if (!known) lines.push("\u6A21\u62DF\u8DEF\u5F84\uFF0C\u6309\u7A7A\u7B14\u8BB0\u548C\u65E0\u6807\u7B7E\u5224\u65AD\u3002");
        if (vim === "unknown") lines.push("\u6B64\u7B14\u8BB0\u7684 Vim \u6A21\u5F0F\u672A\u77E5\u3002");
        if (this.revision === revision) this.output.setText(lines.join("\n"));
      }
    };
    module2.exports = { Preview };
  }
});

// src/settings.js
var require_settings = __commonJS({
  "src/settings.js"(exports2, module2) {
    var { PluginSettingTab, Setting, ToggleComponent, Modal } = require("obsidian");
    var { group, actionName, ACTIONS, literalTrigger } = require_rules();
    var { uid, clone, field, icon, button, scopeLabel, GroupModal, RuleModal } = require_forms();
    var { Preview } = require_preview();
    function move(list, index, by) {
      const next = index + by;
      if (next >= 0 && next < list.length) list.splice(next, 0, list.splice(index, 1)[0]);
    }
    var ConfirmDelete = class extends Modal {
      constructor(app, item, done) {
        super(app);
        this.item = item;
        this.done = done;
      }
      onOpen() {
        this.titleEl.setText("\u5220\u9664\u300C" + this.item.name + "\u300D\uFF1F");
        if (this.item.rules?.length)
          this.contentEl.createEl("p", { text: "\u7EC4\u5185\u7684 " + this.item.rules.length + " \u6761\u89C4\u5219\u4E5F\u4F1A\u5220\u9664\u3002" });
        button(this.contentEl, "\u53D6\u6D88", () => this.close());
        button(this.contentEl, "\u5220\u9664", () => {
          this.done();
          this.close();
        }).addClass("mod-warning");
      }
    };
    var RuleSettings2 = class extends PluginSettingTab {
      constructor(app, plugin) {
        super(app, plugin);
        this.plugin = plugin;
        this.expanded = /* @__PURE__ */ new Set(["custom", "builtin", "formula"]);
      }
      save(redraw = true) {
        this.plugin.save().catch((error) => this.plugin.toolError(error.message));
        if (redraw) this.drawTree();
      }
      display() {
        const el = this.containerEl, s = this.plugin.settings;
        el.empty();
        el.addClass("ime-settings");
        for (const [key, label] of [
          ["switchToEnglish", "\u82F1\u6587\u8F93\u5165\u6CD5"],
          ["switchToPrevious", "\u6B63\u6587\u8F93\u5165\u6CD5"],
          ["imeSelectorPath", "\u8F93\u5165\u6CD5\u5207\u6362\u5DE5\u5177\u8DEF\u5F84"]
        ]) {
          field(el, label, s[key], (value) => {
            s[key] = value.trim();
            this.save(false);
          });
        }
        const header = el.createDiv({ cls: "ime-heading" });
        header.createEl("h2", { text: "\u89C4\u5219" });
        button(header, "\uFF0B \u81EA\u5B9A\u4E49\u89C4\u5219", () => this.editRule()).addClass("mod-cta");
        this.treeEl = el.createDiv();
        this.drawTree();
        const bar = el.createDiv({ cls: "ime-controls" });
        button(bar, "\u8BD5\u89C4\u5219", () => new Preview(this.app, this.plugin).open());
        button(bar, "\u65B0\u5EFA\u7EC4", () => this.editGroup());
        this.more = el.createEl("details", { cls: "ime-options" });
        this.more.createEl("summary", { text: "\u66F4\u591A\u9009\u9879" });
        this.drawOptions();
      }
      drawTree() {
        const root = this.treeEl;
        root.empty();
        for (const [key, name] of [
          ["custom", "\u6211\u7684\u89C4\u5219"],
          ["builtin", "\u9884\u5B9A\u4E49\u89C4\u5219"]
        ]) {
          const branch = this.plugin.settings.tree[key];
          if (key === "custom" && !branch.groups.length) continue;
          const section = root.createDiv({ cls: "ime-section" });
          const row = section.createDiv({ cls: "ime-tree-row" });
          this.fold(row, key, name);
          row.createEl("strong", { text: name });
          this.toggle(row, branch, name);
          if (!this.expanded.has(key)) continue;
          branch.groups.forEach((g, i) => {
            const wrap = section.createDiv({ cls: "ime-group" });
            const r = wrap.createDiv({ cls: "ime-tree-row" });
            this.fold(r, g.id, g.name);
            const title = r.createDiv({ cls: "ime-title" });
            title.createSpan({ text: g.name });
            title.createEl("small", {
              text: scopeLabel(g.scope) + " \xB7 \u5DF2\u9009 " + g.rules.filter((rule) => rule.enabled).length + "/" + g.rules.length
            });
            this.order(r, branch.groups, i);
            icon(r, "pencil", "\u7F16\u8F91\u7EC4", () => this.editGroup(g));
            icon(r, "copy", "\u590D\u5236\u7EC4\u5230\u6211\u7684\u89C4\u5219", () => {
              const copy = clone(g);
              copy.id = uid();
              copy.name += " \u526F\u672C";
              copy.rules.forEach((rule) => rule.id = uid());
              this.plugin.settings.tree.custom.groups.unshift(copy);
              this.expanded.add("custom");
              this.save();
            });
            if (key === "custom") {
              icon(r, "plus", "\u6DFB\u52A0\u89C4\u5219", () => this.editRule(void 0, g, key));
              this.del(r, g, branch.groups);
            }
            this.toggle(r, g, g.name);
            if (!this.expanded.has(g.id)) return;
            g.rules.forEach((rule, j) => {
              const rr = wrap.createDiv({ cls: "ime-tree-row ime-rule" });
              const label = rr.createDiv({ cls: "ime-title" });
              label.createSpan({ text: rule.name });
              const word = literalTrigger(rule.spec.when);
              label.createEl("small", {
                text: (word == null ? "" : word + (rule.spec.on === "imeCommit" ? " + \u56DE\u8F66" : "") + " \u2192 ") + rule.spec.then.map((a) => ACTIONS[actionName(a)]).join(" \u2192 ")
              });
              this.order(rr, g.rules, j);
              icon(rr, "pencil", "\u7F16\u8F91\u89C4\u5219", () => this.editRule(rule, g, key));
              icon(rr, "copy", "\u590D\u5236\u89C4\u5219", () => {
                const copy = clone(rule);
                copy.id = uid();
                copy.name += " \u526F\u672C";
                if (key === "custom") g.rules.splice(j + 1, 0, copy);
                else {
                  const dest = this.destination("");
                  dest.rules.push(copy);
                  this.expanded.add(dest.id);
                  this.expanded.add("custom");
                }
                this.save();
              });
              if (key === "custom") this.del(rr, rule, g.rules);
              this.toggle(rr, rule, rule.name);
            });
          });
        }
      }
      fold(row, key, name) {
        const open = this.expanded.has(key);
        const b = icon(row, open ? "chevron-down" : "chevron-right", (open ? "\u6298\u53E0" : "\u5C55\u5F00") + name, () => {
          if (open) this.expanded.delete(key);
          else this.expanded.add(key);
          this.drawTree();
        });
        b.setAttribute("aria-expanded", String(open));
      }
      toggle(row, obj, name) {
        const t = new ToggleComponent(row).setValue(obj.enabled).setTooltip(name).onChange((v) => {
          obj.enabled = v;
          this.save();
        });
        t.toggleEl.setAttribute("aria-label", name);
      }
      order(row, list, index) {
        for (const [by, name, title] of [
          [-1, "arrow-up", "\u4E0A\u79FB"],
          [1, "arrow-down", "\u4E0B\u79FB"]
        ]) {
          icon(
            row,
            name,
            title,
            () => {
              move(list, index, by);
              this.save();
            },
            index + by < 0 || index + by >= list.length
          );
        }
      }
      del(row, item, list) {
        icon(
          row,
          "trash-2",
          "\u5220\u9664",
          () => new ConfirmDelete(this.app, item, () => {
            list.splice(list.indexOf(item), 1);
            this.save();
          }).open()
        );
      }
      editGroup(g) {
        new GroupModal(this.app, g, (draft) => {
          if (g) {
            if (g.id === "ungrouped" && draft.name !== "\u672A\u5206\u7EC4") g.id = uid();
            g.name = draft.name;
            g.scope = draft.scope;
          } else {
            this.plugin.settings.tree.custom.groups.unshift(draft);
            this.expanded.add("custom");
          }
          this.save();
        }).open();
      }
      destination(id, fresh) {
        const groups = this.plugin.settings.tree.custom.groups;
        if (id === "@new") {
          groups.unshift(fresh);
          return fresh;
        }
        let g = groups.find((x) => x.id === (id || "ungrouped"));
        if (!g) {
          g = group("ungrouped", "\u672A\u5206\u7EC4");
          groups.push(g);
        }
        return g;
      }
      editRule(existing, owner, branch = "custom") {
        new RuleModal(this.app, this.plugin, existing, owner, branch, (draft, destination, fresh) => {
          const g = branch === "builtin" ? owner : this.destination(destination, fresh);
          if (existing && owner === g) g.rules.splice(g.rules.indexOf(existing), 1, draft);
          else {
            if (existing) owner.rules.splice(owner.rules.indexOf(existing), 1);
            g.rules.push(draft);
          }
          this.expanded.add(branch);
          this.expanded.add(g.id);
          this.save();
        }).open();
      }
      drawOptions() {
        const options = this.plugin.settings.options, el = this.more;
        for (const [k, label, min] of [
          ["interval", "\u5B57\u7B26\u68C0\u6D4B\u95F4\u9694\uFF08\u6BEB\u79D2\uFF09", 0],
          ["englishLimit", "\u7EAF\u82F1\u6587\u6682\u505C\u9608\u503C\uFF08-1 \u5173\u95ED\uFF09", -1]
        ]) {
          new Setting(el).setName(label).addText((t) => {
            t.inputEl.type = "number";
            t.inputEl.min = String(min);
            t.inputEl.step = "1";
            t.setValue(String(options[k])).onChange((v) => {
              if (v.trim() && Number.isSafeInteger(Number(v)) && Number(v) >= min) {
                options[k] = Number(v);
                this.save(false);
              }
            });
          });
        }
        for (const [k, label] of [
          ["pauseEnglish", "\u7EAF\u82F1\u6587\u7B14\u8BB0\u8D85\u8FC7\u9608\u503C\u65F6\u6682\u505C"],
          ["pauseMarker", "\u6587\u4EF6\u542B DISABLE_SMART_IME \u65F6\u6682\u505C"],
          ["pauseVim", "Vim \u666E\u901A\u6A21\u5F0F\u6682\u505C"],
          ["warnPaused", "\u663E\u793A\u6682\u505C\u63D0\u793A"],
          ["showSource", "\u663E\u793A\u8F93\u5165\u6E90\u63D0\u793A"]
        ]) {
          new Setting(el).setName(label).addToggle(
            (t) => t.setValue(options[k]).onChange((v) => {
              options[k] = v;
              this.save(false);
            })
          );
        }
        const scopes = el.createEl("details");
        scopes.createEl("summary", { text: "\u8BED\u6CD5\u8303\u56F4\u524D\u7F00" });
        for (const [branch, category] of Object.entries(this.plugin.settings.tree)) {
          for (const g of category.groups)
            for (const rule of g.rules) {
              if (["enterScope", "leaveScope"].includes(rule.spec.on)) {
                new Setting(scopes).setName(rule.name).setDesc(g.name).addButton((b) => b.setButtonText("\u7F16\u8F91\u8303\u56F4").onClick(() => this.editRule(rule, g, branch)));
              }
            }
        }
      }
    };
    module2.exports = { RuleSettings: RuleSettings2 };
  }
});

// src/main.js
var { Plugin, Notice, MarkdownView } = require("obsidian");
var { loadSettings, REGIONS } = require_rules();
var { InputSources, sourceKind } = require_system();
var { editorExtension } = require_editor();
var { regionAt } = require_region();
var { RuleSettings } = require_settings();
module.exports = class AdaptiveIME extends Plugin {
  async onload() {
    const stored = await this.loadData();
    this.settings = loadSettings(stored);
    this.saves = Promise.resolve();
    this.sessions = /* @__PURE__ */ new Map();
    this.notices = /* @__PURE__ */ new Map();
    this.sources = new InputSources(
      this.settings,
      (msg) => this.toolError(msg),
      (source) => this.showSource(source)
    );
    this.status = this.addStatusBarItem();
    this.showSource("");
    this.registerEditorExtension(editorExtension(this));
    this.addSettingTab(new RuleSettings(this.app, this));
    this.addCommand({
      id: "toggle-ime",
      name: "\u5207\u6362\u4E2D\u82F1\u6587",
      editorCallback: (editor) => {
        const session = this.sessions.get(editor.cm);
        if (!session?.active()) return;
        const epoch = session.epoch, valid = () => session.active() && epoch === session.epoch;
        this.sources.read().then((source) => {
          if (valid())
            this.sources.request(
              session,
              sourceKind(source, this.settings) === "en" ? this.settings.switchToPrevious : this.settings.switchToEnglish,
              valid,
              source
            );
        }).catch((error) => {
          if (valid()) this.toolError(error.message);
        });
      }
    });
    this.addCommand({
      id: "inspect-region",
      name: "\u67E5\u770B\u5149\u6807\u5904\u533A\u57DF",
      editorCallback: (editor) => {
        const { state } = editor.cm;
        const { region, scopes } = regionAt(state, state.selection.main.head);
        new Notice(
          REGIONS[region] + " \xB7 " + scopes.join(", ") + (region === "code" ? "\n\u6B64\u5904\u672A\u8BC6\u522B\u51FA\u66F4\u7EC6\u7684\u6CE8\u91CA\u6216\u5B57\u7B26\u4E32\u8303\u56F4" : ""),
          6500
        );
      }
    });
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", (leaf) => {
        for (const [view, session] of this.sessions) if (leaf?.view?.editor?.cm !== view) session.clear();
      })
    );
    if (!stored?.tree || stored.schemaVersion !== this.settings.schemaVersion) await this.save();
  }
  onunload() {
    this.sources?.cancel();
  }
  save() {
    this.sources.cancel();
    const snapshot = JSON.parse(JSON.stringify(this.settings));
    this.saves = this.saves.catch(() => {
    }).then(() => this.saveData(snapshot));
    this.showSource(this.currentSource || "");
    return this.saves;
  }
  activeNote() {
    return this.app.workspace.getActiveViewOfType(MarkdownView);
  }
  showSource(source) {
    this.currentSource = source;
    if (!this.status) return;
    this.status.style.display = this.settings.options.showSource ? "" : "none";
    const kind = sourceKind(source, this.settings);
    this.status.setText({ en: "\u82F1", zh: "\u4E2D" }[kind] || source || "\u8F93\u5165\u6E90\u672A\u77E5");
    this.status.title = source;
  }
  refreshSource(session) {
    const epoch = session.epoch;
    this.sources.read().then((source) => {
      if (epoch === session.epoch && session.active()) this.sources.remember(source);
    }).catch((error) => {
      if (session.active()) this.toolError(error.message);
    });
  }
  pauseNotice(path, reason) {
    if (!this.settings.options.warnPaused) return;
    if (!this.notices.has(path)) this.notices.set(path, /* @__PURE__ */ new Set());
    if (this.notices.get(path).has(reason)) return;
    this.notices.get(path).add(reason);
    new Notice(path + " \xB7 \u8F93\u5165\u6CD5\u89C4\u5219\u5DF2\u6682\u505C\n" + reason);
  }
  toolError(message) {
    if (this.lastError !== message || Date.now() - this.lastErrorTime > 1e4) {
      new Notice("\u8F93\u5165\u6CD5\u5DE5\u5177\u8C03\u7528\u5931\u8D25\n" + message);
      this.lastError = message;
      this.lastErrorTime = Date.now();
    }
  }
};
/* IMSwitch in Math Block and derivative work
MIT License

Copyright (c) 2025 More Z.
Copyright (c) 2026 ppppangu

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

Bundled json-logic-js
The MIT License (MIT)

Copyright (c) 2015 Jeremy Wadhams

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


Formula templates and Tab conventions adapted from Obsidian LaTeX Suite
MIT License

Copyright (c) 2022 artisticat1

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
