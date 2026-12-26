import type { ReactNode } from "react";
import { revealPresets } from "./utils/reveals.js";
type TProps = {
    size?: "small" | "medium" | "large";
    children?: ReactNode;
    className?: string | Array<string>;
    heading?: {
        title: ReactNode;
        description?: ReactNode;
        actions?: ReactNode;
    };
    reveal?: keyof typeof revealPresets | false;
};
/**
 * Bordered page section with an optional heading. It reveals itself on entry;
 * use `reveal="fade"` when it is nested in another revealed element.
 */
export declare const Section: ({ size, children, className, heading, reveal }: TProps) => "" | 0 | 0n | import("react").JSX.Element | undefined;
export {};
