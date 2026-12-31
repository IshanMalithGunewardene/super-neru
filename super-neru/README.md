# super-neru

A **Vimium-style Windows configuration and ready-to-run release bundle** built on top of [y3owk1n/neru](https://github.com/y3owk1n/neru), tuned to feel natural, fast, and effortless across every Windows app — not just browsers.

## Why `super-neru`?

Out of the box, Neru requires holding multi-key chords like `Ctrl+Shift+Space` to enter Hints mode, doesn't keep Hints open across `Alt+Tab`, uses lower-contrast hint colors, and starts with held-key acceleration turned off.

`super-neru` reshapes it into a single, intuitive **Normal → Hints / Click → Insert** loop modeled after the Vimium Chrome extension, so your left hand stays comfortably on the home row (`a` `s` `d` `f`) and your right hand steers scrolling and pointer movement effortlessly.

## What Changed (and Why It Feels Better)

| Change | Before (default Neru) | Now (`super-neru`) | Why it helps |
| --- | --- | --- | --- |
| **Entry to NORMAL mode** | `Ctrl+Shift+S` for scroll, `Ctrl+Shift+Space` for hints | `Ctrl+Space` or `Escape` enters **NORMAL** mode (`-- NORMAL --`) | Feels immediately like Vimium — one quick tap enters navigation mode anywhere. |
| **Exit to INSERT mode** | `Escape` only | `i` or `Escape` returns to **INSERT** (`idle`) | Muscle memory matches Vim; typing resumes immediately. |
| **One-hand home-row actions** | No single-key hints/click cluster in scroll mode | `a` = Hints (auto left-click), `Shift+A` = repeat Hints, `s` = Right click, `d` = Middle click, `f` = Left click (`c`/`r` also kept as aliases) | Keep your left hand resting on `a s d f` without reaching for `Shift+L/R/M`. |
| **Auto return to NORMAL after hints** | Exits straight to `idle` | `a` / `Shift+A` run `wait_for_mode_exit` then return to **NORMAL** | Chain clicks, scrolls, and navigation without re-entering Normal mode every time. |
| **Saturated red hint labels** | Theme-muted default text | `#E60000` (light) / `#FF2E2E` (dark), matched chars `#B30000`, distinct `-- NORMAL --` & `-- HINTS --` badges | Hints pop immediately against busy web pages, IDEs, and dark UIs. |
| **Seamless `Alt+Tab` hint refresh** | `Alt+Tab` could be swallowed or leave stale hints | `passthrough_unbounded_keys = true`, `should_exit_after_passthrough = false`, `on_app_focus = "action refresh_hints"`, `[hints.auto_refresh]` enabled | Switch windows with `Alt+Tab` while in Hints mode and hints automatically re-scan the newly focused app. |
| **Cursor navigation (`h`/`j`/`k`/`l`)** | Arrows for cursor, `h`/`j`/`k`/`l` for scroll | `h`/`j`/`k`/`l` = `10 px`, `Shift+H/J/K/L` = `40 px`, `[held_repeat]` ramps up to `4×` over `500 ms` (arrows kept as backup) | Both hands stay on the home row — precise taps and fast sweeps without leaving `hjkl`. |
| **Scrolling (`n` / `p`)** | `d` / `u` page scroll | `n` / `p` = gentle reading scroll (`15 px`), `Shift+N` / `Shift+P` = fast scroll (`180 px` — 12× faster, repeats while held; `PageDown`/`PageUp`/`gg`/`Shift+G` also kept) | Frees `d` for middle click while giving comfortable slow reading scroll and fast scroll. |
| **Multi-monitor jumping** | Manual cursor travel or separate mode | `Ctrl+H` / `Ctrl+Left` and `Ctrl+L` / `Ctrl+Right` jump directly between monitors (`move_monitor`) | Effortless multi-monitor navigation without leaving Normal mode. |
| **Instant cached `axtree` Hints (`super-neru-cache.js`)** | `axtree` (~1.5–2 s every press) | Clean `axtree` (`max_depth = 30`, trimmed roles, `auto_refresh = false`) + pre-warming snapshot cache (`a` = cached, `Ctrl+A` = force fresh, `Ctrl+Shift+Space` = `segment` fallback) | **~66 ms** IPC open (**~27× faster** on hit) with **zero** garbage labels on videos/thumbnails and smart tab/scroll/app invalidation. |
| **Windows quick reference** | Check online docs | Bundled [`NERU_GUIDE.md`](./NERU_GUIDE.md) | Offline cheat sheet for every key, command, and tweak. |

## Quick Start (Windows)

1. Download **`super-neru-windows-amd64-v1.0.0.zip`** from the [Releases](https://github.com/IshanMalithGunewardene/super-neru/releases) page and extract it.
2. Copy `config.toml` to:
   ```powershell
   %APPDATA%\neru\config.toml
   ```
   *(If Neru is already running, reload without restarting:)*
   ```powershell
   .\bin\neru.exe config validate
   .\bin\neru.exe config reload
   ```
3. Launch Neru:
   ```powershell
   .\bin\neru.exe launch
   ```
4. Read [`NERU_GUIDE.md`](./NERU_GUIDE.md) for the complete keymap and tips.

> **Note on global `Escape`:** In `config.toml`, `"Escape" = "scroll"` is bound globally so pressing `Escape` in Insert mode drops straight into NORMAL mode (just like Vimium). If you need bare `Escape` to reach dialogs, menus, or editors directly, remove `"Escape" = "scroll"` from `[hotkeys]` and use `Ctrl+Space` instead.

## Base Build & Credits

- Built as a configuration-first fork of [y3owk1n/neru](https://github.com/y3owk1n/neru) — all credit for Neru itself belongs to its author and contributors.
- Packaged binary version: `nightly-20261231003940-e4aaa90` (Windows `amd64`, MIT license inherited from upstream).
- Full key reference: [`NERU_GUIDE.md`](./NERU_GUIDE.md).
- Config file: [`config.toml`](./config.toml).
