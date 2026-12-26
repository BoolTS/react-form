import type { TSize } from "../shared/sizeClasses.js";
import type { ComponentProps } from "react";
/**
 * Surface that groups content. Its parts follow its size.
 * @param props Props of the native element.
 * @param props.size Spacing of the card and text size of its heading.
 * @param props.className Additional classes.
 * @returns The card.
 */
export declare const Card: ({ size, className, ...props }: ComponentProps<"div"> & {
    size?: TSize;
}) => import("react").JSX.Element;
export declare const CardHeader: ({ className, ...props }: ComponentProps<"div">) => import("react").JSX.Element;
export declare const CardTitle: ({ className, ...props }: ComponentProps<"div">) => import("react").JSX.Element;
export declare const CardDescription: ({ className, ...props }: ComponentProps<"div">) => import("react").JSX.Element;
export declare const CardAction: ({ className, ...props }: ComponentProps<"div">) => import("react").JSX.Element;
export declare const CardContent: ({ className, ...props }: ComponentProps<"div">) => import("react").JSX.Element;
export declare const CardFooter: ({ className, ...props }: ComponentProps<"div">) => import("react").JSX.Element;
