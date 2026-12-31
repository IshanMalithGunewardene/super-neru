# Neru Navigation & Key Guide

Quick reference for your custom Vimium-style **Neru** setup on Windows.

- **Config file:** `C:\Users\Ishan Malith\AppData\Roaming\neru\config.toml`
- **Program folder:** `C:\Users\Ishan Malith\Downloads\neru-windows-amd64\bin\neru.exe`

---

## 1. Basic Workflow

1. Press **`Ctrl+Space`** (or **`Escape`**) from anywhere to enter **NORMAL** mode (`-- NORMAL --` badge).
2. In **NORMAL** mode:
   - Press **`a`** to show clickable **Hints** on the active window/tab. Type a label to left-click it.
   - Use **`h`/`j`/`k`/`l`** (`Shift+H/J/K/L` for fast) to move the mouse cursor; arrows also work as backup.
   - Use **`n`** / **`p`** for gentle slow reading scroll (**`Shift+N`** / **`Shift+P`** for fast scroll).
   - Click directly at the cursor with **`f`** (left), **`s`** (right), or **`d`** (middle).
3. Press **`i`** (or **`Escape`**) to return to **INSERT** mode (`idle`) for normal typing.

> **Note on global `Escape`:** Because `Escape` is bound globally to enter NORMAL mode, other apps (dialogs, menus, editors, fullscreen video) will not receive bare `Escape` while you are in INSERT mode. Remove `"Escape" = "scroll"` from `[hotkeys]` in `config.toml` if you prefer using only `Ctrl+Space`.

---

## 2. Global Hotkeys (from INSERT / `idle` mode)

| Key | Action |
|---|---|
| `Ctrl+Space` | Enter **NORMAL** mode |
| `Escape` | Enter **NORMAL** mode |
| `Ctrl+Shift+Space` | Pixel-based `segment` Hints fallback (for apps without accessibility trees) |
| `Ctrl+Shift+G` | Grid mode |
| `Ctrl+Shift+C` | Recursive Grid mode |
| `Ctrl+Shift+B` | Bisect mode |

---

## 3. NORMAL Mode (`-- NORMAL --`)

### Home-Row Actions & Hints
| Key | Action |
|---|---|
| `a` | First press in a program: live `axtree` hints (single-click, closes after select) + auto-cache. Next press: instant cached hints (~50 ms IPC open) |
| `Ctrl+A` | Force fresh live `axtree` scan & update cache for this program |
| `Shift+A` | Open **Hints** in repeat mode (click multiple elements, then return to NORMAL) |
| `s` | **Right click** at cursor |
| `d` | **Middle click** at cursor |
| `f` | **Left click** at cursor |
| `c` | Left click at cursor (alias) |
| `r` | Right click at cursor (alias) |
| `i` or `Escape` | Exit to **INSERT** mode (`idle`) for normal typing |

### Scrolling
| Key | Action |
|---|---|
| `n` / `p` | Slow reading scroll down / up (`15 px`, repeats while held) |
| `Shift+N` / `Shift+P` | Fast scroll down / up (`180 px` — 12× faster, repeats while held) |
| `u` / `PageUp` | Page up |
| `PageDown` | Page down |
| `gg` | Jump to top of page |
| `Shift+G` | Jump to bottom of page |

*(Note: `d` is bound to middle click; use `n` / `p` or `PageDown` / `PageUp` for scrolling.)*

### Mouse Cursor Movement & Click/Drag
| Key | Action |
|---|---|
| `h` / `j` / `k` / `l` | Move cursor left / down / up / right `10 px` (holding accelerates up to `4×` over `500 ms`) |
| `Shift+H` / `Shift+J` / `Shift+K` / `Shift+L` | Fast move cursor `40 px` (holding accelerates up to `4×` over `500 ms`) |
| `Ctrl+H` / `Ctrl+Left` | Move mouse pointer to previous monitor |
| `Ctrl+L` / `Ctrl+Right` | Move mouse pointer to next monitor |
| `Up` / `Down` / `Left` / `Right` | Backup: move cursor `10 px` (accelerates when held) |
| `Shift+Up` / `Shift+Down` / `Shift+Left` / `Shift+Right` | Backup: fast move cursor `40 px` (accelerates when held) |
| `Shift+R` | Right click |
| `Shift+M` | Middle click |
| `Shift+I` | Hold left mouse button down (start drag) |
| `Shift+U` | Release left mouse button (end drag) |

