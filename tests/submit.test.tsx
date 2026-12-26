import type { ReactNode } from "react";

import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, mock, spyOn, test } from "bun:test";
import { createPortal } from "react-dom";
import { Form, Input, Select, TextArea } from "../src";
import {
    createManualValidation,
    noop,
    required,
    submit,
    wait
} from "./helpers";

afterEach(cleanup);

describe("fields that belong to the form", () => {
    test("a field removed from the DOM leaves the form", async () => {
        const onSubmit = mock();
        const { rerender } = render(
            <Form onSubmit={onSubmit}>
                <Input
                    value=""
                    onChange={noop}
                    validation={{ rules: required() }}
                />
            </Form>
        );

        await submit();
        expect(onSubmit).toHaveBeenCalledTimes(0);

        rerender(<Form onSubmit={onSubmit} />);
        await submit();
        expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    test("the form attribute joins a field from a portal", async () => {
        const onSubmit = mock();
        const onValidationFailed = mock();

        render(
            <Form
                id="main"
                onSubmit={onSubmit}
                onValidationFailed={onValidationFailed}>
                {createPortal(
                    <Input
                        form="main"
                        value=""
                        onChange={noop}
                        validation={{ rules: required() }}
                    />,
                    document.body
                )}
            </Form>
        );
        await submit();

        expect(onSubmit).toHaveBeenCalledTimes(0);
        expect(onValidationFailed).toHaveBeenCalledTimes(1);
    });

    test("warns about a portaled field, unless it opts out", () => {
        const warn = spyOn(console, "warn").mockImplementation(noop);
        const field = {
            value: "",
            onChange: noop,
            validation: { rules: required() }
        };

        render(<Input {...field} />);
        render(
            <Form>
                <Input {...field} />
                {createPortal(<Input {...field} form="" />, document.body)}
            </Form>
        );
        expect(warn).toHaveBeenCalledTimes(0);

        render(
            <Form>{createPortal(<Input {...field} />, document.body)}</Form>
        );
        expect(warn).toHaveBeenCalledTimes(1);

        warn.mockRestore();
    });

    test("a field named elements does not disable validation", async () => {
        const onSubmit = mock();
        const { container } = render(
            <Form onSubmit={onSubmit}>
                <Input
                    name="elements"
                    value=""
                    onChange={noop}
                    validation={{ rules: required() }}
                />
            </Form>
        );
        const form = container.querySelector("form")!;

        Object.defineProperty(form, "elements", {
            value: container.querySelector("input")
        });
        await submit(form);

        expect(onSubmit).toHaveBeenCalledTimes(0);
    });
});

describe("submit", () => {
    test("a form nested through a portal does not submit the outer one", async () => {
        const onOuterSubmit = mock();
        const onInnerSubmit = mock();

        render(
            <Form onSubmit={onOuterSubmit}>
                {createPortal(
                    <Form id="inner" onSubmit={onInnerSubmit} />,
                    document.body
                )}
            </Form>
        );
        await submit(document.querySelector("#inner"));

        expect(onInnerSubmit).toHaveBeenCalledTimes(1);
        expect(onOuterSubmit).toHaveBeenCalledTimes(0);
    });

    test("validates again when the form is edited during a validation", async () => {
        const onSubmit = mock();
        const onValidationFailed = mock();
        const { rules, values, settle } = createManualValidation();
        const { container } = render(
            <Form onSubmit={onSubmit} onValidationFailed={onValidationFailed}>
                <Input defaultValue="good" validation={{ rules }} />
            </Form>
        );

        await submit();
        fireEvent.change(container.querySelector("input")!, {
            target: { value: "bad" }
        });
        settle(true);
        await wait(5);
        expect(onSubmit).toHaveBeenCalledTimes(0);

        settle(false);
        await wait(5);
        expect(values).toEqual(["good", "bad"]);
        expect(onSubmit).toHaveBeenCalledTimes(0);
        expect(onValidationFailed).toHaveBeenCalledTimes(1);
    });

    test("ignores another submit while validating, then accepts one", async () => {
        const onSubmit = mock();
        const { rules, settle } = createManualValidation();

        render(
            <Form onSubmit={onSubmit}>
                <Input value="a" onChange={noop} validation={{ rules }} />
            </Form>
        );
        await submit();
        await submit();
        settle(true);
        await wait(5);
        expect(onSubmit).toHaveBeenCalledTimes(1);

        await submit();
        settle(true);
        await wait(5);
        expect(onSubmit).toHaveBeenCalledTimes(2);
    });

    test("does not call back once the form is removed", async () => {
        const onSubmit = mock();
        const onValidationFailed = mock();
        const { rules, settle } = createManualValidation();
        const { unmount } = render(
            <Form onSubmit={onSubmit} onValidationFailed={onValidationFailed}>
                <Input value="a" onChange={noop} validation={{ rules }} />
            </Form>
        );

        await submit();
        unmount();
        settle(true);
        await wait(5);

        expect(onSubmit).toHaveBeenCalledTimes(0);
        expect(onValidationFailed).toHaveBeenCalledTimes(0);
    });

    test("noValidate skips native constraints, not validations", async () => {
        const onSubmit = mock();
        const onValidationFailed = mock();
        const { container } = render(
            <Form
                noValidate
                onSubmit={onSubmit}
                onValidationFailed={onValidationFailed}>
                <Input
                    required
                    value=""
                    onChange={noop}
                    validation={{ rules: required() }}
                />
            </Form>
        );
        const isNotPrevented = fireEvent.submit(
            container.querySelector("form")!
        );

        await wait(5);

        expect(isNotPrevented).toBe(false);
        expect(onSubmit).toHaveBeenCalledTimes(0);
        expect(onValidationFailed).toHaveBeenCalledTimes(1);
    });
});

describe("validated value", () => {
    /**
     * Submits a form and collects the values its fields were validated with.
     * @param renderFields Renders the fields with the recording rules.
     * @returns The recorded values.
     */
    const collectValues = async (
        renderFields: (
            rules: Array<{
                execute: (value: unknown) => boolean;
                message: string;
            }>
        ) => ReactNode
    ) => {
        const values: Array<unknown> = [];
        const execute = (value: unknown) => {
            values.push(value);
            return true;
        };

        render(<Form>{renderFields([{ execute, message: "" }])}</Form>);
        await submit();

        return values;
    };

    test.each([
        ["checkbox", false, null],
        ["checkbox", true, "yes"],
        ["radio", false, null],
        ["radio", true, "yes"]
    ] as const)("%s with checked %p is %p", async (type, checked, expected) => {
        expect(
            await collectValues((rules) => (
                <Input
                    type={type}
                    value="yes"
                    checked={checked}
                    onChange={noop}
                    validation={{ rules }}
                />
            ))
        ).toEqual([expected]);
    });

    test("every radio of a group gets the selected value", async () => {
        expect(
            await collectValues((rules) =>
                ["a", "b"].map((value) => (
                    <Input
                        key={value}
                        type="radio"
                        name="group"
                        value={value}
                        defaultChecked={value === "b"}
                        validation={{ rules }}
                    />
                ))
            )
        ).toEqual(["b", "b"]);
    });

    test("uncontrolled fields use what the DOM contains", async () => {
        expect(
            await collectValues((rules) => (
                <>
                    <Input defaultValue="a" validation={{ rules }} />
                    <Select defaultValue="b" validation={{ rules }}>
                        <option value="a" />
                        <option value="b" />
                    </Select>
                    <TextArea defaultValue="c" validation={{ rules }} />
                    <Input validation={{ rules }} />
                </>
            ))
        ).toEqual(["a", "b", "c", ""]);
    });

    test("controlled values keep their type", async () => {
        expect(
            await collectValues((rules) => (
                <Input value={0} onChange={noop} validation={{ rules }} />
            ))
        ).toEqual([0]);
    });
});

describe("validation options", () => {
    test("runs when an uncontrolled field or a checkbox changes", async () => {
        const callback = mock();
        const { container } = render(
            <>
                <Input
                    validation={{
                        rules: required(),
                        behaviors: ["change"],
                        callback
                    }}
                />
                <Input
                    type="checkbox"
                    validation={{
                        rules: required(),
                        behaviors: ["change"],
                        callback
                    }}
                />
            </>
        );
        const [text, checkbox] = container.querySelectorAll("input");

        fireEvent.change(text!, { target: { value: "a" } });
        await wait(5);
        expect(callback).toHaveBeenCalledTimes(1);

        fireEvent.click(checkbox!);
        await wait(5);
        expect(callback).toHaveBeenCalledTimes(2);
        expect(callback.mock.lastCall?.[0].finalResult).toBe(true);
    });

    test("an older result does not replace a newer one", async () => {
        const callback = mock();
        const { rules, settle } = createManualValidation();
        const props = {
            onChange: noop,
            validation: {
                rules,
                prevent: false,
                behaviors: ["change" as const],
                callback
            }
        };
        const { rerender } = render(<Input {...props} value="old" />);

        rerender(<Input {...props} value="new" />);
        await wait(5);
        settle(false, 1);
        await wait(5);
        settle(true);
        await wait(5);

        expect(callback).toHaveBeenCalledTimes(1);
        expect(callback.mock.lastCall?.[0].finalResult).toBe(false);
    });

    test("deps validate only when one of them changes", async () => {
        const callback = mock();
        const field = (dep: string) => (
            <Input
                value="a"
                onChange={noop}
                validation={{ prevent: false, deps: [dep], callback }}
            />
        );
        const { rerender } = render(field("x"));

        rerender(field("x"));
        await wait(5);
        expect(callback).toHaveBeenCalledTimes(0);

        rerender(field("y"));
        await wait(5);
        expect(callback).toHaveBeenCalledTimes(1);
    });
});
