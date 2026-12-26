import type { ComponentType } from "react";
import type { TFieldValidation, TValidationRule } from "../src";

import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, mock, test } from "bun:test";
import { Form, Input, Select, TextArea } from "../src";
import { noop, wait } from "./helpers";

type TFieldProps = {
    value?: string;
    onChange?: () => void;
    validation?: TFieldValidation;
};

const fields: Array<[string, ComponentType<TFieldProps>]> = [
    ["Input", Input],
    ["Select", Select],
    ["TextArea", TextArea]
];

const passing: Array<TValidationRule> = [{ execute: () => true, message: "" }];
const failing: Array<TValidationRule> = [
    { execute: () => false, message: "bad" }
];

afterEach(cleanup);

describe.each(fields)("%s", (_, Field) => {
    /**
     * Renders the field in a form and submits the form once.
     * @param props Props of the field.
     * @returns How often each of the form's callbacks was called.
     */
    const submitOnce = async (props: TFieldProps) => {
        const onSubmit = mock();
        const onValidationFailed = mock();
        const { container } = render(
            <Form onSubmit={onSubmit} onValidationFailed={onValidationFailed}>
                <Field {...props} />
            </Form>
        );

        fireEvent.submit(container.querySelector("form")!);
        await wait(5);

        return {
            submitted: onSubmit.mock.calls.length,
            failed: onValidationFailed.mock.calls.length
        };
    };

    test("submits when validations pass", async () => {
        expect(await submitOnce({ validation: { rules: passing } })).toEqual({
            submitted: 1,
            failed: 0
        });
    });

    test("blocks the submit without a callback", async () => {
        expect(
            await submitOnce({ validation: { rules: failing, prevent: false } })
        ).toEqual({ submitted: 0, failed: 1 });
    });

    test("validates on the first submit despite prevent", async () => {
        expect(
            await submitOnce({
                validation: { rules: failing, prevent: true, callback: noop }
            })
        ).toEqual({ submitted: 0, failed: 1 });
    });

    test("skips the first validation and debounces later changes", async () => {
        const callback = mock();
        const props: TFieldProps = {
            onChange: noop,
            validation: {
                rules: failing,
                behaviors: ["change"],
                delayInMs: 60,
                callback
            }
        };
        const { rerender } = render(<Field {...props} value="" />);

        await wait(100);
        expect(callback).toHaveBeenCalledTimes(0);

        rerender(<Field {...props} value="a" />);
        await wait(10);
        rerender(<Field {...props} value="b" />);
        await wait(10);
        expect(callback).toHaveBeenCalledTimes(0);

        await wait(100);
        expect(callback).toHaveBeenCalledTimes(1);
    });

    test("keeps a change made while a validation is running", async () => {
        const validated: Array<unknown> = [];
        const props: TFieldProps = {
            onChange: noop,
            validation: {
                prevent: false,
                behaviors: ["change"],
                delayInMs: 40,
                rules: [
                    {
                        execute: async (value) => {
                            validated.push(value);
                            await new Promise((resolve) =>
                                setTimeout(resolve, 60)
                            );
                            return true;
                        },
                        message: ""
                    }
                ]
            }
        };
        const { rerender } = render(<Field {...props} value="a" />);

        await wait(80);
        expect(validated).toEqual(["a"]);

        rerender(<Field {...props} value="b" />);
        await wait(150);
        expect(validated).toEqual(["a", "b"]);
    });

    describe.each(["focus", "blur"] as const)("on %s", (behavior) => {
        test.each([
            ["passing", passing, true],
            ["failing", failing, false]
        ] as const)(
            "calls callback once when %s",
            async (_, rules, finalResult) => {
                const callback = mock();
                const { container } = render(
                    <Field
                        validation={{
                            rules,
                            prevent: false,
                            behaviors: [behavior],
                            callback
                        }}
                    />
                );

                fireEvent[behavior](
                    container.querySelector("input, select, textarea")!
                );
                await wait(5);

                expect(callback).toHaveBeenCalledTimes(1);
                expect(callback.mock.calls[0]?.[0]).toMatchObject({
                    finalResult
                });
            }
        );
    });
});
