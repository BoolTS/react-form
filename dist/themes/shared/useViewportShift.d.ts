import type { RefObject } from "react";
/**
 * Keeps an open overlay panel inside the left and right edges of the screen. The
 * position comes from the layout offsets, because the opening animation scales
 * the bounding box. It moves the panel with `transform`, since the placement
 * classes use the separate `translate` property. A panel that is pushed over its
 * anchor hides the arrow that follows it, which would otherwise lie on its text.
 */
export declare const useViewportShift: ({ anchorRef, isVisible }: {
    anchorRef: RefObject<HTMLElement | null>;
    isVisible: boolean;
}) => RefObject<HTMLDivElement | null>;
