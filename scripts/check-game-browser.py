#!/usr/bin/env python3
"""Optional real-browser gameplay checks; requires Python Playwright.

Start the Vite development server, then run:
  python scripts/check-game-browser.py --base-url http://127.0.0.1:5173/ \
    --executable /usr/bin/chromium --output /tmp/pixelspiel-browser-qa

Use --fixture-url to additionally check all four school friends with a supplied
development-only spawn harness. Every scenario uses an isolated browser context.
"""

import argparse
import re
import json
import subprocess
from itertools import product
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from playwright.sync_api import sync_playwright


def fixture(place, minute=400, beginning_completed=True):
    progress = {}
    if beginning_completed:
        progress["beginning-2025-11-01"] = {
            "cursor": 5, "topics": [], "topic": None, "line": 0,
            "visits": 1, "completedAt": "2025-11-10T05:00:00Z",
        }
    return {
        "felice-elias.story.v05": {
            "version": 1, "chapter": None, "step": 0, "completed": [],
            "place": place, "bag": [],
        },
        "felice-elias.timeline.v09": {
            "version": 2,
            "clock": {
                "version": 1, "date": "2025-11-10", "minute": minute,
                "day": 1, "season": "Herbst",
            },
            "progress": progress, "active": None, "inventory": [],
            "flags": ["intro-seen"],
        },
    }


def point(page):
    return page.locator('[data-testid="felice-player"]').evaluate(
        "e => ({x: Number(e.dataset.x), y: Number(e.dataset.y)})"
    )


def walk_to(page, x, y, near=.025):
    """Steers Felice with the arrow keys until she stands close to (x, y)."""
    for _ in range(80):
        p = point(page)
        dx, dy = x - p["x"], y - p["y"]
        if abs(dx) < near and abs(dy) < near:
            return p
        keys = []
        if abs(dx) >= near * .6:
            keys.append("ArrowRight" if dx > 0 else "ArrowLeft")
        if abs(dy) >= near * .6:
            keys.append("ArrowDown" if dy > 0 else "ArrowUp")
        for key in keys:
            page.keyboard.down(key)
        page.wait_for_timeout(110)
        for key in keys:
            page.keyboard.up(key)
    raise AssertionError(f"Felice did not reach {x},{y}: {point(page)}")


def skip_adventure_dialogue(page):
    """Closes adventure dialogue with ×; its follow-up effects (puzzles, travel) still run."""
    for _ in range(10):
        close = page.get_by_role("button", name="Gespräch unterbrechen")
        if close.count() == 0:
            page.wait_for_timeout(300)
        if close.count() == 0:
            return
        close.first.click()
        page.wait_for_timeout(250)
        # Jenseits der Zeit: × only skips to the next answer, which still has to be given.
        choice = page.get_by_test_id("dialogue-choice")
        if choice.count():
            page.get_by_test_id("dialogue-text").click()
            page.wait_for_timeout(150)
            choice.first.click()
            page.wait_for_timeout(250)


def school_pupils(page):
    return page.locator('[data-entity^="school-pupil-"]').count()


def dismissed_pupils(page):
    return page.locator('.entity-person[data-entity^="school-"]').count()


def mobile_layout(page):
    return page.evaluate("""() => {
      const rect = e => {
        const r = e.getBoundingClientRect();
        return {x:r.x,y:r.y,right:r.right,bottom:r.bottom};
      };
      const overlaps = (a,b) => a.x < b.right && b.x < a.right &&
        a.y < b.bottom && b.y < a.bottom;
      const box = selector => rect(document.querySelector(selector));
      const labels = ['friends','jason','luca','wyatt'].map(id => ({id,
        ...box('[data-group-name="'+id+'"] .entity-name')}));
      return {
        viewport:[innerWidth,innerHeight],
        scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],
        doorsClockOverlap:overlaps(box('.hud-doors'),box('.day-clock')),
        doorsWorldOverlap:overlaps(box('.hud-doors'),box('.world-viewport')),
        clockWorldOverlap:overlaps(box('.day-clock'),box('.world-viewport')),
        thoughtJoystickOverlap:overlaps(box('.felice-thought'),box('.joystick')),
        labelsOverlap:labels.flatMap((a,i) => labels.slice(i+1)
          .filter(b => overlaps(a,b)).map(b => [a.id,b.id])),
        labels
      };
    }""")


