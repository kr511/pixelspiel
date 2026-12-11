// Die gefilmten Szenen von „Jenseits der Zeit“ (game/adventure/film.ts): sechs Momente, die man sieht statt
// liest. Sie verändern nichts am Spielstand und lassen sich jederzeit überspringen.
//
//   nacht        Anfang: 02:17, ein Licht fällt am Fenster vorbei, Pfotenspuren, Augen unter dem Bett
//   spiegel      Kapitel 1 → 2: durch den Spiegel, der Sturz nach Auralis
//   wiedersehen  Kapitel 2: Elara und Brumo, ein ganzes Leben als Erinnerung
//   lichter      Kapitel 3: Die Erinnerungen kehren als Lichter nach Veyra zurück
//   lumi         Kapitel 4: Yuki findet seine Mutter im Tempel
//   ende-a/ende-b Die beiden Enden
//
// Orte sind Bruchteile des Bildes (0 bis 1). Figuren: `height` ist die Höhe ihres Rahmens im Bild; große
// Figuren (Brumo) ragen darüber hinaus, kleine (Yuki) sind kleiner.
import type { FilmDef, FilmSprite } from "../adventure/film.ts";

const BEDROOM = "/rooms/felice-bedroom-pixel-v12.webp";
/** Dasselbe Zimmer, Felice liegt eingekuschelt im Bett (mit ChatGPT ins Bild gemalt, Rest unverändert). */
const ASLEEP = "/rooms/felice-bedroom-asleep-pixel-v12.webp";
const ISLAND = "/beyond/rooms/auralis-island.webp";
const BRIDGE = "/beyond/rooms/auralis-bridge.webp";
const VILLAGE = "/beyond/rooms/veyra-village.webp";
const FOREST = "/beyond/rooms/elyndra-forest.webp";
const TEMPLE = "/beyond/rooms/elyndra-temple.webp";
const PORTAL = "/beyond/rooms/elyndra-portal.webp";

const still = (x: number, y: number) => [{ x, y }];
/** Leuchtende Pfotenabdrücke vom Fenster zum Bett, einer nach dem anderen: unter dem Fenster entlang, am Nachttisch vorbei. */
const PAWS: FilmSprite[] = [[.26, .645], [.29, .625], [.32, .605], [.35, .575], [.36, .525], [.365, .475], [.385, .43]].map(([x, y], i) => ({ shot: 0, from: 19500 + i * 800, to: 34000, path: still(x, y), mark: "paw", height: .016, fade: 500 }));

/* ------------------------------------------------------------ Anfang */

