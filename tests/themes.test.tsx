import type { ReactNode } from "react";
import type { TSize } from "../src/themes/shared/sizeClasses";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, mock, spyOn, test } from "bun:test";
import * as boolDark from "../src/themes/bool-dark";
import * as rego from "../src/themes/rego";
import { noop, required, submit, wait } from "./helpers";

afterEach(cleanup);

const options = ["a", "b", "c"].map((value) => ({ value, label: value }));

const themes: Array<[string, typeof rego]> = [
    ["rego", rego],
    ["bool-dark", boolDark]
];

test("themes have the same components", () => {
    expect(Object.keys(boolDark).sort()).toEqual(Object.keys(rego).sort());
});

test.each(["small", "medium", "large"] as const)(
    "controls have the same height in every theme with size %s",
    (size) => {
        const height = { small: 8, medium: 10, large: 12 }[size];

        for (const [, { Avatar, Button, Input, Select }] of themes) {
            const { container, unmount } = render(
                <>
                    <Button size={size} />
                    <Avatar size={size} />
                    <Input controlSize={size} />
                    <Select controlSize={size} />
                </>
            );
            const has = (selector: string, name: string) =>
                container.querySelector(selector)!.classList.contains(name);

            expect(has("button", `h-${height}`)).toBe(true);
            expect(has("button + div", `size-${height}`)).toBe(true);
            expect(has("input", `h-${height - 0.5}`)).toBe(true);
            expect(has("select", `h-${height - 0.5}`)).toBe(true);
            unmount();
        }
    }
);

