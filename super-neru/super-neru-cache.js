#!/usr/bin/env node
/**
 * super-neru-cache.js
 *
 * Per-program `axtree` snapshot cache for Neru (zero dependencies, zero background polling).
 *
 * Flow:
 *   - First press of `a` in a program/window (cache miss):
 *       1. Immediately opens live `axtree` repeat hints (`hints --strategy axtree --action left_click --repeat`),
 *          the same as `Shift+A`.
 *       2. Captures the warmed `axtree` snapshot via `query-hints` right after hints open and caches it
 *          for that program/window.
 *   - Next press of `a` in the same program/window (cache hit):
 *       Opens the cached snapshot instantly (~50ms IPC) via `hints --action left_click --targets <json>`.
 *   - Press `Ctrl+A` anytime to force a fresh live repeat scan and overwrite the cache.
 *   - Automatically returns to NORMAL (scroll) mode after exiting hints.
 *
 * Usage:
 *   node super-neru-cache.js             Start background daemon (foreground)
 *   node super-neru-cache.js start       Start background daemon detached & exit immediately
 *   node super-neru-cache.js show        Open cached hints, or live repeat + capture on miss
 *   node super-neru-cache.js refresh     Force live repeat scan + update cache
 *   node super-neru-cache.js invalidate  Drop cached snapshot for the active program/window
 *   node super-neru-cache.js status      Print cache stats as JSON
 *   node super-neru-cache.js stop        Stop running daemon
 */

"use strict";

const net = require("net");
const path = require("path");
const fs = require("fs");
const { spawn, execFileSync } = require("child_process");

const BASE_DIR = __dirname;
const NERU_EXE = path.join(BASE_DIR, "bin", "neru.exe");
const CONTROL_PIPE = "\\\\.\\pipe\\super-neru-cache";
const PROTOCOL = 2;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes per program/window snapshot
const MAX_CACHE_ENTRIES = 64;
const APP_FOCUS_REFRESH_DELAY_MS = 180;

// ---------------------------------------------------------------------------
// Helpers: talk to our own control pipe (client mode)
// ---------------------------------------------------------------------------

function sendControl(cmd, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let buf = "";
    const socket = net.connect(CONTROL_PIPE, () => {
      socket.write(JSON.stringify({ cmd }) + "\n");
    });
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        socket.destroy();
        reject(new Error("control pipe timeout"));
      }
    }, timeoutMs);
    socket.on("data", (chunk) => {
      buf += chunk.toString("utf8");
      const nl = buf.indexOf("\n");
      if (nl !== -1 && !settled) {
        settled = true;
        clearTimeout(timer);
        socket.end();
        try {
          resolve(JSON.parse(buf.slice(0, nl)));
        } catch (err) {
          reject(err);
        }
      }
    });
    socket.on("error", (err) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(err);
      }
    });
  });
}

function spawnDaemonDetached() {
  const child = spawn(process.execPath, [__filename], {
    detached: true,
    stdio: "ignore",
    windowsHide: true,
  });
  child.unref();
}

function fallbackDirectHints() {
  if (!fs.existsSync(NERU_EXE)) return;
  try {
    execFileSync(
      NERU_EXE,
      ["hints", "--strategy", "axtree", "--action", "left_click", "--repeat"],
      {
        windowsHide: true,
        timeout: 8000,
      }
    );
  } catch {
    // Ignore errors during fallback
  }
}

async function runClient(cmd) {
  if (cmd === "start") {
    try {
      await sendControl("ping", 300);
      return;
    } catch {
      spawnDaemonDetached();
      return;
    }
  }
  if (cmd === "show" || cmd === "refresh") {
    // Wait briefly for daemon to acknowledge; if daemon is not running yet,
    // spawn it detached and fall back directly to live repeat hints.
    try {
      await sendControl(cmd, 8000);
      return;
    } catch {
      spawnDaemonDetached();
      fallbackDirectHints();
      return;
    }
  }
  try {
    const res = await sendControl(cmd, 1500);
    if (cmd === "status") {
      console.log(JSON.stringify(res, null, 2));
    }
    return;
  } catch {
    if (cmd === "status") {
      console.log(JSON.stringify({ running: false }, null, 2));
      process.exitCode = 1;
      return;
    }
  }
}

// ---------------------------------------------------------------------------
// Daemon: discover Neru pipe & talk IPC protocol 2 directly
// ---------------------------------------------------------------------------