const NACHT: FilmDef = {
  label: "02:17 Uhr. Gewitter. Ein Licht fällt am Fenster vorbei, leuchtende Pfotenspuren führen unter Felices Bett.",
  duration: 50000,
  titles: [{ from: 600, to: 5600, small: "Eine Geschichte für Felice", text: "Jenseits der Zeit" }],
  shots: [
    { image: ASLEEP, from: 5000, to: 34500, grade: "storm", cam: [
      { x: .5, y: .5, zoom: 1 }, { x: .42, y: .4, zoom: 1.3 }, { x: .38, y: .23, zoom: 1.9 }, { x: .37, y: .22, zoom: 2.1 },
      { x: .28, y: .58, zoom: 1.9 }, { x: .3, y: .6, zoom: 1.9 }, { x: .3, y: .6, zoom: 1.9 }, { x: .33, y: .56, zoom: 1.8 },
      { x: .35, y: .52, zoom: 1.7 }, { x: .38, y: .46, zoom: 1.9 }, { x: .4, y: .42, zoom: 2.1 }, { x: .4, y: .42, zoom: 2.1 },
    ], shake: [[17400, 18300]] },
    { image: ASLEEP, from: 33500, to: 42500, grade: "night", cam: [{ x: .3, y: .47, zoom: 2.6 }, { x: .3, y: .48, zoom: 3 }] },
    { image: ASLEEP, from: 41500, to: 50000, grade: "night", cam: [{ x: .37, y: .22, zoom: 2 }, { x: .4, y: .3, zoom: 1.6 }, { x: .45, y: .45, zoom: 1.2 }] },
  ],
  sprites: [
    { shot: 0, from: 5000, to: 34500, path: still(.2293, .6332), mark: "rain", height: .1499, width: .0199, fade: 300 },
    { shot: 1, from: 33500, to: 42500, path: still(.2293, .6332), mark: "rain", height: .1499, width: .0199, fade: 300 },
    { shot: 2, from: 41500, to: 50000, path: still(.2293, .6332), mark: "rain", height: .1499, width: .0199, fade: 300 },
    { shot: 0, from: 15800, to: 17600, path: [{ x: .225, y: .5 }, { x: .232, y: .6 }, { x: .238, y: .69 }], mark: "orb", height: .035, fade: 200 },
    ...PAWS,
    { shot: 0, from: 27500, to: 34500, path: still(.43, .395), mark: "eyes", height: .022 },
  ],
  effects: [
    { kind: "lightning", from: 9000, to: 10400 },
    { kind: "lightning", from: 17300, to: 18600, strength: 1.2 },
    { kind: "lightning", from: 30500, to: 31600, strength: .6 },
    { kind: "glow", from: 36000, to: 41500, strength: .25 },
    { kind: "dark", from: 47500, to: 50000, fade: 1800 },
  ],
  sounds: [{ at: 9600, effect: "thunder" }, { at: 17900, effect: "thunder" }, { at: 31200, effect: "thunder" }],
  lines: [
    { from: 6000, to: 10500, text: "Eine Nacht im Dezember. Seit Stunden regnet es." },
    { from: 11000, to: 15200, text: "Felice schläft. Fast jedenfalls." },
    { from: 15500, to: 19400, text: "Dann fällt etwas vom Himmel. Etwas, das leuchtet." },
    { from: 20000, to: 25000, text: "Kleine Pfoten auf dem Boden. Sie schimmern wie Sternenlicht." },
    { from: 27500, to: 32500, text: "Sie führen unter das Bett. Und dort blinzelt etwas." },
    { from: 34500, to: 40500, text: "Der Wecker zeigt 02:17. Und er bleibt dabei.", speaker: "02:17" },
    { from: 42500, to: 47000, text: "Ein Kratzen. Ganz leise." },
  ],
};

/* ------------------------------------------------------ Durch den Spiegel */

