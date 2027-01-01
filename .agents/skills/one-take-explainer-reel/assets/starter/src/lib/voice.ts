import type { Phrase } from "./Captions";

/** Shape of src/voice.json, written by audio/make_voice.py. */
export type VoiceFile = { duration: number; lines: Record<string, { start: number; end: number; words: number[] }>; phrases: unknown };

/**
 * Hang every beat on a spoken word, so a new voice re-times the whole film:
 *   import json from "./voice.json";
 *   const v = readVoice(json);
 *   export const DURATION = v.duration, PHRASES = v.phrases;
 *   export const T = { fire: v.word("open", 7), lid: v.word("lid", 1) };   // line id, word number from 0
 */
export const readVoice = (v: VoiceFile) => {
  const line = (id: string) => { const l = v.lines[id]; if (!l) throw new Error(`No line "${id}" in voice.json`); return l; };
  return {
    duration: Math.round(v.duration * 10) / 10,
    phrases: v.phrases as Phrase[],
    word: (id: string, i = 0) => { const s = line(id).words[i]; if (s === undefined) throw new Error(`Line "${id}" has no word ${i}`); return s; },
    end: (id: string) => line(id).end,
    /** Volume for effects: 0.4 while someone speaks, 1 in the pauses. */
    duck: (t: number) => Math.min(...Object.values(v.lines).map((l) => 0.4 + 0.6 * Math.min(1, Math.max(l.start - t, t - l.end, 0) / 0.1))),
  };
};