def adventure_snapshots():
    """Saves right before every puzzle, the training and the ending, made by the real engine."""
    root = Path(__file__).resolve().parent.parent
    return json.loads(subprocess.check_output(
        ["node", "--experimental-strip-types", "--no-warnings", "scripts/adventure-snapshots.mjs"], cwd=root))


def beyond_snapshots():
    """Jenseits der Zeit: saves before the bells, the stream and the ending, made by the real engine."""
    root = Path(__file__).resolve().parent.parent
    return json.loads(subprocess.check_output(
        ["node", "--experimental-strip-types", "--no-warnings", "scripts/beyond-snapshots.mjs"], cwd=root))


def solve_puzzle(page, puzzle):
    """Solves one puzzle through its buttons, like a player would."""
    ui, answer = puzzle["ui"], puzzle["answer"]
    panel = page.locator(f'[data-testid="adv-puzzle"][data-puzzle="{puzzle["id"]}"]')
    kind = ui["type"]
    if kind == "pattern":
        for index, lit in enumerate(answer):
            cell = panel.get_by_role("button", name=f"Feld {index // ui['size'] + 1}-{index % ui['size'] + 1}")
            if (cell.get_attribute("aria-pressed") == "true") != lit:
                cell.click()
    elif kind == "questions":
        for question in ui["questions"]:
            panel.locator("fieldset").filter(has_text=question["question"]).locator(f'[data-option="{answer[question["id"]]}"]').click()
    elif kind == "sequence":
        for card in answer:
            panel.locator(f'[data-card="{card}"]').click()
    elif kind == "combination":
        for dial, wanted in zip(ui["dials"], answer):
            for _ in range(len(dial["options"])):
                if panel.locator(".adv-dial").filter(has_text=dial["label"]).locator("output").inner_text() == wanted:
                    break
                panel.get_by_role("button", name=f"{dial['label']}: nächstes").click()
    elif kind == "truth":
        for statement in answer:
            panel.locator(f'[data-statement="{statement}"]').click()
    elif kind == "switch":
        # The switch panel checks itself once every lamp is lit.
        for presses in product([0, 1], repeat=len(ui["switches"])):
            lamps = list(ui["start"])
            for index, pressed in enumerate(presses):
                for lamp in ui["switches"][index]["toggles"] if pressed else []:
                    lamps[lamp] = not lamps[lamp]
            if lamps == answer:
                break
        for index, pressed in enumerate(presses):
            if pressed:
                panel.get_by_role("button", name=ui["switches"][index]["label"]).click()
        return
    elif kind == "melody":
        # Jenseits der Zeit: play every round back; after a round the well plays the next one by itself.
        listening = "() => (document.querySelector('.adv-melody-status')?.textContent ?? '').startsWith('Hör zu')"
        for number, bells in enumerate(answer, start=1):
            if number > 1:
                page.wait_for_function(listening, timeout=8000)
                page.wait_for_function(f"() => !({listening})()", timeout=20000)
            for bell in bells:
                panel.locator(f'[data-bell="{bell}"]').click()
                page.wait_for_timeout(120)
        return
    elif kind == "stream":
        # Jenseits der Zeit: the hourglass switches the whole stream, then the next stone is taken.
        time = "past"
        for row, step in enumerate(answer):
            if step["time"] != time:
                panel.get_by_test_id("adv-stream-time").click()
                time = step["time"]
            panel.locator(f'[data-stone="{row}-{step["column"]}"]').click()
        return
    else:
        raise AssertionError(f"Unbekannter Rätseltyp {kind}")
    panel.get_by_test_id("adv-check").click()