function discoverNeruPipe() {
  const out = execFileSync(NERU_EXE, ["doctor", "--json"], {
    windowsHide: true,
    encoding: "utf8",
    timeout: 5000,
  });
  const doc = JSON.parse(out);
  const pipe = doc && doc.ipc_endpoint && doc.ipc_endpoint.path;
  if (!pipe) throw new Error("Could not discover Neru IPC pipe");
  return pipe;
}

function neruCall(pipePath, action, args = [], timeoutMs = 8000) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let buf = "";
    const socket = net.connect(pipePath, () => {
      socket.write(JSON.stringify({ action, args, protocol: PROTOCOL }) + "\n");
    });
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        socket.destroy();
        reject(new Error(`IPC timeout: ${action}`));
      }
    }, timeoutMs);
    socket.on("data", (chunk) => {
      buf += chunk.toString("utf8");
      const nl = buf.indexOf("\n");
      if (nl !== -1 && !settled) {
        settled = true;
        clearTimeout(timer);
        socket.end();
        try {
          resolve(JSON.parse(buf.slice(0, nl)));
        } catch (err) {
          reject(err);
        }
      }
    });
    socket.on("error", (err) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(err);
      }
    });
  });
}

// ---------------------------------------------------------------------------
// Persistent Win32 foreground window probe (HWND + rect + title in <1ms)
// ---------------------------------------------------------------------------

function createWindowProbe() {
  const psScript = `
$ErrorActionPreference = 'Stop'
Add-Type @"
using System;
using System.Runtime.InteropServices;
using System.Text;
public static class WinProbe {
  [StructLayout(LayoutKind.Sequential)]
  public struct RECT { public int Left, Top, Right, Bottom; }
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr hWnd, StringBuilder text, int count);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr hWnd, out RECT rect);
  public static string Info() {
    var h = GetForegroundWindow();
    if (h == IntPtr.Zero) return "";
    var sb = new StringBuilder(512);
    GetWindowText(h, sb, sb.Capacity);
    RECT r;
    GetWindowRect(h, out r);
    var t = sb.ToString().Replace("\\r"," ").Replace("\\n"," ").Replace("|"," ");
    return h.ToInt64() + "|" + r.Left + "," + r.Top + "," + (r.Right-r.Left) + "x" + (r.Bottom-r.Top) + "|" + t;
  }
}
"@
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
while ($null -ne [Console]::ReadLine()) {
  [Console]::WriteLine([WinProbe]::Info())
}
`;
  const proc = spawn("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", psScript], {
    stdio: ["pipe", "pipe", "ignore"],
    windowsHide: true,
  });

  let queue = [];
  let buf = "";

  proc.stdout.on("data", (chunk) => {
    buf += chunk.toString("utf8");
    let nl;
    while ((nl = buf.indexOf("\n")) !== -1) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      const next = queue.shift();
      if (next) next.resolve(line);
    }
  });

  proc.on("exit", () => {
    while (queue.length) {
      const next = queue.shift();
      next.resolve("");
    }
  });

  return {
    getKey() {
      if (proc.killed || proc.exitCode !== null) return Promise.resolve("");
      return new Promise((resolve) => {
        const timer = setTimeout(() => {
          const idx = queue.findIndex((q) => q.resolve === resolve);
          if (idx !== -1) queue.splice(idx, 1);
          resolve("");
        }, 500);
        queue.push({
          resolve: (val) => {
            clearTimeout(timer);
            resolve(val);
          },
        });
        try {
          proc.stdin.write("\n");
        } catch {
          clearTimeout(timer);
          resolve("");
        }
      });
    },
    close() {
      try {
        proc.kill();
      } catch {
        // Ignore
      }
    },
  };
}

// ---------------------------------------------------------------------------
// Daemon main loop
// ---------------------------------------------------------------------------