const SPIEGEL: FilmDef = {
  label: "Felice und Yuki treten durch den Spiegel und fallen durch den Himmel auf eine schwebende Insel.",
  duration: 44000,
  shots: [
    { image: BEDROOM, from: 0, to: 10500, grade: "night", cam: [{ x: .63, y: .14, zoom: 3 }, { x: .63, y: .13, zoom: 5.5 }] },
    { image: ISLAND, from: 9500, to: 31000, grade: "dream", cam: [{ x: .5, y: .1, zoom: 3.2 }, { x: .5, y: .3, zoom: 2.2 }, { x: .48, y: .55, zoom: 1.4 }], shake: [[27500, 28400]] },
    { image: ISLAND, from: 29500, to: 44000, grade: "warm", cam: [{ x: .48, y: .55, zoom: 2.2 }, { x: .5, y: .42, zoom: 1.5 }] },
  ],
  sprites: [
    { shot: 0, from: 0, to: 10500, path: still(.63, .12), mark: "ring", height: .09, scale: [.8, 1.6] },
    { shot: 1, from: 11500, to: 28000, path: [{ x: .48, y: .05 }, { x: .44, y: .3 }, { x: .46, y: .62 }], art: "felice", direction: "front", height: .16, scale: [.6, 1] },
    { shot: 1, from: 11500, to: 28000, path: [{ x: .54, y: .03 }, { x: .5, y: .28 }, { x: .53, y: .6 }], art: "yuki", height: .16, look: "glow", scale: [.6, 1] },
    { shot: 2, from: 29500, to: 44000, path: still(.46, .62), art: "felice", direction: "back", height: .16 },
    { shot: 2, from: 29500, to: 44000, path: still(.53, .6), art: "yuki", height: .16 },
    { shot: 2, from: 33500, to: 42000, path: [{ x: .56, y: .3 }, { x: .57, y: .16 }, { x: .56, y: .04 }], mark: "spark", height: .02, fade: 900 },
  ],
  effects: [
    { kind: "glow", from: 0, to: 10500, strength: .7 },
    { kind: "white", from: 8500, to: 11500, fade: 1400 },
    { kind: "stars", from: 10500, to: 27000 },
    { kind: "glitch", from: 11000, to: 13000, strength: .6 },
    { kind: "white", from: 27200, to: 29600, fade: 900, strength: .7 },
  ],
  sounds: [{ at: 9000, effect: "wind" }, { at: 27500, effect: "interact" }],
  lines: [
    { from: 1000, to: 4800, text: "Das Glas ist kühl wie Wasser." },
    { from: 5200, to: 8800, text: "Nicht loslassen.", speaker: "Yuki" },
    { from: 12500, to: 16200, text: "Ich falle! Yuki, ich FALLE!", speaker: "Felice" },
    { from: 16600, to: 20600, text: "Das nennt man Reisen. Mach die Augen auf.", speaker: "Yuki" },
    { from: 21000, to: 26000, text: "Unter ihnen: Wolken. Und mitten darin eine Insel, die schwebt." },
    { from: 30500, to: 34500, text: "Eine sehr unelegante Landung." },
    { from: 35000, to: 40500, text: "Ein Blatt löst sich von einem Zweig. Und fällt nach oben." },
  ],
};

/* ------------------------------------------------------- Elara und Brumo */

const WIEDERSEHEN: FilmDef = {
  label: "Erinnerung: Ein Mädchen schenkt dem Golem Brumo Blumen, verspricht wiederzukommen, und er wartet ein ganzes Leben lang auf sie.",
  duration: 64000,
  titles: [{ from: 800, to: 5000, small: "Auralis", text: "Vor einem ganzen Leben" }],
  shots: [
    { image: BRIDGE, from: 4200, to: 20500, grade: "gold", cam: [{ x: .37, y: .38, zoom: 1.5 }, { x: .36, y: .38, zoom: 1.8 }] },
    { image: BRIDGE, from: 19500, to: 36000, grade: "gold", cam: [{ x: .4, y: .38, zoom: 1.7 }, { x: .56, y: .32, zoom: 1.2 }] },
    { image: BRIDGE, from: 35000, to: 50500, grade: "frost", cam: [{ x: .42, y: .38, zoom: 1.3 }, { x: .41, y: .34, zoom: 2 }] },
    { image: BRIDGE, from: 49500, to: 64000, grade: "warm", cam: [{ x: .36, y: .4, zoom: 1.6 }, { x: .36, y: .39, zoom: 1.9 }] },
  ],
  sprites: [
    { shot: 0, from: 4200, to: 20500, path: still(.41, .45), art: "brumo", height: .13 },
    { shot: 0, from: 5000, to: 20500, path: [{ x: .28, y: .52 }, { x: .35, y: .47 }], art: "elara", height: .1, look: "ghost" },
    { shot: 0, from: 11500, to: 20500, path: [{ x: .35, y: .43 }, { x: .39, y: .375 }], mark: "spark", height: .018 },
    { shot: 1, from: 19500, to: 36000, path: still(.41, .45), art: "brumo", height: .13 },
    { shot: 1, from: 19500, to: 31000, path: [{ x: .44, y: .46 }, { x: .53, y: .41 }, { x: .6, y: .37 }], art: "elara", height: .1, look: "ghost", scale: [1, .75] },
    { shot: 2, from: 35000, to: 50500, path: still(.41, .45), art: "brumo", height: .13, look: "frozen" },
    { shot: 3, from: 49500, to: 64000, path: still(.41, .45), art: "brumo-awake", height: .13 },
    { shot: 3, from: 49500, to: 64000, path: [{ x: .3, y: .5 }, { x: .35, y: .47 }], art: "elara", height: .1, direction: "right", flip: true },
    { shot: 3, from: 49500, to: 64000, path: still(.25, .55), art: "yuki", height: .1 },
  ],
  effects: [
    { kind: "embers", from: 4200, to: 34000, strength: .5 },
    { kind: "snow", from: 35500, to: 50000 },
    { kind: "glow", from: 52000, to: 63000, strength: .35 },
    { kind: "dark", from: 61500, to: 64000, fade: 1800 },
  ],
  lines: [
    { from: 6000, to: 10200, text: "Ein Mädchen mit Zahnrädern im Haar." },
    { from: 10600, to: 15600, text: "Jeden Tag eine Blume für einen Golem, der kaum sprechen konnte." },
    { from: 16000, to: 19600, text: "Ich komme zurück! Versprochen!", speaker: "Elara" },
    { from: 21000, to: 25200, text: "Auf ihrer Seite der Brücke lief die Zeit schneller." },
    { from: 25600, to: 30600, text: "Für ihn vergingen Tage. Für sie ein ganzes Leben." },
    { from: 37000, to: 41800, text: "Er wartete. Schnee auf den Schultern. Jahr um Jahr." },
    { from: 42200, to: 47000, text: "Und irgendwann wusste er nicht mehr, auf wen." },
    { from: 51000, to: 55000, text: "Jetzt liegt seine Hand vor ihr. Wie früher." },
    { from: 55500, to: 61000, text: "Die Steine … ich kann sie holen. Aber nur … in der richtigen Reihenfolge.", speaker: "Brumo" },
  ],
};

