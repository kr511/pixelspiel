#!/usr/bin/env python3
"""„Jenseits der Zeit“ von Anfang bis Ende durch die Oberfläche spielen, mit Video, Bildern und Protokoll.

Die Route (Züge, Antworten, erwarteter Spielstand nach jedem Zug) kommt aus scripts/beyond-playthrough.mjs.
Der Bot läuft wie eine Spielerin: Pfeiltasten, E, Tasche (I), Akte (K), Hinweis (H), Rätsel über ihre Knöpfe.
Nach jedem Zug vergleicht er den gespeicherten Stand mit dem der Engine. Weicht er ab, wird das als Befund
notiert und der erwartete Stand geladen, damit der Rest trotzdem gespielt wird.

  npm run dev   (oder ein anderer Vite-Server)
  python scripts/beyond-playthrough.py --base-url http://localhost:5174/ --output /tmp/beyond-run

Ergebnis in --output: video/*.webm, shots/NNN-*.png, protokoll.md, befunde.json
"""
import argparse
import importlib.util
import json
import re
import subprocess
import time
from collections import deque
from pathlib import Path

from playwright.sync_api import TimeoutError as PlaywrightTimeout, sync_playwright

ROOT = Path(__file__).resolve().parent.parent
_spec = importlib.util.spec_from_file_location("check", ROOT / "scripts" / "check-game-browser.py")
check = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(check)


def route():
    return json.loads(subprocess.check_output(
        ["node", "--experimental-strip-types", "--no-warnings", "scripts/beyond-playthrough.mjs"], cwd=ROOT))


def signature(save):
    return {
        "flags": sorted(save["flags"]), "items": sorted(save["items"]), "used": sorted(save["used"]),
        "evidence": sorted(save["evidence"]), "conclusions": sorted(save["conclusions"]), "fragments": sorted(save["fragments"]),
        "puzzles": dict(sorted((k, v["status"]) for k, v in save["puzzles"].items())),
        "completed": bool(save.get("completedAt")), "place": save["place"],
    }


def diff(want, got):
    out = []
    for key in want:
        a, b = want[key], got.get(key)
        if a == b:
            continue
        if isinstance(a, list):
            missing, extra = sorted(set(a) - set(b or [])), sorted(set(b or []) - set(a))
            out.append(f"{key}: fehlt {missing} · zu viel {extra}")
        elif isinstance(a, dict):
            out.append(f"{key}: " + ", ".join(f"{k} {a.get(k)}→{(b or {}).get(k)}" for k in sorted(set(a) | set(b or {})) if a.get(k) != (b or {}).get(k)))
        else:
            out.append(f"{key}: erwartet {a}, ist {b}")
    return out


