import type { ComponentProps, ReactNode } from "react";
type TProps = ComponentProps<"div"> & Partial<{
    kind: "normal" | "warning" | "danger" | "alert";
    size: "small" | "medium" | "large";
    description: string;
    visible: boolean;
    placement: "top" | "bottom" | "left" | "right" | "topLeft" | "topRight" | "bottomLeft" | "bottomRight" | "leftTop" | "leftBottom" | "rightTop" | "rightBottom";
    header?: ReactNode;
    body?: ReactNode;
    maxHeight?: number;
    maxWidth?: number;
    closeCallback: () => void;
}>;
/**
 * Dropdown anchored to its children. The available space is measured right before
 * it opens and when the page resizes while it is open, never while it is closed.
 */
export declare const DropdownList: ({ kind, size, placement, visible, maxWidth, maxHeight, header, children, body, className, closeCallback, ...rootProps }: TProps) => import("react").JSX.Element;
export {};