/* ------------------------------------------------------------- Lichter */

const LICHTER: FilmDef = {
  label: "Hunderte Lichter steigen aus dem Brunnen und kehren zu den Menschen von Veyra zurück. Alle Glocken läuten.",
  duration: 50000,
  titles: [{ from: 700, to: 4300, small: "Veyra", text: "Was man zurückgibt" }],
  shots: [
    { image: VILLAGE, from: 3800, to: 30500, grade: "night", cam: [{ x: .5, y: .42, zoom: 3.4 }, { x: .5, y: .45, zoom: 2.2 }, { x: .45, y: .45, zoom: 1.6 }] },
    { image: VILLAGE, from: 29000, to: 50000, grade: "warm", cam: [{ x: .45, y: .45, zoom: 1.6 }, { x: .5, y: .45, zoom: 1.12 }] },
  ],
  sprites: [
    { shot: 0, from: 3800, to: 30500, path: still(.5, .44), mark: "orb", height: .03 },
    { shot: 0, from: 21000, to: 30500, path: still(.27, .36), art: "veyra-lia", height: .09 },
    { shot: 0, from: 25500, to: 30500, path: still(.44, .62), art: "veyra-jonas", height: .09 },
    { shot: 0, from: 25500, to: 30500, path: still(.48, .63), art: "veyra-tobi", height: .07 },
    { shot: 1, from: 29000, to: 50000, path: still(.27, .36), art: "veyra-lia", height: .09 },
    { shot: 1, from: 29000, to: 50000, path: still(.44, .62), art: "veyra-jonas", height: .09 },
    { shot: 1, from: 29000, to: 50000, path: still(.48, .63), art: "veyra-tobi", height: .07 },
    { shot: 1, from: 29000, to: 50000, path: [{ x: .66, y: .72 }, { x: .64, y: .68 }], art: "veyra-anselm", height: .09 },
    { shot: 1, from: 31000, to: 50000, path: still(.77, .66), art: "veyra-haendlerin", height: .09 },
    { shot: 1, from: 29000, to: 50000, path: still(.56, .55), art: "felice", direction: "back", height: .1 },
    { shot: 1, from: 29000, to: 50000, path: still(.6, .56), art: "yuki", height: .1 },
  ],
  effects: [
    { kind: "lights-up", from: 5000, to: 46000, strength: 1 },
    { kind: "glow", from: 8000, to: 22000, strength: .3 },
    { kind: "glow", from: 40000, to: 48000, strength: .3 },
    { kind: "dark", from: 47500, to: 50000, fade: 1800 },
  ],
  sounds: [{ at: 41500, effect: "tone", note: 659.25 }, { at: 42300, effect: "tone", note: 587.33 }, { at: 43100, effect: "tone", note: 523.25 }, { at: 44200, effect: "tone", note: 659.25 }],
  lines: [
    { from: 5200, to: 10200, text: "Aus dem Brunnen steigen Lichter. Erst eins. Dann hunderte." },
    { from: 10600, to: 15000, text: "Jedes Licht ist ein Name. Ein Lied. Ein Gesicht." },
    { from: 15400, to: 20000, text: "Sie suchen sich ihren Weg zurück, Haus für Haus." },
    { from: 21000, to: 25200, text: "Lia weiß plötzlich wieder, wie man Sternbrot backt." },
    { from: 25600, to: 30600, text: "Jonas hebt Tobi auf die Schultern. Als hätte er es nie anders gemacht." },
    { from: 31200, to: 35600, text: "Anselm sieht in den Himmel und ruft einen Namen." },
    { from: 36000, to: 39000, text: "Mira!", speaker: "Anselm" },
    { from: 40500, to: 45500, text: "Und alle Glocken von Veyra läuten." },
  ],
};