async function startDaemon() {
  // Single-instance check
  try {
    await sendControl("ping", 400);
    return;
  } catch {
    // Not running yet — continue startup
  }

  let neruPipe = discoverNeruPipe();
  const winProbe = createWindowProbe();
  // Warm up Win32 probe once on startup
  winProbe.getKey().catch(() => {});

  const cache = new Map(); // windowKey -> { payload, ts, count }
  const capturing = new Set(); // windowKeys currently being snapshotted
  const stats = {
    hits: 0,
    misses: 0,
    captures: 0,
    lastLiveMs: 0,
    lastCaptureMs: 0,
    lastOpenMs: 0,
    lastKey: "",
    currentMode: "idle",
  };

  let returnToScrollAfterHints = false;
  let watchSocket = null;
  let stopping = false;

  function pruneCache() {
    while (cache.size > MAX_CACHE_ENTRIES) {
      const oldestKey = cache.keys().next().value;
      cache.delete(oldestKey);
    }
  }

  function isFresh(entry) {
    return entry && Date.now() - entry.ts < CACHE_TTL_MS;
  }

  async function resolveKey() {
    const key = await winProbe.getKey();
    if (key) return key;
    try {
      const [appRes, winRes] = await Promise.all([
        neruCall(neruPipe, "query-app", [], 1500),
        neruCall(neruPipe, "query-window", [], 1500),
      ]);
      const app = (appRes && appRes.data && appRes.data.bundle_id) || "";
      const w = winRes && winRes.data;
      const rect = w ? `${w.x},${w.y},${w.width}x${w.height}` : "none";
      return `fallback|${rect}|${app}`;
    } catch {
      return "";
    }
  }

  async function captureSnapshotForKey(key) {
    if (!key || capturing.has(key)) return null;
    capturing.add(key);
    try {
      const t0 = Date.now();
      const res = await neruCall(neruPipe, "query-hints", ["--strategy", "axtree"], 8000);
      stats.lastCaptureMs = Date.now() - t0;
      if (!res || !res.success || !res.data || !Array.isArray(res.data.hints) || res.data.hints.length === 0) {
        return null;
      }
      // Make sure user didn't switch windows mid-capture
      const keyAfter = await resolveKey();
      if (keyAfter && keyAfter !== key) {
        return null;
      }
      const entry = {
        key,
        payload: JSON.stringify(res.data),
        count: res.data.hints.length,
        ts: Date.now(),
      };
      cache.delete(key);
      cache.set(key, entry);
      pruneCache();
      stats.lastKey = key;
      stats.captures++;
      return entry;
    } catch {
      return null;
    } finally {
      capturing.delete(key);
    }
  }

  async function openCachedHints(payload) {
    const t0 = Date.now();
    const res = await neruCall(
      neruPipe,
      "hints",
      ["--action", "left_click", "--targets", payload],
      4000
    );
    stats.lastOpenMs = Date.now() - t0;
    if (res && res.success) {
      returnToScrollAfterHints = true;
      stats.currentMode = "hints";
      return true;
    }
    return false;
  }

  async function openLiveRepeatAndCapture(key) {
    // 1. First press behavior: same as Shift+A (live axtree repeat hints)
    const t0 = Date.now();
    const res = await neruCall(
      neruPipe,
      "hints",
      ["--strategy", "axtree", "--action", "left_click", "--repeat"],
      8000
    );
    stats.lastLiveMs = Date.now() - t0;
    if (!res || !res.success) {
      return { ok: false, error: res && res.message };
    }
    returnToScrollAfterHints = true;
    stats.currentMode = "hints";

    // 2. Capture warmed axtree snapshot in the background right away for the next `a` press
    const targetKey = key || (await resolveKey());
    if (targetKey) {
      setTimeout(() => {
        captureSnapshotForKey(targetKey).catch(() => {});
      }, 20);
    }
    return { ok: true, mode: "live_repeat", ms: stats.lastLiveMs };
  }

  async function handleShow(forceRefresh = false) {
    const key = await resolveKey();

    if (!forceRefresh && key) {
      const cached = cache.get(key);
      if (isFresh(cached)) {
        const ok = await openCachedHints(cached.payload);
        if (ok) {
          stats.hits++;
          // Refresh LRU position
          cache.delete(key);
          cache.set(key, cached);
          stats.lastKey = key;
          return { ok: true, hit: true, ms: stats.lastOpenMs, count: cached.count };
        }
        cache.delete(key);
      }
    }

    // Cache miss or forced refresh: run live Shift+A repeat hints & capture snapshot
    stats.misses++;
    return openLiveRepeatAndCapture(key);
  }

  async function handleInvalidate() {
    const key = await resolveKey();
    if (key) cache.delete(key);
    return { ok: true };
  }

  // Subscribe to Neru watch stream (mode return + Alt+Tab refresh + quit cleanup)
  function connectWatch() {
    if (stopping) return;
    let buf = "";
    let replied = false;
    watchSocket = net.connect(neruPipe, () => {
      watchSocket.write(
        JSON.stringify({
          action: "watch",
          args: ["--event", "mode_enter,mode_exit,app_focus,screen_change,quit"],
          protocol: PROTOCOL,
        }) + "\n"
      );
    });

    watchSocket.on("data", (chunk) => {
      buf += chunk.toString("utf8");
      let nl;
      while ((nl = buf.indexOf("\n")) !== -1) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line) continue;
        let msg;
        try {
          msg = JSON.parse(line);
        } catch {
          continue;
        }
        if (!replied) {
          replied = true;
          continue;
        }
        if (msg.event === "snapshot" && msg.status) {
          stats.currentMode = msg.status.mode || "idle";
        } else if (msg.event === "mode_enter") {
          stats.currentMode = msg.mode || stats.currentMode;
        } else if (msg.event === "mode_exit") {
          if (msg.reason !== "switched") {
            stats.currentMode = "idle";
          }
          if (msg.mode === "hints" && returnToScrollAfterHints && msg.reason !== "switched") {
            returnToScrollAfterHints = false;
            neruCall(neruPipe, "scroll", [], 2000)
              .then(() => {
                stats.currentMode = "scroll";
              })
              .catch(() => {});
          }
        } else if (msg.event === "app_focus") {
          if (stats.currentMode === "hints" && returnToScrollAfterHints) {
            // If user Alt+Tabs while in hints, open cached snapshot (or live repeat + capture) for the new app
            setTimeout(async () => {
              if (stopping || stats.currentMode !== "hints" || !returnToScrollAfterHints) return;
              try {
                await handleShow(false);
              } catch {
                // Ignore
              }
            }, APP_FOCUS_REFRESH_DELAY_MS);
          }
        } else if (msg.event === "screen_change") {
          cache.clear();
        } else if (msg.event === "quit") {
          stopping = true;
          winProbe.close();
          server.close();
          process.exit(0);
        }
      }
    });

    watchSocket.on("close", () => {
      if (stopping) return;
      setTimeout(() => {
        if (stopping) return;
        try {
          neruPipe = discoverNeruPipe();
        } catch {
          // Retry shortly
        }
        connectWatch();
      }, 1500);
    });

    watchSocket.on("error", () => {
      // 'close' handler will reconnect
    });
  }

  connectWatch();

  // Local control pipe server
  const server = net.createServer((socket) => {
    let buf = "";
    socket.on("data", async (chunk) => {
      buf += chunk.toString("utf8");
      const nl = buf.indexOf("\n");
      if (nl === -1) return;
      let req;
      try {
        req = JSON.parse(buf.slice(0, nl));
      } catch {
        socket.end(JSON.stringify({ ok: false, error: "bad json" }) + "\n");
        return;
      }
      try {
        let reply;
        if (req.cmd === "ping") {
          reply = { ok: true };
        } else if (req.cmd === "show") {
          reply = await handleShow(false);
        } else if (req.cmd === "refresh") {
          reply = await handleShow(true);
        } else if (req.cmd === "invalidate") {
          reply = await handleInvalidate();
        } else if (req.cmd === "status") {
          reply = {
            running: true,
            neruPipe,
            entries: cache.size,
            cachedWindows: Array.from(cache.keys()),
            stats,
          };
        } else if (req.cmd === "stop") {
          reply = { ok: true };
          socket.end(JSON.stringify(reply) + "\n");
          stopping = true;
          if (watchSocket) watchSocket.destroy();
          winProbe.close();
          server.close();
          process.exit(0);
          return;
        } else {
          reply = { ok: false, error: `unknown cmd: ${req.cmd}` };
        }
        socket.end(JSON.stringify(reply) + "\n");
      } catch (err) {
        socket.end(JSON.stringify({ ok: false, error: String(err && err.message ? err.message : err) }) + "\n");
      }
    });
    socket.on("error", () => {});
  });

  server.listen(CONTROL_PIPE);
}

// ---------------------------------------------------------------------------
// Entrypoint
// ---------------------------------------------------------------------------

const arg = (process.argv[2] || "").toLowerCase();
if (arg) {
  runClient(arg).catch(() => process.exit(1));
} else {
  startDaemon().catch(() => process.exit(1));
}
