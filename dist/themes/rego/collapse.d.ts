import type { ReactNode } from "react";
type TProps = {
    open: boolean;
    keepMounted?: boolean;
    children?: ReactNode;
};
/**
 * Animates its children open and closed. They are unmounted while closed, so
 * fields inside leave their form; `keepMounted` only hides them, and the form
 * keeps validating them.
 * Closing waits for the animation end, so reduced motion shortens the animation
 * instead of removing it. Content is clipped only while moving, so that
 * dropdowns can overflow once opened.
 */
export declare const Collapse: ({ open, keepMounted, children }: TProps) => false | import("react").JSX.Element;
export {};
