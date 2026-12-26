export type TValidationRule<T = unknown> = {
    execute: (value: T) => boolean | Promise<boolean>;
    message: string | (() => string);
};

export type TValidationResult = {
    result: boolean;
    message: string;
};

export type TFieldValidation = {
    rules?: Array<TValidationRule>;
    prevent?: boolean;
    delayInMs?: number;
    behaviors?: Array<"change" | "focus" | "blur">;
    deps?: ReadonlyArray<unknown>;
    callback?: (args: {
        finalResult: boolean;
        results: Array<TValidationResult>;
    }) => unknown;
};

export type TArguments = Record<string, unknown>;
export type TReferences =
    | HTMLFormElement
    | HTMLButtonElement
    | HTMLInputElement
    | HTMLOutputElement
    | HTMLSelectElement
    | HTMLTextAreaElement;

export type TValidateOptions = {
    isForced?: boolean;
};

export type TFieldElement =
    HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export type TMetadata = {
    node: TReferences;
    validationHandler?: (
        options?: TValidateOptions
    ) => Array<TValidationResult> | Promise<Array<TValidationResult>>;
};

export const calculateValidations = async <T = unknown>(
    value: T,
    rules: Array<TValidationRule>
): Promise<Array<TValidationResult>> => {
    const results: Array<TValidationResult> = [];

    if (rules.length === 0) {
        return results;
    }

    const validateResults = await Promise.allSettled(
        rules.map(async ({ execute, message }) =>
            Object.freeze({
                result: await execute(value),
                message: typeof message === "string" ? message : message()
            })
        )
    );

    for (const result of validateResults) {
        if (result.status === "rejected") {
            results.push({
                result: false,
                message: result.reason.toString()
            });
        } else {
            results.push(result.value);
        }
    }

    return results;
};