describe.each(themes)("%s", (_, theme) => {
    const {
        Avatar,
        Button,
        CheckList,
        Collapse,
        DropdownList,
        Form,
        IconBadge,
        Input,
        Modal,
        Pagination,
        Popconfirm,
        Select,
        Table,
        TextArea,
        Toggle
    } = theme;

    describe("CheckList", () => {
        test("can not be changed while disabled", () => {
            const onChange = mock();

            render(
                <CheckList disabled options={options} onChange={onChange} />
            );
            fireEvent.click(screen.getByText("a"));

            expect(onChange).toHaveBeenCalledTimes(0);
        });

        test("optionRender and the space key can toggle options", () => {
            const onChange = mock();

            render(
                <>
                    <CheckList
                        options={options}
                        onChange={onChange}
                        optionRender={({ value, toggle }) => (
                            <button key={value} type="button" onClick={toggle}>
                                {`custom ${value}`}
                            </button>
                        )}
                    />
                    <CheckList options={options} onChange={onChange} />
                </>
            );

            fireEvent.click(screen.getByText("custom b"));
            expect(onChange).toHaveBeenLastCalledWith({ values: ["b"] });

            fireEvent.keyDown(screen.getAllByRole("checkbox")[0]!, {
                key: " "
            });
            expect(onChange).toHaveBeenLastCalledWith({ values: ["a"] });
        });

        test("follows values when the parent changes them", async () => {
            const onSubmit = mock();
            const { rerender } = render(
                <Form onSubmit={onSubmit}>
                    <CheckList
                        options={options}
                        values={["a"]}
                        validation={{ rules: required() }}
                    />
                </Form>
            );

            rerender(
                <Form onSubmit={onSubmit}>
                    <CheckList
                        options={options}
                        values={[]}
                        validation={{ rules: required() }}
                    />
                </Form>
            );
            await submit();

            expect(onSubmit).toHaveBeenCalledTimes(0);
        });

        test("keeps the user's choice when the parent rerenders", async () => {
            const onSubmit = mock();
            const list = () => (
                <Form onSubmit={onSubmit}>
                    <CheckList
                        options={options}
                        values={[]}
                        validation={{ rules: required() }}
                    />
                </Form>
            );
            const { rerender } = render(list());

            fireEvent.click(screen.getByText("a"));
            rerender(list());
            await submit();

            expect(onSubmit).toHaveBeenCalledTimes(1);
        });

        test("ignores values whose option was removed", async () => {
            const onSubmit = mock();

            render(
                <Form onSubmit={onSubmit}>
                    <CheckList
                        options={options}
                        values={["removed"]}
                        validation={{ rules: required() }}
                    />
                </Form>
            );
            await submit();

            expect(onSubmit).toHaveBeenCalledTimes(0);
        });

        test("min can be reached, and is checked on submit", async () => {
            const onSubmit = mock();

            render(
                <Form onSubmit={onSubmit}>
                    <CheckList options={options} min={2} max={2} />
                </Form>
            );
            fireEvent.click(screen.getByText("a"));
            await submit();
            expect(onSubmit).toHaveBeenCalledTimes(0);
            expect(screen.getByText("Select at least 2")).toBeTruthy();

            fireEvent.click(screen.getByText("b"));
            fireEvent.click(screen.getByText("c"));
            fireEvent.click(screen.getByText("a"));
            await submit();
            expect(onSubmit).toHaveBeenCalledTimes(1);
            expect(document.querySelector("input")?.value).toBe("a|b");
        });
    });

    test("buttons inside components do not submit the form", () => {
        render(
            <Form>
                <Popconfirm visible title="Sure?" />
                <Pagination currentPage={5} limit={10} totalDocs={200} />
                <Modal visible title="Title" />
            </Form>
        );

        const buttons = [...document.querySelectorAll("button")];

        expect(buttons.length).toBeGreaterThan(5);
        expect(
            buttons.filter((button) => button.getAttribute("type") !== "button")
        ).toEqual([]);
    });

    test.each([
        [false, 1],
        [true, 0]
    ])("closed Collapse with keepMounted %p", async (keepMounted, submits) => {
        const onSubmit = mock();

        render(
            <Form onSubmit={onSubmit}>
                <Collapse open={false} keepMounted={keepMounted}>
                    <Input
                        value=""
                        onChange={noop}
                        validation={{ rules: required() }}
                    />
                </Collapse>
            </Form>
        );
        await submit();

        expect(onSubmit).toHaveBeenCalledTimes(submits);
    });

    test("fields call the validation callback they are given", async () => {
        const callback = mock();
        const props = { validation: { rules: required(), callback } };

        render(
            <Form>
                <Input {...props} />
                <Select {...props} />
                <TextArea {...props} />
                <CheckList {...props} />
            </Form>
        );
        await submit();
        await wait(5);

        expect(callback).toHaveBeenCalledTimes(4);
    });

    test("table rows with a rowKey keep their fields", () => {
        const table = (names: Array<string>) => (
            <Table
                schema={{ field: { title: "Field" } }}
                rowKey={(_, index) => names[index]!}
                data={names.map((name) => ({
                    field: (
                        <Input name={name} defaultValue={`value of ${name}`} />
                    )
                }))}
            />
        );
        const { container, rerender } = render(table(["a", "b"]));

        rerender(table(["b"]));

        expect(container.querySelector("input")?.value).toBe("value of b");
    });

    describe("Pagination", () => {
        test.each([0, -1, NaN])("renders nothing with limit %p", (limit) => {
            const { container } = render(
                <Pagination limit={limit} currentPage={1} totalDocs={10} />
            );

            expect(container.innerHTML).toBe("");
        });

        test("returns to the last page from beyond it", () => {
            const onPageChange = mock();

            render(
                <Pagination
                    limit={10}
                    currentPage={9}
                    totalDocs={50}
                    onPageChange={onPageChange}
                />
            );

            expect(
                screen.getByLabelText("Next page").hasAttribute("disabled")
            ).toBe(true);

            fireEvent.click(screen.getByLabelText("Previous page"));
            expect(onPageChange).toHaveBeenCalledWith(5);
        });
    });

    test("a loading button is disabled and shows a spinner", () => {
        const onClick = mock();

        render(<Button loading onClick={onClick} children="Save" />);

        const button = screen.getByRole("button");

        fireEvent.click(button);
        expect(onClick).toHaveBeenCalledTimes(0);
        expect(button.querySelector("svg")).toBeTruthy();
    });

    describe("overlays", () => {
        test("Popconfirm stays usable when confirming fails", async () => {
            const confirmCallback = mock(() => Promise.resolve());
            const report = spyOn(globalThis, "reportError").mockImplementation(
                noop
            );

            confirmCallback.mockImplementationOnce(() =>
                Promise.reject(new Error("api"))
            );
            render(<Popconfirm visible confirmCallback={confirmCallback} />);

            fireEvent.click(screen.getByText("Confirm"));
            await wait(10);
            expect(report).toHaveBeenCalledTimes(1);

            fireEvent.click(screen.getByText("Confirm"));
            await wait(150);
            expect(confirmCallback).toHaveBeenCalledTimes(2);
            expect(screen.queryByText("Confirm")).toBeNull();

            report.mockRestore();
        });

        test("closeCallback runs only when an overlay closes by itself", async () => {
            const closeCallback = mock();
            const dropdown = (visible: boolean) => (
                <DropdownList
                    visible={visible}
                    body="body"
                    closeCallback={closeCallback}
                />
            );
            const { rerender } = render(dropdown(true));

            rerender(dropdown(false));
            await wait(150);
            expect(closeCallback).toHaveBeenCalledTimes(0);

            rerender(dropdown(true));
            fireEvent.click(document.body);
            await wait(150);
            expect(closeCallback).toHaveBeenCalledTimes(1);
        });

        test("Modal calls closeCallback on cancel", async () => {
            const closeCallback = mock();

            render(<Modal visible closeCallback={closeCallback} />);
            fireEvent.click(screen.getByText("Cancel"));
            await wait(150);

            expect(closeCallback).toHaveBeenCalledTimes(1);
        });

        test("Escape closes only the top modal", async () => {
            const closeFirst = mock();
            const closeSecond = mock();

            render(
                <>
                    <Modal visible title="1" closeCallback={closeFirst} />
                    <Modal visible title="2" closeCallback={closeSecond} />
                </>
            );

            fireEvent.keyDown(window, { key: "Escape" });
            await wait(150);
            expect(closeFirst).toHaveBeenCalledTimes(0);
            expect(closeSecond).toHaveBeenCalledTimes(1);

            fireEvent.keyDown(window, { key: "Escape" });
            await wait(150);
            expect(closeFirst).toHaveBeenCalledTimes(1);
        });
    });

    test("Toggle without a value shows its own state", () => {
        const { container } = render(<Toggle />);
        const track = container.querySelector("input")!.nextElementSibling!;

        const initialClassName = track.className;

        fireEvent.click(container.querySelector("input")!);
        expect(track.className).not.toBe(initialClassName);
    });

    test("Avatar and IconBadge keep the given className", () => {
        const { container } = render(
            <>
                <Avatar className="mine" />
                <IconBadge className="mine" />
            </>
        );

        expect(container.querySelectorAll(".mine").length).toBe(2);
    });

    test("fields and forms expose their element through ref", () => {
        const form = createRef<HTMLFormElement>();
        const input = createRef<HTMLInputElement>();
        const select = createRef<HTMLSelectElement>();
        const textArea = createRef<HTMLTextAreaElement>();

        render(
            <Form ref={form}>
                <Input ref={input} />
                <Select ref={select} />
                <TextArea ref={textArea} />
            </Form>
        );

        expect(
            [form, input, select, textArea].map(
                ({ current }) => current?.tagName
            )
        ).toEqual(["FORM", "INPUT", "SELECT", "TEXTAREA"]);
    });

    test("an invalid field is announced", async () => {
        render(
            <Form>
                <Input validation={{ rules: required() }} />
            </Form>
        );
        await submit();

        expect(
            document.querySelector("input")?.getAttribute("aria-invalid")
        ).toBe("true");
        expect(screen.getByRole("alert").textContent).toBe("required");
    });

    describe("texts", () => {
        const schema = { name: { title: "Name" } };

        test("are in English by default, also when undefined", () => {
            render(
                <>
                    <Table schema={schema} emptyText={undefined} />
                    <Table schema={schema} loading loadingText={undefined} />
                    <Pagination
                        limit={1}
                        currentPage={1}
                        totalDocs={2}
                        previousText={undefined}
                        nextText={undefined}
                    />
                    <Modal visible closeText={undefined} />
                </>
            );

            expect(screen.getByText("No data")).toBeTruthy();
            expect(screen.getByText("Fetching data")).toBeTruthy();
            expect(screen.getByLabelText("Previous page")).toBeTruthy();
            expect(screen.getByLabelText("Next page")).toBeTruthy();
            expect(screen.getByLabelText("Close")).toBeTruthy();
        });

        test.each([[[]], [null], [undefined]])(
            "a table with data %p says that it has no data",
            (data) => {
                render(<Table schema={schema} data={data} />);

                expect(screen.getByText("No data")).toBeTruthy();
            }
        );

        test("can be replaced", () => {
            render(
                <>
                    <Table schema={schema} emptyText="Trống" />
                    <Table schema={schema} loading loadingText="Đang tải" />
                    <Pagination
                        limit={1}
                        currentPage={1}
                        totalDocs={2}
                        previousText="Trang trước"
                        nextText="Trang sau"
                    />
                    <Modal visible closeText="Đóng" />
                </>
            );

            expect(screen.getByText("Trống")).toBeTruthy();
            expect(screen.getByText("Đang tải")).toBeTruthy();
            expect(screen.getByLabelText("Trang trước")).toBeTruthy();
            expect(screen.getByLabelText("Trang sau")).toBeTruthy();
            expect(screen.getByLabelText("Đóng")).toBeTruthy();
        });

        test.each([
            [{ min: 1 }, [], "Select at least 1"],
            [{ min: 1, minText: "Chọn ít nhất 1" }, [], "Chọn ít nhất 1"],
            [{ max: 1 }, ["a", "b"], "Select at most 1"],
            [{ max: 1, maxText: "Chọn tối đa 1" }, ["a", "b"], "Chọn tối đa 1"]
        ])("CheckList limits %p", async (limits, values, message) => {
            render(
                <Form>
                    <CheckList options={options} values={values} {...limits} />
                </Form>
            );
            await submit();

            expect(screen.getByRole("alert").textContent).toBe(message);
        });
    });

    describe("sizes", () => {
        const { Badge, Card, CardContent, CardHeader, CardTitle, Label } =
            theme;
        const { Section, Tooltip } = theme;
        const schema = { name: { title: "Name" } };
        const options = [{ value: "a", label: "a" }];

        test.each<[string, (size: TSize) => ReactNode]>([
            ["Avatar", (size) => <Avatar size={size} />],
            ["Badge", (size) => <Badge size={size} />],
            ["Button", (size) => <Button size={size} />],
            [
                "Card",
                (size) => (
                    <Card size={size}>
                        <CardHeader>
                            <CardTitle />
                        </CardHeader>
                        <CardContent />
                    </Card>
                )
            ],
            [
                "CheckList",
                (size) => <CheckList controlSize={size} options={options} />
            ],
            [
                "DropdownList",
                (size) => <DropdownList visible size={size} body="body" />
            ],
            ["IconBadge", (size) => <IconBadge size={size} />],
            ["Input", (size) => <Input controlSize={size} />],
            [
                "Input checkbox",
                (size) => <Input type="checkbox" controlSize={size} />
            ],
            ["Label", (size) => <Label size={size} />],
            ["Modal", (size) => <Modal visible size={size} />],
            [
                "Pagination",
                (size) => (
                    <Pagination
                        size={size}
                        limit={1}
                        currentPage={1}
                        totalDocs={9}
                    />
                )
            ],
            [
                "Popconfirm",
                (size) => <Popconfirm visible size={size} title="title" />
            ],
            ["Section", (size) => <Section size={size}>body</Section>],
            ["Select", (size) => <Select controlSize={size} />],
            ["Table", (size) => <Table size={size} schema={schema} />],
            ["TextArea", (size) => <TextArea controlSize={size} />],
            ["Toggle", (size) => <Toggle size={size} />],
            [
                "Tooltip",
                (size) => <Tooltip visible size={size} content="content" />
            ]
        ])("%s looks different in every size", (_, renderSize) => {
            const classNames = (["small", "medium", "large"] as const).map(
                (size) => {
                    const { unmount } = render(renderSize(size));
                    const result = Array.from(
                        document.body.querySelectorAll("[class]"),
                        (element) => element.getAttribute("class")
                    ).join();

                    unmount();

                    return result;
                }
            );

            expect(new Set(classNames).size).toBe(3);
        });
    });

    describe("error color", () => {
        const validation = {
            rules: [{ execute: () => false, message: "wrong" }]
        };

        test.each([
            ["Input", <Input validation={validation} />],
            ["checkbox", <Input type="checkbox" validation={validation} />],
            ["radio", <Input type="radio" validation={validation} />],
            ["Select", <Select validation={validation} />],
            ["TextArea", <TextArea validation={validation} />],
            [
                "CheckList",
                <CheckList options={options} validation={validation} />
            ]
        ])("%s has it on its border and message", async (_, field) => {
            const { container } = render(<Form>{field}</Form>);
            const bordered = () =>
                container.querySelector(".border-error, .ring-error");

            expect(bordered()).toBeNull();
            await submit();

            expect(bordered()).toBeTruthy();
            expect(
                screen.getByText("wrong").classList.contains("text-error")
            ).toBe(true);
        });
    });
});
