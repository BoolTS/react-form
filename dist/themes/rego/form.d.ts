import type { ComponentProps } from "react";
import { Form as CoreForm } from "../../core/index.js";
type TProps = ComponentProps<typeof CoreForm>;
export declare const Form: ({ onSubmit, ...props }: TProps) => import("react").JSX.Element;
export {};