---

## 4. HINTS Mode (`-- HINTS --`)

Hints use the clean **`axtree` strategy** (with `max_depth = 30` and trimmed `clickable_roles` so only real buttons, links, tabs, and inputs get labeled — zero garbage hints on videos or thumbnails) and display in **saturated red** text (`#E60000` light / `#FF2E2E` dark, matched characters `#B30000`). Use `Ctrl+Shift+Space` for pixel-based `segment` hints on apps without accessibility support.

- **Per-program snapshot cache (`super-neru-cache.js`):** Zero background polling or pre-warming. The **first** time you press **`a`** in a program/window, it runs live single-click `axtree` hints (closes cleanly right after selecting a hint) and captures the warmed snapshot right after hints open. Every **subsequent** press of **`a`** in that program/window opens those cached hints in **~50 ms** IPC time (vs. **~1.8 s** cold). Holds up to 64 snapshots keyed by `HWND + bounds + exact window/tab title` (10 min TTL). Press **`Ctrl+A`** anytime to force a fresh live scan and update the cache.

| Key | Action |
|---|---|
| Type hint label | Left-click the element (when opened via `a` or `Shift+A`) |
| `/` | Search hints by text |
| `Tab` / `Shift+Tab` | Cycle to next / previous hint |
| `Backspace` | Delete last typed hint character |
| `Alt+Tab` | Switch to another program; hints automatically re-scan the newly focused window |
| `Escape` | Cancel hints (returns to NORMAL if opened with `a` / `Shift+A`) |
| `Arrow keys` | Nudge cursor `10 px` |
| `Shift+L` / `Shift+R` / `Shift+M` | Left / right / middle click |
| `Shift+I` / `Shift+U` | Left mouse down / up (drag) |

- **Auto-refresh:** Disabled (`[hints.auto_refresh] enabled = false`) to avoid background UIA slowdowns on video/animated pages like YouTube.
- **App-switch refresh:** `[hooks] on_app_focus = "action refresh_hints"` still re-scans hints automatically whenever you `Alt+Tab` to another window while in Hints mode (does nothing when you are in INSERT/NORMAL mode).

---

## 5. Useful Commands (PowerShell)

Run these from PowerShell using the Neru binary:

```powershell
$neru = "C:\Users\Ishan Malith\Downloads\neru-windows-amd64\bin\neru.exe"

& $neru status           # Check if Neru is running and current mode
& $neru config validate  # Check config.toml for errors
& $neru config reload    # Apply changes to config.toml without restarting
& $neru doctor           # Run diagnostics (hotkeys, permissions, warnings)
& $neru stop             # Pause Neru (stays running)
& $neru start            # Resume Neru
& $neru launch           # Start the Neru daemon
```

---

## 6. Customization Tips

- **Adjust cursor speed / acceleration:** Edit `[held_repeat]` in `config.toml` (`accel_max_multiplier`, `accel_ramp_ms`, `interval_ms`) and the `40` px values on `Shift+Up/Down/Left/Right` under `[scroll.hotkeys]`.
- **Adjust scroll speed:** Edit `scroll_step`, `scroll_step_half`, and `scroll_step_full` under `[scroll]`.
- **Adjust hint colors:** Edit `[theme.light]` / `[theme.dark]` (`text`) and `[hints.ui]` (`matched_text_color`).
- **Adjust indicator badge text/colors:** Edit `[mode_indicator.scroll]` and `[mode_indicator.hints]`. Note that Neru's built-in indicator follows the mouse cursor (`indicator_x_offset` / `indicator_y_offset` under `[mode_indicator.ui]`).
- After any edit to `config.toml`, run `& $neru config validate` and `& $neru config reload` (or reload from the Neru tray icon).