def shooting_cards_fit(page):
    """Every button of the shooting cards lies inside the range picture (nothing cut off on short phones)."""
    return page.evaluate("""() => {
      const frame = document.querySelector('.range-frame').getBoundingClientRect();
      return [...document.querySelectorAll('.shooting-memory .memory-card button')].map(b => {
        const r = b.getBoundingClientRect();
        return {label: b.textContent, inside: r.top >= frame.top - .5 && r.bottom <= frame.bottom + .5};
      });
    }""")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default="http://127.0.0.1:5173/")
    parser.add_argument("--executable", help="Chromium path; otherwise use Playwright's installed browser")
    parser.add_argument("--fixture-url", help="Optional development spawn harness URL")
    parser.add_argument("--output", type=Path, default=Path("/tmp/pixelspiel-browser-qa"))
    parser.add_argument("--headed", action="store_true")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    report = {"passed": False, "checks": [], "pageErrors": []}

    def checked(name, detail=None):
        report["checks"].append({"name": name, "detail": detail})
        print(f"PASS {name}", flush=True)

    with sync_playwright() as playwright:
        options = {"headless": not args.headed}
        if args.executable:
            options["executable_path"] = args.executable
        browser = playwright.chromium.launch(**options)

        def open_scenario(state=None, size=(1440, 900), url=None, mode=r"^Unser Jahr", reduced_motion="no-preference"):
            context = browser.new_context(
                viewport={"width": size[0], "height": size[1]},
                is_mobile=size[0] < 1000, has_touch=size[0] < 1000,
                reduced_motion=reduced_motion,
            )
            if state is not None:
                # Written once per tab, so the game's own autosave is not overwritten by a reload.
                context.add_init_script(
                    "if (!sessionStorage.getItem('qa-state')) { for (const [key,value] of Object.entries(" + json.dumps(state) +
                    ")) localStorage.setItem(key,JSON.stringify(value)); sessionStorage.setItem('qa-state','1'); }"
                )
            page = context.new_page()
            page.set_default_timeout(8000)
            page.on("pageerror", lambda error: report["pageErrors"].append(str(error)))
            page.goto(url or args.base_url, wait_until="networkidle")
            # Start menu since V1.0: "Unser Jahr (Chronik)" starts the chronicle, "Neues Spiel" the adventure.
            page.get_by_role("button", name=re.compile(mode)).click()
            return context, page

        try:
            context, page = open_scenario()
            page.get_by_role("button", name="Überspringen").wait_for()
            page.screenshot(path=str(args.output / "fresh-intro.png"))
            checked("Fresh game starts the intro")
            context.close()

            context, page = open_scenario(mode=r"^Neues Spiel")
            page.get_by_text("Lies den fremden Brief").first.wait_for()
            skip_adventure_dialogue(page)
            # The window bursts open and the letter flutters in; it lands on the rug.
            page.get_by_test_id("adv-window-scene").wait_for()
            page.get_by_test_id("adv-window-scene").wait_for(state="detached", timeout=8000)
            skip_adventure_dialogue(page)
            page.locator('[data-entity="adv-letter"]').wait_for()
            page.keyboard.press("j")
            page.get_by_role("heading", name="Felices Tagebuch").wait_for()
            page.screenshot(path=str(args.output / "adventure-journal.png"))
            page.get_by_role("button", name="Tagebuch schließen").click()
            page.keyboard.press("i")
            page.get_by_role("heading", name="Gegenstände").wait_for()
            page.get_by_role("button", name="Tasche schließen").click()
            # Prologue: the letter from the rug is read on paper (pixel type) with Felice's answer below it.
            walk_to(page, .43, .66)
            page.keyboard.press("e")
            page.wait_for_timeout(500)
            skip_adventure_dialogue(page)
            reader = page.get_by_test_id("adv-letter-reader")
            reader.wait_for()
            assert "Elias gehört jetzt zu mir." in reader.inner_text()
            page.screenshot(path=str(args.output / "adventure-letter.png"))
            reader.get_by_role("button").first.click()
            page.wait_for_timeout(400)
            skip_adventure_dialogue(page)
            assert page.locator('[data-entity="adv-letter"]').count() == 0, "the letter is in the bag now"
            # Then the mirror in the bedroom and the shadow seal at the front door.
            for x, y in ((.565, .43), (.735, .66)):
                walk_to(page, x, y)
                page.keyboard.press("e")
                page.wait_for_timeout(500)
                skip_adventure_dialogue(page)
            assert page.locator(".pixel-viewport").first.get_attribute("aria-label") == "Bei Felice zu Hause"
            walk_to(page, .2, .56)
            page.keyboard.press("e")
            page.wait_for_timeout(500)
            skip_adventure_dialogue(page)
            page.get_by_role("heading", name="Das Schattensiegel").wait_for()
            for field in ("1-1", "1-3", "3-1", "3-3", "2-1", "2-3"):
                page.get_by_role("button", name=f"Feld {field}").click()
            page.get_by_test_id("adv-check").click()
            page.get_by_text("Haupt-Rätsel 1/6 gelöst").wait_for()
            page.screenshot(path=str(args.output / "adventure-seal-solved.png"))
            skip_adventure_dialogue(page)
            saved = json.loads(page.evaluate("localStorage.getItem('felice-elias.adventure.v1')"))
            assert saved["version"] == 2 and saved["puzzles"]["p-seal"]["status"] == "gelöst", saved["puzzles"]
            assert saved["chapter"] == "radegast", saved["chapter"]
            assert page.evaluate("localStorage.getItem('felice-elias.adventure.checkpoint')")
            checked("Adventure prologue: journal, bag, letter, mirror, travel, seal puzzle, reward, autosave and checkpoint")
            context.close()

            context, page = open_scenario(fixture("bedroom", beginning_completed=False))
            assert page.locator('[data-testid="story-trigger"]').count() == 1
            before = point(page)
            page.keyboard.down("d")
            page.wait_for_timeout(900)
            after = point(page)
            page.keyboard.up("d")
            assert after["x"] > before["x"] + .12, (before, after)
            page.keyboard.down("d")
            page.keyboard.press("Escape")
            paused = point(page)
            page.wait_for_timeout(350)
            assert point(page) == paused
            page.get_by_role("button", name="Zurück zum Spiel", exact=True).click()
            page.wait_for_timeout(250)
            assert point(page) == paused, "Held input survived pause"
            page.keyboard.up("d")
            page.keyboard.down("a")
            page.wait_for_timeout(500)
            page.keyboard.up("a")
            assert point(page)["x"] < paused["x"] - .07
            checked("Held keyboard input survives a pending story trigger; pause clears it", {"before": before, "after": after})
            context.close()

            for minute in (434, 435):
                context, page = open_scenario(fixture("school", minute))
                assert page.locator('[data-entity="school-grille"]').count() == 0
                assert page.locator('.world-exit').filter(has_text="In die kleine Turnhalle").count() == 0
                assert page.locator('.world-exit').filter(has_text="Zurück zum Markt").count() == 1
                morning = page.locator('[data-entity^="school-group-"]').count()
                assert morning > 0 if minute == 434 else morning == 0
                assert school_pupils(page) == (6 if minute == 434 else 0)
                if minute == 434:
                    friend_points = page.locator('[data-group-name]').evaluate_all("""elements =>
                      Object.fromEntries(elements.map(e => [e.dataset.groupName,
                        {x:parseFloat(e.style.left)/100,y:parseFloat(e.style.top)/100}]))""")
                page.screenshot(path=str(args.output / f"school-{minute}.png"))
                checked(f"School morning groups at {minute // 60}:{minute % 60:02}")
                context.close()

            context, page = open_scenario(fixture("school", 780))
            page.wait_for_timeout(200)
            first = dismissed_pupils(page)
            page.wait_for_timeout(2200)
            assert dismissed_pupils(page) > first
            checked("School dismissal releases pupils in sequence")
            context.close()
            for place in ("school", "zoerbig"):
                context, page = open_scenario(fixture(place, 810))
                assert dismissed_pupils(page) == 10
                checked(f"Ten dismissed pupils settle in {place}")
                context.close()

            for size in ((844, 390), (667, 375)):
                context, page = open_scenario(fixture("school"), size)
                page.wait_for_timeout(150)
                layout = mobile_layout(page)
                assert not layout["doorsClockOverlap"], layout
                # The HUD lives in the margins beside the square world, never on top of it.
                assert not layout["doorsWorldOverlap"] and not layout["clockWorldOverlap"], layout
                assert not layout["thoughtJoystickOverlap"], layout
                assert not layout["labelsOverlap"], layout
                assert layout["scroll"] == list(size), layout
                page.screenshot(path=str(args.output / f"mobile-{size[0]}x{size[1]}.png"))
                box = page.locator(".joystick").bounding_box()
                x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
                before = point(page)
                page.mouse.move(x, y)
                page.mouse.down()
                page.mouse.move(x + 34, y)
                page.wait_for_timeout(310)
                page.mouse.up()
                # easeInput brakes softly for about 0.1 s; measure once she has stopped.
                page.wait_for_timeout(150)
                right = point(page)
                assert right["x"] > before["x"] + .04
                page.wait_for_timeout(200)
                assert point(page) == right, "Joystick continues after release"
                page.mouse.move(x, y)
                page.mouse.down()
                page.mouse.move(x, y - 34)
                page.wait_for_timeout(700)
                page.mouse.up()
                assert point(page)["y"] < right["y"] - .09
                page.get_by_role("button", name="Menü öffnen", exact=True).click()
                page.get_by_role("button", name="Zurück zum Spiel", exact=True).click()
                page.get_by_role("button", name="Menü öffnen", exact=True).click()
                page.get_by_role("tab", name="Tasche", exact=True).click()
                assert page.locator(".pause-panel :is(.inventory-body,.inventory-empty)").is_visible()
                page.get_by_role("tab", name="Karte", exact=True).click()
                assert page.locator(".pause-panel .world-map-panel").is_visible()
                page.get_by_role("button", name="Zurück zum Spiel", exact=True).click()
                page.set_viewport_size({"width": size[1], "height": size[0]})
                page.locator(".rotate-screen").wait_for(state="visible")
                page.set_viewport_size({"width": size[0], "height": size[1]})
                page.locator(".rotate-screen").wait_for(state="hidden")
                checked(f"Mobile {size[0]}x{size[1]} layout, joystick, pause, bag and rotation", layout)
                context.close()

            for size in ((1280, 800), (667, 375)):
                # B-23: with a dialogue open, Felice stays above the dialogue's text panel.
                # Something to talk to or use in the living room opens a dialogue.
                context, page = open_scenario(fixture("home", minute=600), size=size)
                for _ in range(80):
                    here = point(page)
                    dx, dy = .30 - here["x"], .58 - here["y"]
                    if abs(dx) < .025 and abs(dy) < .025:
                        break
                    keys = ([("d" if dx > 0 else "a")] if abs(dx) >= .025 else []) + ([("s" if dy > 0 else "w")] if abs(dy) >= .025 else [])
                    for key in keys:
                        page.keyboard.down(key)
                    page.wait_for_timeout(90)
                    for key in keys:
                        page.keyboard.up(key)
                page.keyboard.press("e")
                page.locator('[data-testid="dialogue-box"]').wait_for()
                page.wait_for_timeout(900)
                gap = page.evaluate("""() => {
                  const felice = document.querySelector('[data-testid="felice-player"]').getBoundingClientRect();
                  const body = document.querySelector('.fx-dialogue-body').getBoundingClientRect();
                  return Math.round(body.top - felice.bottom);
                }""")
                page.screenshot(path=str(args.output / f"dialogue-{size[0]}x{size[1]}.png"))
                assert gap >= 0, f"Felice hidden behind the dialogue at {size}: {gap}px"
                checked(f"Felice above the dialogue at {size[0]}x{size[1]}", {"gapPx": gap})
                context.close()

            # The whole adventure: every puzzle, the training and the ending through the interface.
            # Desktop with the moving credits, a small phone with reduced motion (static credits).
            snapshots = adventure_snapshots()
            for size, motion in (((1440, 900), "no-preference"), ((667, 375), "reduce")):
                for snap in snapshots:
                    context, page = open_scenario({"felice-elias.adventure.v1": snap["save"]}, size, mode=r"^Spiel fortsetzen", reduced_motion=motion)
                    page.wait_for_timeout(500)
                    skip_adventure_dialogue(page)
                    page.keyboard.press("e")
                    page.wait_for_timeout(500)
                    skip_adventure_dialogue(page)
                    tag = f"{size[0]}x{size[1]}-{snap['id']}"
                    if snap.get("minigame"):
                        game = page.get_by_test_id("adv-targets-game")
                        game.wait_for()
                        for _ in range(60):
                            if page.get_by_test_id("adv-targets-done").count():
                                break
                            if game.locator(".adv-target.is-lit").count():
                                game.locator(".adv-target.is-lit").first.click()
                            page.wait_for_timeout(120)
                        hits = [page.get_by_test_id(f"adv-hits-{t}").inner_text() for t in ("star", "moon", "heart")]
                        assert hits == ["2", "3", "5"], hits
                        page.screenshot(path=str(args.output / f"adventure-{tag}.png"))
                        page.get_by_test_id("adv-targets-done").click()
                    elif snap.get("ending"):
                        credits = page.get_by_test_id("adv-credits")
                        for _ in range(20):
                            if credits.count():
                                break
                            skip_adventure_dialogue(page)
                            page.wait_for_timeout(300)
                        page.get_by_role("button", name="Elias' Brief lesen").click()
                        # The letter starts at its beginning, also on short phones.
                        letter = page.get_by_test_id("adv-letter").evaluate(
                            "e => ({top: e.scrollTop, title: e.querySelector('h1').getBoundingClientRect().top - e.getBoundingClientRect().top})")
                        assert letter["top"] == 0 and letter["title"] >= 0, letter
                        page.screenshot(path=str(args.output / f"adventure-{tag}-letter.png"))
                        page.get_by_role("button", name="Das bleibt ♥").click()
                        roll = page.get_by_test_id("adv-roll")
                        if motion == "reduce":
                            roll.evaluate("e => { e.scrollTop = e.scrollHeight; }")
                        page.wait_for_function("""() => { const r = document.querySelector('[data-testid=adv-roll]');
                          return r.scrollTop + r.clientHeight >= r.scrollHeight - 1; }""", timeout=60000)
                        page.wait_for_timeout(300)
                        gap = page.evaluate("""() => document.querySelector('.adv-roll-foot .memory-primary').getBoundingClientRect().top -
                          document.querySelector('.adv-roll-end').getBoundingClientRect().bottom""")
                        assert gap >= 0, f"Der Abschlussknopf verdeckt die letzte Abspannzeile ({gap}px)"
                        page.screenshot(path=str(args.output / f"adventure-{tag}-credits.png"))
                        page.get_by_role("button", name="Abenteuer abschließen").click()
                        page.wait_for_timeout(500)
                        saved = json.loads(page.evaluate("localStorage.getItem('felice-elias.adventure.v1')"))
                        assert saved["completedAt"], "Abschluss nicht gespeichert"
                    else:
                        for puzzle in snap["puzzles"]:
                            panel = page.locator(f'[data-testid="adv-puzzle"][data-puzzle="{puzzle["id"]}"]')
                            for _ in range(20):
                                if panel.count():
                                    break
                                skip_adventure_dialogue(page)
                                page.wait_for_timeout(300)
                            page.screenshot(path=str(args.output / f"adventure-{size[0]}x{size[1]}-{puzzle['id']}.png"))
                            solve_puzzle(page, puzzle)
                            page.wait_for_timeout(500)
                            skip_adventure_dialogue(page)
                        saved = json.loads(page.evaluate("localStorage.getItem('felice-elias.adventure.v1')"))
                        status = {p["id"]: saved["puzzles"].get(p["id"], {}).get("status") for p in snap["puzzles"]}
                        assert all(value == "gelöst" for value in status.values()), (snap["id"], status)
                    context.close()
                checked(f"Whole adventure at {size[0]}x{size[1]}: nine puzzles, training, letter and credits")

            # „Jenseits der Zeit“: its own entry in the start menu, the storm night in the dark room,
            # Yuki at Felice's heels, the bells of the well, the frozen stream and ending B with its own closing.
            context, page = open_scenario(mode=r"^Geschichte beginnen")
            page.get_by_test_id("dialogue-box").wait_for()
            assert "JENSEITS DER ZEIT" in page.get_by_test_id("dialogue-box").inner_text().upper()
            skip_adventure_dialogue(page)
            page.get_by_test_id("adv-storm").wait_for(state="attached")
            assert page.get_by_test_id("adv-dark").count() == 1, "the room starts dark"
            assert page.locator('[data-entity="j-yuki"]').count() == 0, "Yuki is still hiding"
            assert page.locator("main").get_attribute("data-scene") == "bedroom"
            page.screenshot(path=str(args.output / "beyond-night.png"))
            checked("Jenseits der Zeit starts from its own menu entry: storm night in the dark room")
            context.close()

            beyond = beyond_snapshots()
            stream = next(snap for snap in beyond if snap["id"] == "stream")
            context, page = open_scenario({"felice-elias.beyond.v1": stream["save"]}, mode=r"^Weiterspielen")
            page.wait_for_timeout(500)
            skip_adventure_dialogue(page)
            yuki = page.locator('[data-entity="j-yuki"]')
            yuki.wait_for()
            where = "e => ({x: Number(e.dataset.x), y: Number(e.dataset.y)})"
            before = yuki.evaluate(where)
            walk_to(page, .36, .80)
            page.wait_for_timeout(2500)
            after, felice = yuki.evaluate(where), point(page)
            gap = ((after["x"] - felice["x"]) ** 2 + (after["y"] - felice["y"]) ** 2) ** .5
            assert after != before and gap < .16, (before, after, felice)
            page.screenshot(path=str(args.output / "beyond-yuki-follows.png"))
            checked("Yuki follows Felice through Elyndra", {"gap": round(gap, 3)})
            context.close()

            for size, motion in (((1440, 900), "no-preference"), ((667, 375), "reduce")):
                for snap in beyond:
                    context, page = open_scenario({"felice-elias.beyond.v1": snap["save"]}, size, mode=r"^Weiterspielen", reduced_motion=motion)
                    page.wait_for_timeout(500)
                    skip_adventure_dialogue(page)
                    page.keyboard.press("e")
                    page.wait_for_timeout(500)
                    skip_adventure_dialogue(page)
                    tag = f"{size[0]}x{size[1]}-{snap['id']}"
                    if snap.get("ending"):
                        credits = page.get_by_test_id("adv-credits")
                        for _ in range(20):
                            if credits.count():
                                break
                            skip_adventure_dialogue(page)
                            page.wait_for_timeout(300)
                        page.get_by_role("button", name="Das Wiegenlied").click()
                        letter = page.get_by_test_id("adv-letter").evaluate(
                            "e => ({top: e.scrollTop, title: e.querySelector('h1').textContent})")
                        assert letter == {"top": 0, "title": "Das Wiegenlied der Zeitfüchse"}, letter
                        page.screenshot(path=str(args.output / f"beyond-{tag}-letter.png"))
                        page.get_by_role("button", name="Gute Nacht, Lumi").click()
                        roll = page.get_by_test_id("adv-roll")
                        assert "Jenseits der Zeit" in roll.inner_text()
                        if motion == "reduce":
                            roll.evaluate("e => { e.scrollTop = e.scrollHeight; }")
                        page.wait_for_function("""() => { const r = document.querySelector('[data-testid=adv-roll]');
                          return r.scrollTop + r.clientHeight >= r.scrollHeight - 1; }""", timeout=60000)
                        page.screenshot(path=str(args.output / f"beyond-{tag}-credits.png"))
                        page.get_by_role("button", name="Abenteuer abschließen").click()
                        page.wait_for_timeout(500)
                        saved = json.loads(page.evaluate("localStorage.getItem('felice-elias.beyond.v1')"))
                        assert saved["completedAt"] and saved["place"] == "bedroom", "Abschluss nicht gespeichert"
                        assert page.locator('[data-entity="j-yuki-bed"]').count() == 1, "Yuki sleeps on the bed"
                        assert json.loads(page.evaluate("localStorage.getItem('felice-elias.adventure.v1') || 'null'")) is None, "the other story stays untouched"
                    else:
                        puzzle = snap["puzzle"]
                        panel = page.locator(f'[data-testid="adv-puzzle"][data-puzzle="{puzzle["id"]}"]')
                        for _ in range(20):
                            if panel.count():
                                break
                            skip_adventure_dialogue(page)
                            page.wait_for_timeout(300)
                        page.screenshot(path=str(args.output / f"beyond-{tag}.png"))
                        solve_puzzle(page, puzzle)
                        page.wait_for_timeout(900)
                        skip_adventure_dialogue(page)
                        saved = json.loads(page.evaluate("localStorage.getItem('felice-elias.beyond.v1')"))
                        assert saved["puzzles"].get(puzzle["id"], {}).get("status") == "gelöst", (snap["id"], saved["puzzles"].get(puzzle["id"]))
                    context.close()
                checked(f"Jenseits der Zeit at {size[0]}x{size[1]}: bells, stream and ending B through the interface")

            # Shooting memory in Gölzau (Chronik): cards and buttons fit, the medal is kept.
            for size in ((1440, 900), (667, 375)):
                context, page = open_scenario(fixture("bedroom", 600), size)
                walk_to(page, .47, .69)
                page.keyboard.press("e")
                page.get_by_test_id("shooting-memory").wait_for()
                page.wait_for_timeout(1000)
                intro = shooting_cards_fit(page)
                page.get_by_role("button", name="In Ruhe anfangen").click()
                page.wait_for_timeout(600)
                for shot in range(9):
                    box = page.locator("svg.range-surface").bounding_box()
                    page.mouse.click(box["x"] + box["width"] * (.2 + .3 * (shot // 3)), box["y"] + box["height"] * .45)
                    page.wait_for_timeout(650)
                page.get_by_role("button", name="Erinnerung mit nach Hause nehmen").wait_for()
                page.wait_for_timeout(800)
                result = shooting_cards_fit(page)
                page.screenshot(path=str(args.output / f"shooting-{size[0]}x{size[1]}.png"))
                assert all(entry["inside"] for entry in intro + result), (intro, result)
                page.get_by_role("button", name="Erinnerung mit nach Hause nehmen").click()
                page.get_by_test_id("shooting-medal").wait_for()
                checked(f"Shooting memory at {size[0]}x{size[1]}: buttons visible, medal saved", {"intro": intro, "result": result})
                context.close()

            if args.fixture_url:
                for id, name in (("friends", "Elena"), ("jason", "Jason"), ("luca", "Luca"), ("wyatt", "Wyatt")):
                    x, y = friend_points[id]["x"], friend_points[id]["y"]
                    parts = urlsplit(args.fixture_url)
                    query = dict(parse_qsl(parts.query)) | {"place": "school", "x": str(x), "y": str(y)}
                    url = urlunsplit(parts._replace(query=urlencode(query)))
                    context, page = open_scenario(fixture("school"), url=url)
                    page.keyboard.press("e")
                    page.locator("#fx-dialogue-speaker").wait_for()
                    assert page.locator("#fx-dialogue-speaker").inner_text() == name
                    checked(f"E selects {name} in the compact group")
                    context.close()
                for mode, near, expected in (
                    ("nearby", False, []),
                    ("nearby", True, ["friends"]),
                    ("friends", False, ["friends", "jason", "luca", "wyatt"]),
                ):
                    state = fixture("school")
                    state["felice-elias.names.v07"] = {"version": 1, "names": {}, "visibility": mode}
                    if near:
                        parts = urlsplit(args.fixture_url)
                        query = dict(parse_qsl(parts.query)) | {"place": "school", "x": str(friend_points["friends"]["x"]), "y": str(friend_points["friends"]["y"])}
                        url = urlunsplit(parts._replace(query=urlencode(query)))
                    else:
                        url = args.base_url
                    context, page = open_scenario(state, url=url)
                    visible = page.locator("[data-group-name]").evaluate_all("""elements => elements
                      .filter(e => getComputedStyle(e.querySelector('.entity-name')).display !== 'none')
                      .map(e => e.dataset.groupName)""")
                    assert visible == expected, (mode, near, visible)
                    checked(f"Names mode {mode}, near Elena: {near}", visible)
                    context.close()
            assert not report["pageErrors"], report["pageErrors"]
            report["passed"] = True
        finally:
            (args.output / "results.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
            browser.close()


if __name__ == "__main__":
    main()