class Bot:
    def __init__(self, page, data, out, log):
        self.page, self.data, self.out, self.log = page, data, out, log
        self.grid_n = data["grid"]
        self.trusting = set(data["trusting"])
        self.lines = []
        self.shot_no = 0

    # ------------------------------------------------------------ helpers
    def shot(self, name):
        self.shot_no += 1
        path = self.out / "shots" / f"{self.shot_no:03d}-{re.sub(r'[^a-z0-9-]+', '-', name.lower())[:50]}.png"
        self.page.screenshot(path=str(path))
        return path.name

    def save(self):
        raw = self.page.evaluate("localStorage.getItem('felice-elias.beyond.v1')")
        return json.loads(raw) if raw else None

    def visible(self, selector):
        loc = self.page.locator(selector)
        return loc.count() > 0 and loc.first.is_visible()

    def player(self):
        return check.point(self.page)

    # ------------------------------------------------------------ scenes
    def settle(self, max_steps=400):
        """Reads and answers everything the game shows until Felice can walk again (or a puzzle panel is open)."""
        quiet = 0
        for _ in range(max_steps):
            page = self.page
            if self.visible('[data-testid="dialogue-box"]'):
                quiet = 0
                text_box = page.get_by_test_id("dialogue-text")
                # Let the typewriter finish (a click shows the whole line).
                if text_box.get_attribute("data-complete") != "true":
                    text_box.click()
                    page.wait_for_timeout(120)
                try:  # the box may close between the check and the read
                    speaker = page.locator("#fx-dialogue-speaker").inner_text(timeout=1500) if page.locator("#fx-dialogue-speaker").count() else ""
                    text = text_box.inner_text(timeout=1500).strip()
                except PlaywrightTimeout:
                    continue
                if not self.lines or self.lines[-1] != (speaker, text):
                    self.lines.append((speaker, text))
                choices = page.get_by_test_id("dialogue-choice")
                if choices.count():
                    labels = [choices.nth(i).get_attribute("data-choice") for i in range(choices.count())]
                    pick = next((i for i, label in enumerate(labels) if label in self.trusting), 0)
                    self.lines.append(("→ Felice wählt", labels[pick] + (f"   (andere: {' | '.join(l for i, l in enumerate(labels) if i != pick)})" if len(labels) > 1 else "")))
                    choices.nth(pick).click()
                else:
                    text_box.click()
                page.wait_for_timeout(160)
                continue
            if self.visible('[data-testid="adv-film"]'):
                # Filmed scenes: let the first seconds run (they are in the video), screenshot, then skip.
                quiet = 0
                film = page.get_by_test_id("adv-film")
                self.lines.append(("🎞 Film", film.get_attribute("aria-label") or ""))
                page.wait_for_timeout(2500)
                self.shot("film")
                try:
                    film.get_by_role("button", name=re.compile("Überspringen")).click(timeout=2000)
                    film.wait_for(state="detached", timeout=5000)
                except PlaywrightTimeout:
                    pass
                continue
            if self.visible('[data-testid="adv-letter-reader"]'):
                quiet = 0
                reader = page.get_by_test_id("adv-letter-reader")
                self.lines.append(("✉ Brief", reader.locator(".adv-paper").inner_text().strip()))
                self.shot("brief")
                done = reader.get_by_test_id("adv-letter-done")
                (done if done.count() else reader.locator(".adv-letter-actions button").first).click()
                page.wait_for_timeout(400)
                continue
            if self.visible('[data-testid="adv-credits"]'):
                quiet = 0
                credits = page.get_by_test_id("adv-credits")
                stage = credits.get_attribute("data-stage")
                self.lines.append((f"🎬 Abspann ({stage})", credits.inner_text().strip()[:2000]))
                self.shot(f"abspann-{stage}")
                if stage == "credits":
                    page.get_by_test_id("adv-roll").evaluate("e => { e.scrollTop = e.scrollHeight; e.dispatchEvent(new WheelEvent('wheel')); }")
                    page.wait_for_timeout(400)
                    page.get_by_role("button", name="Abenteuer abschließen").click()
                else:
                    credits.locator(".memory-primary").first.click()
                page.wait_for_timeout(500)
                continue
            if self.visible('[data-testid="adv-puzzle"]'):
                return "puzzle"
            if self.visible('[data-testid="adv-reward"]'):
                quiet = 0
                page.wait_for_timeout(300)
                continue
            # A modal we did not open on purpose (bag, journal, hint): close it.
            if page.locator("dialog[open]").count():
                quiet = 0
                page.keyboard.press("Escape")
                page.wait_for_timeout(250)
                continue
            quiet += 1
            if quiet >= 4:
                return "idle"
            page.wait_for_timeout(200)
        raise AssertionError("Szene endet nicht")

    # ------------------------------------------------------------ walking
    def cell(self, p):
        n = self.grid_n
        return min(n - 1, max(0, int(p["y"] * n))), min(n - 1, max(0, int(p["x"] * n)))

    def path(self, grid, start, goal):
        n = self.grid_n
        free = lambda rc: 0 <= rc[0] < n and 0 <= rc[1] < n and grid[rc[0] * n + rc[1]] == "1"
        s, g = self.cell(start), self.cell(goal)
        if not free(g):
            # nearest free cell to the goal
            g = min(((r, c) for r in range(n) for c in range(n) if free((r, c))), key=lambda rc: (rc[0] - g[0]) ** 2 + (rc[1] - g[1]) ** 2)
        prev, queue = {s: None}, deque([s])
        while queue:
            cur = queue.popleft()
            if cur == g:
                break
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)):
                nxt = (cur[0] + dr, cur[1] + dc)
                if nxt not in prev and free(nxt) and (abs(dr) + abs(dc) == 1 or (free((cur[0] + dr, cur[1])) and free((cur[0], cur[1] + dc)))):
                    prev[nxt] = cur
                    queue.append(nxt)
        if g not in prev:
            return [goal]
        cells, cur = [], g
        while cur is not None:
            cells.append(cur)
            cur = prev[cur]
        cells.reverse()
        pts = [{"x": (c + .5) / self.grid_n, "y": (r + .5) / self.grid_n} for r, c in cells[1::3]]
        return pts + [goal]

    def steer(self, x, y, near):
        page = self.page
        for _ in range(60):
            p = self.player()
            dx, dy = x - p["x"], y - p["y"]
            if abs(dx) < near and abs(dy) < near:
                return True
            keys = []
            if abs(dx) >= near * .6:
                keys.append("ArrowRight" if dx > 0 else "ArrowLeft")
            if abs(dy) >= near * .6:
                keys.append("ArrowDown" if dy > 0 else "ArrowUp")
            for key in keys:
                page.keyboard.down(key)
            page.wait_for_timeout(70 if max(abs(dx), abs(dy)) < .05 else 130)
            for key in keys:
                page.keyboard.up(key)
            if self.page.locator("dialog[open]").count():
                return False
        return False

    def walk(self, grid, goal, near=.018):
        for waypoint in self.path(grid, self.player(), goal):
            self.steer(waypoint["x"], waypoint["y"], .03)
        ok = self.steer(goal["x"], goal["y"], near)
        p = self.player()
        return ok, p

    # ------------------------------------------------------------ actions
    def close_puzzle(self):
        if self.visible('[data-testid="adv-puzzle"]'):
            self.page.get_by_role("button", name="Rätsel schließen").click()
            self.page.wait_for_timeout(250)

    def press_e(self):
        self.page.keyboard.press("e")
        self.page.wait_for_timeout(350)

    def is_nearby(self, hotspot):
        return self.page.evaluate("id => { const e = document.querySelector(`[data-entity=\"${id}\"]`); return Boolean(e && (e.classList.contains('nearby-entity') || e.querySelector('.nearby-entity'))); }", hotspot)

    def nearby_name(self):
        return self.page.evaluate("() => [...document.querySelectorAll('[data-entity]')].filter(e => e.classList.contains('nearby-entity') || e.querySelector('.nearby-entity')).map(e => e.dataset.entity).join(',') || 'nichts'")

    def stand_up(self):
        """If Felice sat down by mistake, E makes her stand up again."""
        if self.page.get_by_role("button", name=re.compile("Aufstehen")).count():
            self.page.keyboard.press("e")
            self.page.wait_for_timeout(500)
            return True
        return False

    def wait_companion(self, hotspot):
        """Waits until the companion has caught up with Felice: the game highlights him as the thing E will use."""
        for _ in range(30):
            if self.is_nearby(hotspot):
                return True
            self.page.wait_for_timeout(200)
        return False

    def solve(self, puzzle):
        ui, answer, page = puzzle["ui"], puzzle["answer"], self.page
        panel = page.locator(f'[data-testid="adv-puzzle"][data-puzzle="{puzzle["id"]}"]')
        if ui["type"] == "code":
            for index, digit in enumerate(answer):
                for _ in range(10):
                    if panel.get_by_label(f"Ziffer {index + 1}: {digit}").count():
                        break
                    panel.get_by_role("button", name=f"Ziffer {index + 1} erhöhen").click()
            panel.get_by_test_id("adv-check").click()
        else:
            check.solve_puzzle(page, puzzle)

    def play(self, move):
        page, kind = self.page, move["kind"]
        note = []
        self.stand_up()
        if kind != "puzzle":
            self.close_puzzle()
        if kind in ("hotspot", "companion", "item") or (kind == "puzzle" and move.get("stand") and not self.visible(f'[data-testid="adv-puzzle"][data-puzzle="{move["puzzle"]["id"]}"]')):
            ok, p = self.walk(move["grid"], move["stand"])
            if not ok:
                note.append(f"Laufen: Ziel {move['stand']} nicht erreicht, steht bei {p}")
            if move.get("companion") or kind == "companion":
                if not self.wait_companion(move["hotspot"]):
                    note.append("Yuki kommt nicht nah genug")
            elif move.get("hotspot") and not self.is_nearby(move["hotspot"]):
                # The game highlights what E will use. Step towards the hotspot until it is the highlighted one.
                target = self.page.locator(f'[data-entity="{move["hotspot"]}"]')
                if target.count():
                    spot = target.first.evaluate("e => ({x: Number(e.dataset.x), y: Number(e.dataset.y)})")
                    for _ in range(8):
                        p = self.player()
                        self.steer(p["x"] + (spot["x"] - p["x"]) * .3, p["y"] + (spot["y"] - p["y"]) * .3, .008)
                        if self.is_nearby(move["hotspot"]):
                            break
                    if not self.is_nearby(move["hotspot"]):
                            note.append(f"am berechneten Standplatz war „{move['hotspot']}“ nicht das markierte Ziel ({self.nearby_name()})")
        if kind == "exit":
            ok, p = self.walk(move["grid"], move["target"], near=.03)
            self.press_e()
        elif kind in ("hotspot", "companion"):
            self.press_e()
        elif kind == "item":
            page.keyboard.press("i")
            bag = page.get_by_test_id("adv-bag")
            bag.wait_for()
            bag.locator(f'[data-item="{move["item"]}"]').click()
            use = bag.get_by_test_id("adv-use")
            label = use.inner_text()
            if move["hotspot"] not in ("", None) and "Hier benutzen" not in label:
                note.append(f"Tasche zeigt „{label}“ statt „Hier benutzen: …“")
            use.click()
            page.wait_for_timeout(350)
        elif kind == "tasche":
            page.keyboard.press("i")
            bag = page.get_by_test_id("adv-bag")
            bag.wait_for()
            a, b = move["items"]
            bag.locator(f'[data-item="{a}"]').click()
            bag.get_by_test_id("adv-combine").click()
            bag.locator(f'[data-item="{b}"]').click()
            page.wait_for_timeout(300)
            fb = bag.locator(".adv-feedback")
            if fb.count():
                self.lines.append(("🎒 Tasche", fb.inner_text()))
            if page.get_by_test_id("adv-bag").count():
                page.get_by_role("button", name="Tasche schließen").click()
        elif kind == "akte":
            page.keyboard.press("k")
            journal = page.get_by_test_id("adv-journal")
            journal.wait_for()
            for title in move["evidence"]:
                journal.locator(".adv-evidence button").filter(has_text=title).first.click()
            journal.get_by_test_id("adv-combine-evidence").click()
            page.wait_for_timeout(300)
            fb = journal.locator(".adv-feedback")
            if fb.count():
                self.lines.append(("📁 Akte", fb.inner_text()))
            self.shot("akte")
            page.get_by_role("button", name="Tagebuch schließen").click()
        elif kind == "puzzle":
            pid = move["puzzle"]["id"]
            panel = page.locator(f'[data-testid="adv-puzzle"][data-puzzle="{pid}"]')
            if not panel.count():
                # A talk may come first (Yuki tells the song, then lets Felice look at the collar): up to two E presses.
                for _ in range(2 if move.get("stand") else 0):
                    self.press_e()
                    self.settle()
                    if panel.count():
                        break
                if not panel.count():
                    page.keyboard.press("h")
                    page.get_by_test_id("adv-hint-panel").wait_for()
                    page.get_by_role("button", name="Rätsel öffnen").click()
                    note.append("Rätsel nur über Hinweis → „Rätsel öffnen“ erreichbar")
            panel.wait_for()
            self.shot(f"raetsel-{pid}")
            self.solve(move["puzzle"])
            page.wait_for_timeout(700)
        return note


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default="http://127.0.0.1:5173/")
    parser.add_argument("--output", type=Path, required=True, help="Ordner für Video, Screenshots und Protokoll (außerhalb des Repos)")
    parser.add_argument("--size", default="1280x800")
    parser.add_argument("--headed", action="store_true")
    args = parser.parse_args()
    out = args.output
    (out / "shots").mkdir(parents=True, exist_ok=True)
    (out / "video").mkdir(parents=True, exist_ok=True)
    width, height = map(int, args.size.split("x"))
    data = route()
    findings, console, protocol = [], [], []
    started = time.time()

    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=not args.headed)
        context = browser.new_context(viewport={"width": width, "height": height}, record_video_dir=str(out / "video"), record_video_size={"width": width, "height": height})
        context.add_init_script("const r = sessionStorage.getItem('qa-resync'); if (r) { localStorage.setItem('felice-elias.beyond.v1', r); sessionStorage.removeItem('qa-resync'); }")
        page = context.new_page()
        page.set_default_timeout(10000)
        page.on("console", lambda m: console.append(f"[{m.type}] {m.text}") if m.type in ("error", "warning") else None)
        page.on("pageerror", lambda e: console.append(f"[pageerror] {e}"))
        page.goto(args.base_url, wait_until="networkidle")
        page.evaluate("localStorage.clear()")
        page.reload(wait_until="networkidle")
        page.get_by_role("button", name=re.compile(r"^Neues Spiel")).click()
        bot = Bot(page, data, out, protocol)
        bot.settle()
        bot.shot("start")
        protocol.append(("Start", None, bot.lines[:], []))
        bot.lines.clear()

        for move in data["moves"]:
            t0 = time.time()
            notes, error = [], None
            try:
                notes = bot.play(move)
                bot.settle()
                if bot.stand_up():
                    notes.append("Felice hat sich hingesetzt statt den Zug auszuführen")
            except Exception as exc:  # noqa: BLE001 - every failure is a finding, the run goes on
                error = f"{type(exc).__name__}: {str(exc).splitlines()[0][:300]}"
            shot = bot.shot(f"{move['index']}-{move['label']}")
            saved = bot.save()
            got = signature(saved) if saved else {}
            problems = diff(move["after"], got)
            entry = {"move": move["index"], "label": move["label"], "chapter": move["chapter"], "place": move["place"], "objective": move["objective"], "seconds": round(time.time() - t0, 1), "shot": shot}
            if error or problems or notes:
                entry.update({"error": error, "diff": problems, "notes": notes})
                findings.append(entry)
                print(f"!! {move['index']:3d} {move['label']}: {error or ''} {problems} {notes}", flush=True)
            else:
                print(f"ok {move['index']:3d} {move['label']} ({entry['seconds']}s)", flush=True)
            protocol.append((move["label"], entry, bot.lines[:], notes))
            bot.lines.clear()
            if error or problems:
                # Resync with the engine so the rest of the story is still played. The game saves once more while the
                # page unloads, so the expected save is written by the init script before the game starts again.
                page.evaluate("s => sessionStorage.setItem('qa-resync', JSON.stringify(s))", move["afterSave"])
                page.reload(wait_until="networkidle")
                page.get_by_role("button", name=re.compile(r"^Spiel fortsetzen")).click()
                bot.settle()
                bot.lines.clear()

        bot.shot("ende")
        final = bot.save()
        context.close()
        browser.close()

    (out / "befunde.json").write_text(json.dumps({"findings": findings, "console": console, "minutes": round((time.time() - started) / 60, 1), "completed": bool(final and final.get("completedAt"))}, ensure_ascii=False, indent=2), encoding="utf-8")
    md = ["# Jenseits der Zeit – Durchlauf", ""]
    for label, entry, lines, notes in protocol:
        md.append(f"## {label}" + (f"  ·  {entry['place']} · Ziel: {entry['objective']}" if entry else ""))
        if entry and (entry.get("error") or entry.get("diff")):
            md.append(f"**BEFUND:** {entry.get('error') or ''} {entry.get('diff') or ''}")
        for n in notes:
            md.append(f"*Hinweis:* {n}")
        for speaker, text in lines:
            md.append(f"- **{speaker}:** {text}".replace("\n", " / "))
        md.append("")
    (out / "protokoll.md").write_text("\n".join(md), encoding="utf-8")
    print(f"Befunde: {len(findings)} · Konsole: {len(console)} · fertig: {bool(final and final.get('completedAt'))}")


if __name__ == "__main__":
    main()
