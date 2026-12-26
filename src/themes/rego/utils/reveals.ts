import type { CascadeOptions, RevealOptions } from "@awesome-reveal/react";

export const revealPresets = Object.freeze({
    header: { from: { opacity: 0, y: -12 }, duration: 400 },
    surface: { from: { opacity: 0, y: 16 }, duration: 450 },
    fade: { from: { opacity: 0 }, duration: 400 }
}) satisfies Readonly<Record<string, RevealOptions>>;

export const cascadePresets = Object.freeze({
    cards: { from: { opacity: 0, y: 16 }, duration: 450, interval: 60 }
}) satisfies Readonly<Record<string, CascadeOptions>>;
