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

export function runTests(code: string, testCode: string, timeoutMs = 4000): Promise<RunResult> {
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
