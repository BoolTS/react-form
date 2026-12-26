import type { RefObject } from "react";

import { useLayoutEffect, useRef } from "react";

const VIEWPORT_MARGIN = 8;

/**
 * Keeps an open overlay panel inside the left and right edges of the screen. The
 * position comes from the layout offsets, because the opening animation scales
 * the bounding box. It moves the panel with `transform`, since the placement
 * classes use the separate `translate` property. A panel that is pushed over its
 * anchor hides the arrow that follows it, which would otherwise lie on its text.
 */
export const useViewportShift = ({
    anchorRef,
    isVisible
}: {
    anchorRef: RefObject<HTMLElement | null>;
    isVisible: boolean;
}) => {
    const panelRef = useRef<HTMLDivElement | null>(null);

    useLayoutEffect(() => {
        const anchor = anchorRef.current;
        const panel = panelRef.current;
        const wrapper = panel?.parentElement;

        if (!isVisible || !anchor || !panel || !wrapper) {
            return;
        }

        const width = panel.offsetWidth;
        const isCentered = getComputedStyle(panel).translate.startsWith("-50%");
        const left =
            anchor.getBoundingClientRect().left +
            wrapper.offsetLeft +
            panel.offsetLeft -
            (!isCentered ? 0 : width / 2);
        const maxLeft =
            document.documentElement.clientWidth - VIEWPORT_MARGIN - width;
        const nextLeft = Math.max(VIEWPORT_MARGIN, Math.min(left, maxLeft));

        panel.style.transform =
            nextLeft === left ? "" : `translateX(${nextLeft - left}px)`;

        const top = wrapper.offsetTop + panel.offsetTop;
        const isBesideAnchor =
            top < anchor.offsetHeight && top + panel.offsetHeight > 0;
        const arrow = panel.nextElementSibling;

        if (arrow instanceof HTMLElement) {
            arrow.style.visibility =
                nextLeft !== left && isBesideAnchor ? "hidden" : "";
        }
    }, [anchorRef, isVisible]);

    return panelRef;
};