/* --------------------------------------------------------------- Lumi */

const LUMI: FilmDef = {
  label: "Im Tempel: der Zeitanker mit einem schwarzen Sprung, davor die erstarrte Füchsin Lumi. Yuki läuft zu ihr. Der Chronist tritt ohne Maske aus dem Schatten.",
  duration: 64000,
  shots: [
    { image: TEMPLE, from: 0, to: 19000, grade: "night", cam: [{ x: .5, y: .8, zoom: 1.6 }, { x: .5, y: .5, zoom: 1.2 }, { x: .5, y: .37, zoom: 2.4 }] },
    { image: TEMPLE, from: 18000, to: 41000, grade: "night", cam: [{ x: .44, y: .62, zoom: 1.7 }, { x: .4, y: .58, zoom: 2.2 }] },
    { image: TEMPLE, from: 40000, to: 64000, grade: "night", cam: [{ x: .6, y: .5, zoom: 2.4 }, { x: .5, y: .5, zoom: 1.4 }] },
  ],
  sprites: [
    { shot: 0, from: 9000, to: 19000, path: still(.5, .39), mark: "crack", height: .07 },
    { shot: 1, from: 18000, to: 41000, path: still(.35, .56), art: "lumi", height: .12, look: "frozen" },
    { shot: 1, from: 19500, to: 31000, path: [{ x: .5, y: .78 }, { x: .44, y: .64 }, { x: .39, y: .58 }], art: "yuki", height: .12 },
    { shot: 1, from: 31000, to: 41000, path: still(.39, .58), art: "yuki", height: .12 },
    { shot: 1, from: 19500, to: 41000, path: [{ x: .55, y: .82 }, { x: .5, y: .7 }], art: "felice", direction: "back", height: .12 },
    { shot: 2, from: 40000, to: 64000, path: still(.35, .56), art: "lumi", height: .12, look: "frozen" },
    { shot: 2, from: 40000, to: 64000, path: still(.39, .58), art: "yuki", height: .12 },
    { shot: 2, from: 40000, to: 64000, path: still(.5, .7), art: "felice", direction: "back", height: .12 },
    { shot: 2, from: 42000, to: 64000, path: [{ x: .72, y: .52 }, { x: .66, y: .5 }], art: "henrik", height: .12, look: "dark" },
    { shot: 2, from: 56000, to: 64000, path: still(.24, .62), art: "elara", height: .12, look: "ghost" },
    { shot: 2, from: 56500, to: 64000, path: still(.8, .66), art: "brumo-awake", height: .12, look: "ghost" },
    { shot: 2, from: 57000, to: 64000, path: still(.68, .74), art: "piko", height: .12, look: "ghost" },
  ],
  effects: [
    { kind: "frost", from: 0, to: 41000, strength: .6 },
    { kind: "glow", from: 32000, to: 39000, strength: .25 },
    { kind: "dark", from: 55500, to: 64000, fade: 1800 },
  ],
  lines: [
    { from: 1500, to: 6000, text: "Eine runde Halle. Der Boden ein steinernes Zifferblatt." },
    { from: 6400, to: 11000, text: "In der Mitte schwebt der Zeitanker. Groß wie ein Haus." },
    { from: 11400, to: 16000, text: "Quer hindurch: ein schwarzer Sprung." },
    { from: 19000, to: 23500, text: "Davor, im Licht erstarrt, eine große Füchsin." },
    { from: 24000, to: 26500, text: "Mama.", speaker: "Yuki" },
    { from: 27000, to: 31500, text: "Er bleibt kurz vor ihr stehen. Drückt die Stirn an ihre." },
    { from: 32000, to: 37500, text: "Ich bin wieder da, Mama. Ich bin nicht mehr weggelaufen.", speaker: "Yuki" },
    { from: 42500, to: 47000, text: "Aus dem Schatten tritt der Chronist. Ohne Maske." },
    { from: 47400, to: 51000, text: "Ein alter Mann mit sehr jungen Augen." },
    { from: 51400, to: 56800, text: "Henrik. So hieß ich, bevor ich aufgeschrieben habe statt zu leben.", speaker: "Der Chronist" },
    { from: 57200, to: 61500, text: "Und durch kleine Risse kommen alle anderen." },
  ],
};

