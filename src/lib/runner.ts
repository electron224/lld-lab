import type { LanguageId } from "../types";

export interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
}

export interface RunResult {
  results: TestResult[];
  logs: string[];
  error?: string;
  timedOut?: boolean;
}

const WORKER_SOURCE = `
self.onmessage = function (event) {
  var payload = event.data || {};
  var code = payload.code || "";
  var testCode = payload.testCode || "";
  var logs = [];
  var results = [];

  function format(value) {
    if (typeof value === "string") return value;
    if (value instanceof Error) return value.name + ": " + value.message;
    try { return JSON.stringify(value); } catch (e) { return String(value); }
  }

  var consoleShim = {
    log: function () {
      logs.push(Array.prototype.slice.call(arguments).map(format).join(" "));
    },
    warn: function () {
      logs.push(Array.prototype.slice.call(arguments).map(format).join(" "));
    },
    error: function () {
      logs.push(Array.prototype.slice.call(arguments).map(format).join(" "));
    },
  };

  function test(name, fn) {
    try {
      fn();
      results.push({ name: name, passed: true });
    } catch (err) {
      results.push({
        name: name,
        passed: false,
        error: err && err.message ? err.message : String(err),
      });
    }
  }

  function assertTrue(value, message) {
    if (!value) {
      throw new Error(message || "Expected a truthy value, got " + format(value));
    }
  }

  function assertEqual(actual, expected, message) {
    if (!Object.is(actual, expected)) {
      throw new Error(
        (message ? message + ": " : "") +
          "expected " + format(expected) + ", got " + format(actual)
      );
    }
  }

  function deepEqual(a, b) {
    if (Object.is(a, b)) return true;
    if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) {
      return false;
    }
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (Array.isArray(a)) {
      if (a.length !== b.length) return false;
      for (var i = 0; i < a.length; i++) {
        if (!deepEqual(a[i], b[i])) return false;
      }
      return true;
    }
    var keysA = Object.keys(a);
    var keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    for (var j = 0; j < keysA.length; j++) {
      var key = keysA[j];
      if (!Object.prototype.hasOwnProperty.call(b, key)) return false;
      if (!deepEqual(a[key], b[key])) return false;
    }
    return true;
  }

  function assertDeepEqual(actual, expected, message) {
    if (!deepEqual(actual, expected)) {
      throw new Error(
        (message ? message + ": " : "") +
          "expected " + format(expected) + ", got " + format(actual)
      );
    }
  }

  function assertClose(actual, expected, tolerance, message) {
    var allowed = tolerance === undefined ? 1e-9 : tolerance;
    if (
      typeof actual !== "number" ||
      typeof expected !== "number" ||
      !Number.isFinite(actual) ||
      !Number.isFinite(expected) ||
      Math.abs(actual - expected) > allowed
    ) {
      throw new Error(
        (message ? message + ": " : "") +
          "expected " + format(expected) + " (+/- " + allowed + "), got " + format(actual)
      );
    }
  }

  function assertThrows(fn, errorType, message) {
    var threw = false;
    try {
      fn();
    } catch (err) {
      threw = true;
      if (errorType && !(err instanceof errorType)) {
        var actualName = err && err.constructor ? err.constructor.name : typeof err;
        throw new Error(
          "expected " + (errorType.name || "specific error") +
            ", got " + actualName + ": " + (err && err.message ? err.message : format(err))
        );
      }
    }
    if (!threw) {
      throw new Error(message || "Expected function to throw, but it did not");
    }
  }

  try {
    var runner = new Function(
      "test",
      "assertTrue",
      "assertEqual",
      "assertDeepEqual",
      "assertClose",
      "assertThrows",
      "console",
      code + "\\n;\\n" + testCode
    );
    runner(test, assertTrue, assertEqual, assertDeepEqual, assertClose, assertThrows, consoleShim);
    self.postMessage({ type: "done", results: results, logs: logs });
  } catch (err) {
    self.postMessage({
      type: "done",
      results: results,
      logs: logs,
      error: err && err.message ? err.message : String(err),
    });
  }
};
`;

const WANDBOX_URL = "https://wandbox.org/api/compile.json";

const WANDBOX_COMPILERS: Record<Exclude<LanguageId, "javascript">, string> = {
  java: "openjdk-jdk-21+35",
  csharp: "mono-6.12.0.199",
  python: "cpython-3.14.10",
};

