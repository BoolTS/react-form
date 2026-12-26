# @bool-ts/react-form

React forms with validation, plus ready-made themes. `onSubmit` runs only after every field has passed its rules.

## Install

```sh
bun add @bool-ts/react-form
```

Themes also need these packages:

```sh
bun add @awesome-reveal/react lucide-react react-dom
```

Requires React 19.2 or later. Tailwind CSS 4 is needed only for the Tailwind build of a theme.

## Themes

| Theme | Mode | Import path |
| --- | --- | --- |
| `rego` | Light | `@bool-ts/react-form/themes/rego` |
| `bool-dark` | Dark | `@bool-ts/react-form/themes/bool-dark` |

Every theme has the same components and the same props, so switching themes only means changing the import path. Themes do not set the background of the page.

### With Tailwind CSS

```css
@import "tailwindcss";
@import "@bool-ts/react-form/themes/<theme>/theme.css";
```

```tsx
import { Form, Input } from "@bool-ts/react-form/themes/<theme>";
```

Colors can be changed in the `@theme` of your app, for example `--color-error`. The full list is in the `theme.css` of each theme.

### Without Tailwind CSS

The class names are prefixed, so these styles do not affect the rest of your app.

```tsx
import "@bool-ts/react-form/themes/<theme>/styles.css";

import { Form, Input } from "@bool-ts/react-form/themes/<theme>/standalone";
```

### Without a theme

`@bool-ts/react-form` exports unstyled `Form`, `Input`, `Select` and `TextArea`. They do not show error messages: read them from `validation.callback`.

## Usage

```tsx
import { Button, Form, Input, Label } from "@bool-ts/react-form/themes/rego";

export const LoginForm = () => (
    <Form
        onSubmit={({ element }) => {
            if (element) {
                console.log(Object.fromEntries(new FormData(element)));
            }
        }}
        onValidationFailed={({ results }) => console.log(results)}>
        <Label htmlFor="email" required>
            Email
        </Label>
        <Input
            id="email"
            name="email"
            validation={{
                rules: [
                    {
                        execute: (value) => String(value ?? "").includes("@"),
                        message: "Enter a valid email"
                    }
                ],
                behaviors: ["change", "blur"],
                delayInMs: 300
            }}
        />
        <Button type="submit" kind="primary">
            Sign in
        </Button>
    </Form>
);
```

## Validation

Fields take one `validation` prop:

| Option | Default | Description |
| --- | --- | --- |
| `rules` | `[]` | List of `{ execute, message }`. `execute` receives the value and returns a boolean or a promise of one. |
| `behaviors` | none | When to validate besides submit: `"change"`, `"focus"`, `"blur"`. |
| `prevent` | `true` | Skips the first validation, so a new form shows no errors. Submit always validates. |
| `delayInMs` | none | Waits before validating a change. |
| `deps` | none | Validates again when one of these values changes. |
| `callback` | none | Receives `{ finalResult, results }` after each validation. |

A field belongs to the form that contains it in the DOM:

- Removed from the DOM: it leaves the form.
- Outside the form, such as in a modal: set `form="<form id>"` to include it.
- `form=""`: the form ignores it.

## Components

- Fields: `Form`, `Input`, `Select`, `TextArea`, `CheckList`, `Toggle`, `Label`
- Actions: `Button`, `DropdownList`, `Pagination`, `Popconfirm`
- Display: `Avatar`, `Badge`, `Card`, `Collapse`, `IconBadge`, `Modal`, `Section`, `Table`, `Tooltip`

`Card` comes with `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent` and `CardFooter`.

### Sizes

`small`, `medium` (default) and `large`:

- `controlSize` on `Input`, `Select`, `TextArea` and `CheckList`, because `size` is a native attribute of inputs and selects.
- `size` on the other components. `Form` and `Collapse` have no size.

### Error display

`Input`, `Select` and `TextArea` show errors below the field. Set `errorDisplay="tooltip"` to show them in a tooltip.

## Development

```sh
bun install
bun run typecheck
bun test
bun run build
```

## License

MIT