/* --------------------------------------------------------------- Enden */

const ENDE_A: FilmDef = {
  label: "Ende A: Yuki tritt in den Zeitanker. Sein Licht schließt den Sprung, die Füchse von Elyndra erwachen, und über Felices Haus geht ein neuer Stern auf.",
  duration: 60000,
  shots: [
    { image: TEMPLE, from: 0, to: 22000, grade: "night", cam: [{ x: .46, y: .5, zoom: 2.4 }, { x: .5, y: .4, zoom: 2.8 }] },
    { image: TEMPLE, from: 21000, to: 33000, grade: "gold", cam: [{ x: .5, y: .4, zoom: 2.4 }, { x: .5, y: .45, zoom: 1.3 }] },
    { image: FOREST, from: 32000, to: 45000, grade: "warm", cam: [{ x: .62, y: .7, zoom: 2.6 }, { x: .55, y: .68, zoom: 1.8 }] },
    { image: PORTAL, from: 44000, to: 60000, grade: "night", cam: [{ x: .5, y: .5, zoom: 1.2 }, { x: .5, y: .24, zoom: 3.6 }] },
  ],
  sprites: [
    { shot: 0, from: 0, to: 22000, path: still(.5, .39), mark: "crack", height: .07 },
    { shot: 0, from: 0, to: 22000, path: still(.43, .66), art: "felice", direction: "back", height: .12 },
    { shot: 0, from: 0, to: 15000, path: [{ x: .47, y: .66 }, { x: .49, y: .55 }, { x: .5, y: .45 }], art: "yuki", height: .12, look: "glow", scale: [1, .5] },
    { shot: 0, from: 14000, to: 22000, path: [{ x: .5, y: .44 }, { x: .5, y: .36 }], mark: "orb", height: .04, scale: [1, .5] },
    { shot: 1, from: 21000, to: 33000, path: still(.35, .56), art: "lumi", height: .12, look: "glow" },
    { shot: 1, from: 21000, to: 33000, path: still(.5, .33), mark: "star", height: .05 },
    { shot: 2, from: 32000, to: 45000, path: [{ x: .6, y: .67 }, { x: .64, y: .62 }], art: "fox", height: .08 },
    { shot: 2, from: 32000, to: 45000, path: [{ x: .42, y: .79 }, { x: .47, y: .76 }], art: "fox", height: .07 },
    { shot: 2, from: 32000, to: 45000, path: still(.67, .81), art: "fox", height: .09 },
    { shot: 3, from: 50000, to: 60000, path: still(.5, .17), mark: "star", height: .03 },
  ],
  effects: [
    { kind: "glow", from: 9000, to: 20000, strength: .5 },
    { kind: "white", from: 18500, to: 22500, fade: 1600, strength: .9 },
    { kind: "lights-up", from: 21000, to: 33000, strength: .5 },
    { kind: "stars", from: 46000, to: 60000 },
    { kind: "dark", from: 57500, to: 60000, fade: 2000 },
  ],
  sounds: [{ at: 19000, effect: "complete" }],
  lines: [
    { from: 1500, to: 5500, text: "Pfote. Eindeutig Pfote.", speaker: "Yuki" },
    { from: 6000, to: 11000, text: "Er tritt in den Anker. Er dreht sich nicht mehr um." },
    { from: 11500, to: 17000, text: "Sein Licht ist hell und warm und riecht nach Butterkeksen." },
    { from: 23000, to: 27500, text: "Der Sprung schließt sich. Lumi öffnet die Augen." },
    { from: 28000, to: 33500, text: "Sie fängt auf, was von ihm übrig ist, und gibt es dem Anker als Herz." },
    { from: 34000, to: 38500, text: "Im Wald bewegt sich wieder etwas." },
    { from: 39000, to: 43500, text: "Kiri klaut eine Beere. Als wäre nichts gewesen." },
    { from: 46500, to: 51500, text: "Hinter dem Portal: ein Zimmer, ein Fenster, ein Bett." },
    { from: 52000, to: 57500, text: "Und darüber geht ein neuer Stern auf. Er blinkt im Takt einer Sanduhr." },
  ],
};