const JAVA_HARNESS = `import java.util.*;
import java.util.function.*;

class LldTestBase {
  static void test(String name, Runnable body) {
    try {
      body.run();
      System.out.println("__LLD_TEST__|PASS|" + name);
    } catch (Throwable error) {
      String message = error.getMessage();
      if (message == null) message = error.getClass().getSimpleName();
      System.out.println("__LLD_TEST__|FAIL|" + name + "|" + message.replace("\\r", " ").replace("\\n", " "));
    }
  }

  static void assertTrue(boolean condition) {
    assertTrue(condition, "Expected condition to be true");
  }

  static void assertTrue(boolean condition, String message) {
    if (!condition) throw new RuntimeException(message);
  }

  static void assertEqual(Object actual, Object expected) {
    assertEqual(actual, expected, null);
  }

  static void assertEqual(Object actual, Object expected, String message) {
    if (!Objects.equals(actual, expected)) {
      throw new RuntimeException((message == null ? "" : message + ": ") + "expected " + expected + ", got " + actual);
    }
  }

  static void assertDeepEqual(Object actual, Object expected) {
    if (!Objects.deepEquals(actual, expected)) {
      throw new RuntimeException("expected " + expected + ", got " + actual);
    }
  }

  static void assertClose(double actual, double expected) {
    assertClose(actual, expected, 1e-9);
  }

  static void assertClose(double actual, double expected, double tolerance) {
    if (Double.isNaN(actual) || Double.isNaN(expected) || Math.abs(actual - expected) > tolerance) {
      throw new RuntimeException("expected " + expected + " (+/- " + tolerance + "), got " + actual);
    }
  }

  static void assertThrows(Runnable action) {
    try {
      action.run();
    } catch (Throwable ignored) {
      return;
    }
    throw new RuntimeException("Expected an exception");
  }

  static void assertThrows(Class<? extends Throwable> expected, Runnable action) {
    try {
      action.run();
    } catch (Throwable error) {
      if (expected.isInstance(error)) return;
      throw new RuntimeException("expected " + expected.getSimpleName() + ", got " + error.getClass().getSimpleName() + ": " + error.getMessage());
    }
    throw new RuntimeException("Expected " + expected.getSimpleName());
  }
}

`;

const CSHARP_HARNESS = `using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;

public class LldTestBase
{
    public static void test(string name, Action body)
    {
        try
        {
            body();
            Console.WriteLine("__LLD_TEST__|PASS|" + name);
        }
        catch (Exception error)
        {
            string message = error.Message ?? error.GetType().Name;
            Console.WriteLine("__LLD_TEST__|FAIL|" + name + "|" + message.Replace("\\r", " ").Replace("\\n", " "));
        }
    }

    public static void assertTrue(bool condition) { assertTrue(condition, "Expected condition to be true"); }

    public static void assertTrue(bool condition, string message)
    {
        if (!condition) throw new Exception(message);
    }

    public static void assertEqual(object actual, object expected) { assertEqual(actual, expected, null); }

    public static void assertEqual(object actual, object expected, string message)
    {
        if (!object.Equals(actual, expected))
        {
            string prefix = message == null ? "" : message + ": ";
            throw new Exception(prefix + "expected " + Format(expected) + ", got " + Format(actual));
        }
    }

    public static void assertDeepEqual(object actual, object expected)
    {
        if (!DeepEquals(actual, expected))
        {
            throw new Exception("expected " + Format(expected) + ", got " + Format(actual));
        }
    }

    public static void assertClose(double actual, double expected) { assertClose(actual, expected, 1e-9); }

    public static void assertClose(double actual, double expected, double tolerance)
    {
        if (double.IsNaN(actual) || double.IsNaN(expected) || Math.Abs(actual - expected) > tolerance)
        {
            throw new Exception("expected " + expected + " (+/- " + tolerance + "), got " + actual);
        }
    }

    public static void assertThrows(Action action)
    {
        try { action(); } catch { return; }
        throw new Exception("Expected an exception");
    }

    public static void assertThrows<T>(Action action) where T : Exception
    {
        try
        {
            action();
        }
        catch (T)
        {
            return;
        }
        catch (Exception error)
        {
            throw new Exception("expected " + typeof(T).Name + ", got " + error.GetType().Name + ": " + error.Message);
        }
        throw new Exception("Expected " + typeof(T).Name);
    }

    static string Format(object value)
    {
        if (value == null) return "null";
        if (value is string) return (string)value;
        if (value is IEnumerable)
        {
            var parts = new List<string>();
            foreach (var item in (IEnumerable)value) parts.Add(Format(item));
            return "[" + string.Join(", ", parts) + "]";
        }
        return Convert.ToString(value, CultureInfo.InvariantCulture);
    }

    static bool DeepEquals(object a, object b)
    {
        if (ReferenceEquals(a, b)) return true;
        if (a == null || b == null) return false;
        if (a is string || b is string) return object.Equals(a, b);
        var da = a as IDictionary;
        var db = b as IDictionary;
        if (da != null || db != null)
        {
            if (da == null || db == null || da.Count != db.Count) return false;
            foreach (DictionaryEntry entry in da)
            {
                if (!db.Contains(entry.Key)) return false;
                if (!DeepEquals(entry.Value, db[entry.Key])) return false;
            }
            return true;
        }
        var ea = a as IEnumerable;
        var eb = b as IEnumerable;
        if (ea != null || eb != null)
        {
            if (ea == null || eb == null) return false;
            var ia = ea.GetEnumerator();
            var ib = eb.GetEnumerator();
            while (true)
            {
                bool na = ia.MoveNext();
                bool nb = ib.MoveNext();
                if (na != nb) return false;
                if (!na) return true;
                if (!DeepEquals(ia.Current, ib.Current)) return false;
            }
        }
        return object.Equals(a, b);
    }
}

`;

