import type { ComponentProps } from "react";
type TProps = ComponentProps<"div"> & Partial<{
    content: string;
    visible: boolean;
    closeCallback: () => void;
    size: "small" | "medium" | "large";
    placement: "top" | "bottom" | "left" | "right" | "topLeft" | "topRight" | "bottomLeft" | "bottomRight" | "leftTop" | "leftBottom" | "rightTop" | "rightBottom";
}>;
export declare const Tooltip: ({ size, placement, visible, children, className, content, closeCallback, ...rootProps }: TProps) => import("react").JSX.Element;
export {};