const ENDE_B: FilmDef = {
  label: "Ende B: Alle legen eine Erinnerung in den Zeitanker. Er leuchtet golden, niemand verschwindet, Lumi wacht auf und sieht Yuki.",
  duration: 64000,
  shots: [
    { image: TEMPLE, from: 0, to: 34000, grade: "night", cam: [{ x: .52, y: .6, zoom: 1.4 }, { x: .5, y: .56, zoom: 1.25 }, { x: .5, y: .45, zoom: 1.7 }] },
    { image: TEMPLE, from: 33000, to: 50000, grade: "gold", cam: [{ x: .45, y: .5, zoom: 1.6 }, { x: .38, y: .55, zoom: 3 }] },
    { image: FOREST, from: 49000, to: 64000, grade: "warm", cam: [{ x: .55, y: .7, zoom: 2.2 }, { x: .5, y: .55, zoom: 1.2 }] },
  ],
  sprites: [
    { shot: 0, from: 0, to: 30000, path: still(.5, .39), mark: "crack", height: .07 },
    { shot: 0, from: 0, to: 34000, path: still(.35, .56), art: "lumi", height: .12, look: "frozen" },
    { shot: 0, from: 0, to: 34000, path: still(.25, .62), art: "elara", height: .12 },
    { shot: 0, from: 0, to: 34000, path: still(.8, .66), art: "brumo-awake", height: .12 },
    { shot: 0, from: 0, to: 34000, path: still(.68, .74), art: "piko", height: .12 },
    { shot: 0, from: 0, to: 34000, path: still(.66, .5), art: "henrik", height: .12 },
    { shot: 0, from: 0, to: 34000, path: still(.46, .7), art: "felice", direction: "back", height: .12 },
    { shot: 0, from: 0, to: 34000, path: still(.52, .7), art: "yuki", height: .12 },
    // Jede Erinnerung fliegt als Licht in den Anker.
    { shot: 0, from: 5000, to: 10000, path: [{ x: .26, y: .56 }, { x: .38, y: .42 }, { x: .5, y: .37 }], mark: "spark", height: .025 },
    { shot: 0, from: 10000, to: 15000, path: [{ x: .8, y: .58 }, { x: .64, y: .44 }, { x: .5, y: .37 }], mark: "spark", height: .025 },
    { shot: 0, from: 15000, to: 20000, path: [{ x: .68, y: .68 }, { x: .58, y: .5 }, { x: .5, y: .37 }], mark: "spark", height: .025 },
    { shot: 0, from: 20000, to: 25000, path: [{ x: .66, y: .44 }, { x: .58, y: .38 }, { x: .5, y: .37 }], mark: "spark", height: .025 },
    { shot: 0, from: 25500, to: 31000, path: [{ x: .49, y: .64 }, { x: .5, y: .5 }, { x: .5, y: .37 }], mark: "orb", height: .035 },
    { shot: 1, from: 33000, to: 50000, path: still(.35, .56), art: "lumi", height: .12, look: "glow" },
    { shot: 1, from: 33000, to: 50000, path: [{ x: .44, y: .62 }, { x: .39, y: .585 }], art: "yuki", height: .12 },
    { shot: 1, from: 33000, to: 50000, path: still(.47, .68), art: "felice", direction: "back", height: .12 },
    { shot: 2, from: 49000, to: 64000, path: [{ x: .6, y: .67 }, { x: .64, y: .62 }], art: "fox", height: .08 },
    { shot: 2, from: 49000, to: 64000, path: [{ x: .42, y: .79 }, { x: .47, y: .76 }], art: "fox", height: .07 },
    { shot: 2, from: 49000, to: 64000, path: still(.67, .81), art: "fox", height: .09 },
  ],
  effects: [
    { kind: "frost", from: 0, to: 30000, strength: .5 },
    { kind: "glow", from: 8000, to: 32000, strength: .3 },
    { kind: "white", from: 30000, to: 34500, fade: 1600, strength: .8 },
    { kind: "lights-up", from: 33000, to: 62000, strength: .7 },
    { kind: "dark", from: 61500, to: 64000, fade: 2000 },
  ],
  sounds: [{ at: 31000, effect: "complete" }],
  lines: [
    { from: 1000, to: 4800, text: "Einer nach dem anderen tritt an den Anker." },
    { from: 5200, to: 9800, text: "Elara legt den Tag hinein, an dem sie siebzehn war." },
    { from: 10200, to: 14800, text: "Brumo das Warten. Es war nicht nur traurig." },
    { from: 15200, to: 20000, text: "Piko ein Glöckchen und einen kleinen Fuchs, der weinend davonlief." },
    { from: 20400, to: 25000, text: "Henrik liest sein Buch vor, statt es zu verschließen." },
    { from: 25400, to: 31200, text: "Und ihr beide: die Nacht um 02:17. Einen Butterkeks. Eine Pfote in einer Hand." },
    { from: 35000, to: 39000, text: "Der Anker leuchtet golden." },
    { from: 39400, to: 43800, text: "Niemand verschwindet. Niemand vergisst etwas." },
    { from: 44200, to: 49400, text: "Lumi öffnet die Augen. Yuki lacht und weint und versteckt beides nicht." },
    { from: 50500, to: 55000, text: "Im Wald bewegt sich wieder etwas." },
    { from: 55400, to: 61000, text: "Eine geteilte Erinnerung wird nicht kleiner. Sie wird zu zweit." },
  ],
};

export const BEYOND_FILMS: Record<string, FilmDef> = { nacht: NACHT, spiegel: SPIEGEL, wiedersehen: WIEDERSEHEN, lichter: LICHTER, lumi: LUMI, "ende-a": ENDE_A, "ende-b": ENDE_B };