const PYTHON_HARNESS = `import math


def test(name):
    def decorator(fn):
        try:
            fn()
            print("__LLD_TEST__|PASS|" + name)
        except Exception as error:
            message = str(error).replace("\\r", " ").replace("\\n", " ")
            print("__LLD_TEST__|FAIL|" + name + "|" + message)
        return fn

    return decorator


def assert_true(condition, message="Expected condition to be true"):
    if not condition:
        raise AssertionError(message)


def assert_equal(actual, expected, message=None):
    if actual != expected:
        prefix = "" if message is None else message + ": "
        raise AssertionError(prefix + "expected " + str(expected) + ", got " + str(actual))


def assert_deep_equal(actual, expected):
    if actual != expected:
        raise AssertionError("expected " + str(expected) + ", got " + str(actual))


def assert_close(actual, expected, tolerance=1e-9):
    if (
        not isinstance(actual, (int, float))
        or not isinstance(expected, (int, float))
        or not math.isfinite(actual)
        or not math.isfinite(expected)
        or abs(actual - expected) > tolerance
    ):
        raise AssertionError(
            "expected " + str(expected) + " (+/- " + str(tolerance) + "), got " + str(actual)
        )


def assert_throws(action, error_type=Exception):
    try:
        action()
    except error_type:
        return
    except Exception as error:
        raise AssertionError(
            "expected " + error_type.__name__ + ", got " + type(error).__name__ + ": " + str(error)
        )
    raise AssertionError("Expected " + error_type.__name__)

`;

const LEADING_JAVA_IMPORT = /^\s*import\s+[^;]+;\s*\r?\n/;
const LEADING_CSHARP_USING = /^\s*using\s+[^;]+;\s*\r?\n/;

function splitLeadingDirectives(code: string, pattern: RegExp): { directives: string[]; body: string } {
  const directives: string[] = [];
  let rest = code;
  while (true) {
    const match = rest.match(pattern);
    if (!match) break;
    directives.push(match[0].trim());
    rest = rest.slice(match[0].length);
  }
  return { directives, body: rest.replace(/^\s+/, "") };
}

function uniqueDirectives(directives: string[]): string {
  return Array.from(new Set(directives)).join("\n");
}

export function buildJavaSource(code: string, testCode: string): string {
  const harness = splitLeadingDirectives(JAVA_HARNESS, LEADING_JAVA_IMPORT);
  const user = splitLeadingDirectives(code, LEADING_JAVA_IMPORT);
  const imports = uniqueDirectives([...harness.directives, ...user.directives]);
  return (
    imports +
    "\n\n" +
    harness.body +
    "\n" +
    user.body +
    "\n\npublic class prog extends LldTestBase {\n" +
    testCode +
    "\n}\n"
  );
}

export function buildCsharpSource(code: string, testCode: string): string {
  const harness = splitLeadingDirectives(CSHARP_HARNESS, LEADING_CSHARP_USING);
  const user = splitLeadingDirectives(code, LEADING_CSHARP_USING);
  const usings = uniqueDirectives([...harness.directives, ...user.directives]);
  return (
    usings +
    "\n\n" +
    harness.body +
    "\n" +
    user.body +
    "\n\npublic class Program : LldTestBase\n{\n" +
    testCode +
    "\n}\n"
  );
}

