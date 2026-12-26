type TProps = {
    size?: "small" | "medium" | "large";
    name?: string;
    form?: string;
    label?: string;
    value?: boolean;
    id?: string;
    onChange?: (payload: {
        value: boolean;
    }) => void;
};
/**
 * Switch backed by a checkbox. It keeps its own state when `value` is not given.
 * @param props Props of the checkbox, with `onChange` receiving the new value.
 * @returns The switch.
 */
export declare const Toggle: ({ size, value, onChange, ...rootProps }: TProps) => import("react").JSX.Element;
export {};
