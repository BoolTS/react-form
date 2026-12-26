import type { ComponentProps } from "react";
type TProps = ComponentProps<"div"> & {
    kind?: "normal" | "highlight" | "info" | "orange";
    size?: "small" | "medium" | "large";
};
export declare const IconBadge: ({ size, kind, className, ...rootProps }: TProps) => import("react").JSX.Element;
export {};