export function buildPythonSource(code: string, testCode: string): string {
  return (
    PYTHON_HARNESS +
    "\n\n" +
    code.replace(/\r\n/g, "\n") +
    "\n\n" +
    testCode.replace(/\r\n/g, "\n") +
    "\n"
  );
}

export function parseHarnessOutput(stdout: string): { results: TestResult[]; logs: string[] } {
  const results: TestResult[] = [];
  const logs: string[] = [];

  for (const line of stdout.split(/\r?\n/)) {
    if (!line) continue;
    const match = line.match(/^__LLD_TEST__\|(PASS|FAIL)\|([^|]+)(?:\|(.*))?$/);
    if (match) {
      results.push({
        name: match[2],
        passed: match[1] === "PASS",
        error: match[1] === "FAIL" ? match[3] || "Test failed" : undefined,
      });
    } else if (!line.startsWith("__LLD_TEST__")) {
      logs.push(line);
    }
  }

  return { results, logs };
}

function trimError(text: string): string {
  const trimmed = text.trim();
  if (trimmed.length <= 1600) return trimmed;
  return trimmed.slice(0, 1600) + "\n...";
}

async function runOnWandbox(
  language: Exclude<LanguageId, "javascript">,
  code: string,
  testCode: string
): Promise<RunResult> {
  const source =
    language === "java"
      ? buildJavaSource(code, testCode)
      : language === "python"
        ? buildPythonSource(code, testCode)
        : buildCsharpSource(code, testCode);
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch(WANDBOX_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        compiler: WANDBOX_COMPILERS[language],
        code: source,
        stdin: "",
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      if (response.status === 429) {
        return {
          results: [],
          logs: [],
          error: "The public runner is busy right now. Wait a few seconds and try again.",
        };
      }
      return {
        results: [],
        logs: [],
        error: "Runner request failed with HTTP " + response.status + ".",
      };
    }

    const data = (await response.json()) as {
      compiler_error?: string;
      compiler_output?: string;
      program_error?: string;
      program_output?: string;
      program_message?: string;
    };

    const compilerText = (data.compiler_error || "").trim();
    const parsed = parseHarnessOutput(data.program_output || "");
    const hasCompilerError =
      compilerText.length > 0 &&
      (/(^|\n)[^\n]*\berror\b/i.test(compilerText) ||
        (parsed.results.length === 0 &&
          !(data.program_output || "").trim() &&
          !(data.program_error || "").trim() &&
          !(data.program_message || "").trim()));

    if (hasCompilerError) {
      return { results: [], logs: [], error: trimError(compilerText) };
    }

    const runtimeError = (data.program_error || "").trim();

    if (parsed.results.length === 0) {
      return {
        ...parsed,
        error: trimError(runtimeError || data.program_message || "The runner returned no test results."),
      };
    }

    if (runtimeError) {
      return { ...parsed, error: trimError(runtimeError) };
    }

    return parsed;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return {
        results: [],
        logs: [],
        timedOut: true,
        error: "Execution timed out after 30s. Check for infinite loops.",
      };
    }
    return {
      results: [],
      logs: [],
      error: "Could not reach the code runner. Check your connection and try again.",
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export function runTests(
  code: string,
  testCode: string,
  language: LanguageId = "javascript",
  timeoutMs = 4000
): Promise<RunResult> {
  if (language === "java" || language === "csharp" || language === "python") {
    return runOnWandbox(language, code, testCode);
  }

  return new Promise((resolve) => {
    let settled = false;
    const workerUrl = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" }));
    const worker = new Worker(workerUrl);

    const finish = (result: RunResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      resolve(result);
    };

    const timer = window.setTimeout(() => {
      finish({
        results: [],
        logs: [],
        timedOut: true,
        error: "Execution timed out after " + timeoutMs + "ms. Check for infinite loops.",
      });
    }, timeoutMs);

    worker.onmessage = (event) => {
      const data = event.data;
      if (data && data.type === "done") {
        finish({
          results: data.results || [],
          logs: data.logs || [],
          error: data.error,
        });
      }
    };

    worker.onerror = (event) => {
      finish({
        results: [],
        logs: [],
        error: event.message || "The test worker crashed.",
      });
    };

    worker.postMessage({ code, testCode });
  });
}
