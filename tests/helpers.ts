import { act, fireEvent } from "@testing-library/react";

/**
 * Waits inside `act`, so that timers and async validations are flushed.
 * @param ms Time to wait in milliseconds.
 * @returns A promise that resolves once the time has passed.
 */
export const wait = (ms: number) =>
    act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)));

/**
 * Submits a form and waits for its validations.
 * @param form The form element, the first one of the page by default.
 */
export const submit = async (
    form: Element | null = document.querySelector("form")
) => {
    fireEvent.submit(form!);
    await wait(5);
};

/**
 * Does nothing; keeps controlled fields from warning about a missing handler.
 */
export const noop = () => {};

/**
 * Creates rules that pass only for truthy values.
 * @returns The rules.
 */
export const required = () => [
    { execute: (value: unknown) => !!value, message: "required" }
];

/**
 * Creates an async rule that the test settles by hand.
 * @returns The rules, the values they received, and a function that
 * settles the oldest pending one.
 */
export const createManualValidation = () => {
    const pending: Array<(result: boolean) => void> = [];
    const values: Array<unknown> = [];

    return {
        values,
        settle: (result: boolean, index = 0) =>
            pending.splice(index, 1)[0]?.(result),
        rules: [
            {
                execute: (value: unknown) => {
                    values.push(value);
                    return new Promise<boolean>((resolve) => {
                        pending.push(resolve);
                    });
                },
                message: "bad"
            }
        ]
    };
};
