# super-neru

A **Vimium-style Windows fork and ready-to-run bundle** of [y3owk1n/neru](https://github.com/y3owk1n/neru), preconfigured for fast, effortless, one-hand keyboard navigation across every Windows application.

- **Latest Release:** [`v1.0.0` (`super-neru-windows-amd64-v1.0.0.zip`)](https://github.com/IshanMalithGunewardene/super-neru/releases/tag/v1.0.0)
- **Full Preset Docs:** [`super-neru/README.md`](super-neru/README.md) · [`super-neru/NERU_GUIDE.md`](super-neru/NERU_GUIDE.md) · [`super-neru/config.toml`](super-neru/config.toml)

---

## Install (Windows 10 / 11)

1. **Download the release**
   Go to the [Releases page](https://github.com/IshanMalithGunewardene/super-neru/releases/tag/v1.0.0) and download **`super-neru-windows-amd64-v1.0.0.zip`**.
2. **Extract the archive**
   Extract it to a permanent folder, for example `C:\Tools\super-neru-windows-amd64`.
3. **Copy the configuration file**
   In PowerShell (run from inside the extracted folder):
   ```powershell
   New-Item -ItemType Directory -Force "$env:APPDATA\neru" | Out-Null
   Copy-Item ".\config.toml" "$env:APPDATA\neru\config.toml" -Force
   ```
4. **Launch `super-neru`**
   ```powershell
   .\bin\neru.exe launch
   ```
   *(If Neru is already running, reload instead of restarting:)*
   ```powershell
   .\bin\neru.exe config validate
   .\bin\neru.exe config reload
   ```
5. **(Optional) Check status & run diagnostics**
   ```powershell
   .\bin\neru.exe status
   .\bin\neru.exe doctor
   ```

> **Note on global `Escape`:** By default, `"Escape" = "scroll"` is bound globally so pressing `Escape` in Insert mode drops straight into **NORMAL** mode (like Vimium). If you need bare `Escape` to reach dialogs, menus, editors, or fullscreen video directly, remove `"Escape" = "scroll"` from `[hotkeys]` in `%APPDATA%\neru\config.toml` and use `Ctrl+Space` instead.

---

## How to Use It

`super-neru` turns your whole desktop into a simple **3-step Vimium loop**:

1. **Enter NORMAL mode** — Press **`Ctrl+Space`** (or **`Escape`**) from any app. A dark slate **`-- NORMAL --`** badge appears.
2. **Navigate, scroll, or click**
   - Press **`a`** to pop up **red hint labels** on the active window/tab (`-- HINTS --`). Type a label to **left-click** it — you automatically return to **NORMAL** mode afterward.
   - Switch programs with **`Alt+Tab`** while in Hints mode and Neru **automatically re-scans** the newly focused window.
   - Keep your left hand on **`s` / `d` / `f`** to right-, middle-, or left-click directly at the cursor.
   - Use **`h` / `j` / `k` / `l`** (`Shift+H/J/K/L` for fast) to steer the cursor — holding ramps up to **`4×`** speed (arrow keys also work as backup).
   - Scroll with **`n`** / **`p`** for gentle reading scroll (`15 px`), or **`Shift+N`** / **`Shift+P`** for fast scroll (`180 px` — 12× faster, repeats while held).
   - Jump between monitors with **`Ctrl+H` / `Ctrl+L`** (or **`Ctrl+Left` / `Ctrl+Right`**).
3. **Return to INSERT mode** — Press **`i`** (or **`Escape`**) in NORMAL mode to go back to normal typing (`idle`).

---

## Shortcut Keys Added in `super-neru`

### Global Hotkeys (from INSERT / `idle` mode)

| Key | Action |
| --- | --- |
| `Ctrl+Space` | Enter **NORMAL** mode (`-- NORMAL --`) |
| `Escape` | Enter **NORMAL** mode (`-- NORMAL --`) |
| `Ctrl+Shift+Space` | Pixel-based `segment` Hints fallback (for apps without accessibility trees) |
| `Ctrl+Shift+G` | Grid mode |
| `Ctrl+Shift+C` | Recursive Grid mode |
| `Ctrl+Shift+B` | Bisect mode |

### NORMAL Mode (`-- NORMAL --`)

#### Home-Row Hints & Clicks
| Key | Action |
| --- | --- |
| `a` | First press in a program: live `axtree` hints (single-click, closes after select) + auto-cache. Next press: instant cached hints (~50 ms IPC open) |
| `Ctrl+A` | Force fresh live `axtree` scan & update cache for this program |
| `Shift+A` | Open **Hints** in repeat mode (multi-click, then return to NORMAL) |
| `s` | **Right click** at cursor |
| `d` | **Middle click** at cursor *(replaces `d = page_down`; use `PageDown`)* |
| `f` | **Left click** at cursor |
| `c` | Left click at cursor (alias) |
| `r` | Right click at cursor (alias) |
| `i` or `Escape` | Return to **INSERT** mode (`idle`, normal typing) |

#### Cursor Movement, Multi-Monitor & Drag
| Key | Action |
| --- | --- |
| `h` / `j` / `k` / `l` | Move cursor left / down / up / right `10 px` (holding accelerates up to `4×` over `500 ms`) |
| `Shift+H` / `Shift+J` / `Shift+K` / `Shift+L` | Fast move cursor `40 px` (holding accelerates up to `4×` over `500 ms`) |
| `Ctrl+H` / `Ctrl+Left` | Move mouse pointer to **previous monitor** |
| `Ctrl+L` / `Ctrl+Right` | Move mouse pointer to **next monitor** |
| `Arrow keys` / `Shift+Arrow` | Backup cursor movement (`10 px` / `40 px`, accelerates when held) |
| `Shift+R` / `Shift+M` | Right / middle click |
| `Shift+I` / `Shift+U` | Hold left mouse button down / release (drag) |

#### Scrolling
| Key | Action |
| --- | --- |
| `n` / `p` | Slow reading scroll down / up (`15 px`, repeats while held) |
| `Shift+N` / `Shift+P` | Fast scroll down / up (`180 px` — 12× faster, repeats while held) |
| `u` / `PageUp` | Page up |
| `PageDown` | Page down |
| `gg` / `Shift+G` | Jump to top / bottom of page |

### HINTS Mode (`-- HINTS --`, saturated red text, clean cached `axtree`)

> **Per-program snapshot cache (`super-neru-cache.js`):** Clean `axtree` (`max_depth = 30`, trimmed `clickable_roles`, zero fake hints on YouTube videos/thumbnails) with zero background polling:
> - **1st press of `a` in a program/window:** runs live single-click `axtree` hints (closes cleanly after selecting a hint) and automatically captures the warmed snapshot for that program/window.
> - **Next press of `a` in that program/window:** opens the cached snapshot instantly (**~50 ms** IPC vs. **~1.8 s** live scan).
> - Keeps up to **64 snapshots** keyed by `HWND + bounds + exact window/tab title` (`10 min` TTL) — switching between programs keeps each program's cache intact.
> - Auto-invalidates on page jumps (`Shift+N/P`, `u`, `PageUp`, `PageDown`, `gg`, `Shift+G`) and screen changes. Press **`Ctrl+A`** to force a fresh live scan and update the cache anytime.
> - `Ctrl+Shift+Space` provides pixel-based `segment` hints as a fallback for apps without accessibility trees.

| Key | Action |
| --- | --- |
| Type hint label | Left-click element (when opened via `a` or `Shift+A`) |
| `/` | Search hints by text |
| `Tab` / `Shift+Tab` | Cycle next / previous hint |
| `Backspace` | Delete last typed hint character |
| `Alt+Tab` | Switch program — automatically re-scans hints on the newly focused app |
| `Escape` | Exit hints (returns to NORMAL when opened via `a` / `Shift+A`) |
| `Arrow keys` | Nudge cursor `10 px` |
| `Shift+L` / `Shift+R` / `Shift+M` | Left / right / middle click |
| `Shift+I` / `Shift+U` | Hold left mouse button down / release (drag) |

---

<details>
<summary><strong>Upstream Neru Documentation</strong> (click to expand)</summary>

<div align="center">

<img src="assets/neru-appicon.png" alt="Neru" width="80" />

# Neru

Hints, grids and vim keys for your whole desktop. Free, open source, one binary, one TOML file.

[![Latest Release](https://img.shields.io/github/v/release/y3owk1n/neru?style=flat-square)](https://github.com/y3owk1n/neru/releases)
[![License](https://img.shields.io/github/license/y3owk1n/neru?style=flat-square)](LICENSE)
[![Discord](https://img.shields.io/discord/1502261043701874698?style=flat-square&label=discord)](https://discord.gg/KZwnwr9dz6)
[![Sponsor](https://img.shields.io/badge/sponsor-%E2%9D%A4-30363D?style=flat-square)](https://github.com/sponsors/y3owk1n)

|     macOS 14+     |   Linux (X11, Wayland)   |     Windows 10+     |
| :---------------: | :----------------------: | :-----------------: |
|     Stable ✅     |        Stable ✅         |      Stable ✅      |

<sub>[What works where](docs/reference/platform-support.md#capability-matrix)</sub>

</div>

---

https://github.com/user-attachments/assets/322e2666-d961-46a9-bd7c-39e42fda8819

Neru does what Vimium does in the browser, for every app, window, menu bar and dock item on your screen. Press a hotkey, type the label on the element you want, and the cursor jumps there and clicks.

## Why Neru

- **Works where accessibility trees don't.** Grid modes split the screen itself, so they work in canvases, games and remote desktops. Hints use the accessibility tree, on-device OCR, or a pure-Go scan of the screen image.
- **Fast.** The event tap sees every keystroke, so Neru treats any added latency as a bug.
- **No per-app hacks.** Neru ships good defaults. You can add per-app overrides, and Neru applies them when focus changes.
- **Scriptable.** Hotkeys, the `neru` CLI and the IPC socket run the same commands. A binding works unchanged from skhd, Hammerspoon, Raycast or a shell script.
  - Hooks run your commands when a mode opens or closes, the focused app changes, or Neru pauses.
  - `neru watch` streams the same events live, filtered with `--event`.
  - `neru query` reports displays, the cursor and hint targets. The status and query commands take `--json` for scripts.
  - The IPC protocol is versioned, with JSON schemas and a Go client package.
- **Private.** OCR and element detection run on-device. No telemetry, no accounts, and typed text never reaches the log.
- **Fails loudly.** A mistyped command, action name or mode flag in a binding fails config validation, so you find out before you press the key.

## Install

```bash
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/y3owk1n/neru/main/scripts/install.sh | bash
```

```powershell
# Windows
irm https://raw.githubusercontent.com/y3owk1n/neru/main/scripts/install.ps1 | iex
```

Run it again to update. Homebrew, oku, Nix, prebuilt binaries, building from source, [agent skills](docs/guide/installation.md#set-up-with-an-agent) and uninstalling are in [Installation](docs/guide/installation.md).

## Quick start

Run `neru launch`, grant the permissions `neru doctor` asks for, then press
`Primary+Shift+Space` for hints. The full first run, including Linux, is in
[Getting started](docs/guide/getting-started.md).

## Modes

<table>
<tr>
<td align="center" width="50%">
<img src="https://github.com/user-attachments/assets/4327c027-d3c8-4915-a740-a0c9c46b386d" alt="Hints Mode" /><br/>
<sub><b>Hints</b></sub>
</td>
<td align="center" width="50%">
<img src="https://github.com/user-attachments/assets/3b8a4ccb-f102-4971-902e-c4097d14afe5" alt="Vim Mode" /><br/>
<sub><b>Vim</b></sub>
</td>
</tr>
<tr>
<td align="center" width="50%">
<img src="https://github.com/user-attachments/assets/f72b43fb-9745-4c17-a80d-15ca4077a5a2" alt="Recursive Grid Mode" /><br/>
<sub><b>Recursive Grid</b></sub>
</td>
<td align="center" width="50%">
<img src="https://github.com/user-attachments/assets/6b18396a-9bb8-4d1b-a8f8-270c19c0f727" alt="Bisect Mode" /><br/>
<sub><b>Bisect</b></sub>
</td>
</tr>
<tr>
<td align="center" colspan="2">
<img src="https://github.com/user-attachments/assets/b0759650-a3fa-43f3-9123-237124afe870" alt="Grid Mode" width="50%" /><br/>
<sub><b>Grid</b></sub>
</td>
</tr>
</table>

| Mode                  | Default hotkey        | How it works                                                    | Best for                                    |
| :-------------------- | :-------------------- | :-------------------------------------------------------------- | :------------------------------------------ |
| **Recursive Grid** ⭐ | `Primary+Shift+C`     | Split 3x3 and pick cell after cell until the cursor lands       | Anything, including canvases and games      |
| **Bisect**            | `Primary+Shift+B`     | `hjkl` keep a half, `yubn` a quadrant, until the cursor lands   | Anything, without reading labels            |
| **Hints**             | `Primary+Shift+Space` | Labels every target via accessibility tree, OCR or a pixel scan | Native apps, Electron, browsers, Figma      |
| **Grid**              | `Primary+Shift+G`     | Type a row and column label to jump to a cell                   | Coarse jumps across big monitors            |
| **Scroll**            | `Primary+Shift+S`     | `j`/`k`, `u`/`d`, `gg`/`G`, `h`/`l` in any scroll view          | Reading without lifting your hands          |
| **Vim**               | unbound               | Reads the screen's text and moves a cursor over it with vim keys | Selecting, copying and editing any app's text |
| **Monitor Select**    | disabled, unbound     | Labels each display, type one to jump                           | Multi-monitor setups                        |
| **Your own**          | unbound               | A name, an indicator and a key table you declare in config      | Window management layers, app-specific keys |

`Primary` is `Cmd` on macOS and `Ctrl` on Linux and Windows. Linux ships without these defaults, so they don't collide with terminal shortcuts. You can remap any binding.

In hints, the grids, bisect and scroll you can left, right and middle click, double and triple click, drag with any button, and hold sticky modifiers. Vim has its own keys for clicks and drags. `[held_repeat]` adds held-key glide, with optional acceleration.

## Configuration

Everything is one TOML file. Apply edits with `neru config reload`, or change one value with `neru config set`.

```toml
[hotkeys]
"Primary+Shift+Space" = "hints --action left_click"   # click on select, Vimium style
"Primary+Shift+W" = "mode window"

[macros]
click_and_exit = ["action left_click --bail-on-error", "idle"]

[[hints.app_configs]]
bundle_id = "com.brave.Browser"   # bundle ID on macOS, WM_CLASS or app_id on Linux, full executable path on Windows
hotkeys = { "Return" = "macro click_and_exit" }

[modes.window]
indicator = "Window"

[modes.window.hotkeys]
"h" = "exec yabai -m window --focus west"
"l" = "exec yabai -m window --focus east"
```

Each hotkey command is also a shell command:

```bash
neru hints --role button --text save   # only buttons whose text matches
neru --timeout 60 run "action save_cursor_pos" "hints --action left_click" \
         "action wait_for_mode_exit" "action restore_cursor_pos"
neru config set hints.strategy contour
neru doctor                            # diagnose permissions and backends
```

Themes, indicators, smooth cursor and scroll, virtual pointer, app exclusions and screen-share hiding are options too.

## Build on Neru

Status bars, launchers and voice tools can follow Neru and drive it:

```bash
neru watch --event mode_enter,mode_exit   # one JSON line per mode change
```

```go
neru := client.New()   // github.com/y3owk1n/neru/v2/client
status, err := neru.Status(ctx)
_, err = neru.Send(ctx, "hints", "--action", "left_click")
```

Which interface fits which tool is in [Build on Neru](docs/guide/integrations.md). With a coding agent, the `neru-build-integration` [skill](docs/guide/installation.md#set-up-with-an-agent) writes and tests one against your installed version.

## Documentation

Read the docs at **[neru.kylewong.my](https://neru.kylewong.my/)**,
or browse [docs/](docs/README.md) here on GitHub.

## Community

> _"neru: the ACTUAL BEST app for ditching mouse"_

[![Community YouTube Review](https://img.youtube.com/vi/OFnpYTDA2gY/maxresdefault.jpg)](https://www.youtube.com/watch?v=OFnpYTDA2gY)

- [Community projects](docs/project/community-projects.md): tools and setups built with Neru, and a browser game to practice with.
- [Community configs](docs/project/showcases.md): setups shared by users.
- [Discord](https://discord.gg/KZwnwr9dz6): questions and setups.

## Contributing

Bug reports, especially on Linux and Windows, and pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

## Support the project

If Neru is part of your workflow, [sponsor it](https://github.com/sponsors/y3owk1n). Need only window management? [mimi](https://github.com/y3owk1n/mimi) is Neru's window and space features as a standalone tool.

## License

MIT. See [LICENSE](LICENSE).

<div align="center">
<br/>

Made with ❤️ by <a href="https://github.com/y3owk1n">y3owk1n</a>

</div>

</details>
