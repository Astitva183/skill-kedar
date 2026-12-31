import type { CamKey } from "./lib/CameraRig";
import type { Phrase } from "./lib/Captions";

export const FPS = 60;
export const DURATION = 17;

/** Start time in seconds of every story beat. The world reads these; nothing else hard-codes time. */
export const T = { water: 0.5, fire: 2.5, escape: 4.4, lid: 7.0, build: 9.0, term: 11.6, dive: 13.2, reset: 13.95 };

/** [startSeconds, word, isKeyWord]. Replace with real word timings from the voice-over. */
export const PHRASES: Phrase[] = [
  { end: 2.2, words: [[0.15, "Ek"], [0.4, "bartan", true], [0.85, "mein"], [1.1, "paani"], [1.55, "daalo"]] },
  { end: 4.1, words: [[2.35, "aur"], [2.6, "neeche"], [3.0, "aag", true], [3.3, "laga"], [3.55, "do."]] },
  { end: 6.6, words: [[4.3, "Lekin"], [4.7, "bhaap"], [5.05, "toh"], [5.25, "upar"], [5.55, "se"], [5.75, "bhaag", true], [6.05, "gayi!"]] },
  { end: 8.7, words: [[6.8, "Toh"], [7.1, "dhakkan", true], [7.6, "band"], [7.9, "karo."]] },
  { end: 11.2, words: [[8.9, "Ab"], [9.2, "bhaap"], [9.6, "andar"], [9.95, "hi"], [10.2, "dabegi.", true]] },
  { end: 13.1, words: [[11.4, "Yahi"], [11.7, "hai"], [12.0, "pressure.", true]] },
  { end: 15.4, words: [[13.5, "Toh"], [13.75, "cooker", true], [14.15, "kaise"], [14.45, "banta"], [14.8, "hai?"]] },
  { end: 17, words: [[15.55, "Bas"], [15.85, "itna", true], [16.15, "sa..."]] },
];

export const STAMPS = [{ at: 12.0, end: 13.1, text: "pressure" }];

/** Camera: `t` = arrive time, `move` = seconds spent getting there. Between keys the camera holds with a tiny drift. */
export const CAMERA: CamKey[] = [
  { t: 0, move: 0, pos: [3.0, 2.9, 7.4], look: [0, 1.75, 0] },
  { t: 3.2, move: 1.0, pos: [1.9, 1.0, 5.7], look: [0, 1.2, 0] },
  { t: 5.3, move: 1.0, pos: [-2.7, 3.2, 7.4], look: [0, 2.3, 0] },
  { t: 7.6, move: 0.9, pos: [-2.0, 3.7, 6.0], look: [0, 2.0, 0] },
  { t: 9.8, move: 1.1, pos: [1.1, 1.9, 5.0], look: [0, 1.75, 0] },
  { t: 12.0, move: 0.8, pos: [2.9, 2.7, 7.4], look: [0, 2.0, 0] },
  { t: 13.85, move: 0.85, pos: [0, 2.75, 0.02], look: [0, 2.4, 0], ease: "in" }, // dive into the vent: the hidden cut
  { t: 13.95, move: 0, pos: [0, 1.9, 1.6], look: [0, 1.5, 0] },
  { t: 14.9, move: 0.95, pos: [3.0, 2.9, 7.4], look: [0, 1.75, 0], ease: "out" }, // same as key 0, so the video loops
];

/** Put files in public/ and name them here. Voice carries the video; effects sit well under it. */
export const VOICE: string | null = null; // e.g. "voice.mp3"
export const SFX: { at: number; file: string; volume?: number }[] = []; // e.g. { at: T.lid + 0.75, file: "clunk.mp3" }
