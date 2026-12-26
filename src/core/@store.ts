import type {
    TArguments,
    TMetadata,
    TValidateOptions,
    TValidationResult
} from "./@common";

import { EventBus } from "@bool-ts/event-bus";
import { getFormElements } from "./@formElements";

class FormMetadataStore extends EventBus<TArguments> {
    #store: Map<string, TMetadata> = new Map();

    get(id: string) {
        return this.#store.get(id);
    }

    set(id: string, metadata: TMetadata) {
        this.#store.set(id, metadata);
    }

    delete(id: string) {
        this.#store.delete(id);
    }

    /**
     * Validates a registered element, or every registered field of a form.
     * @param id Id the element was registered with.
     * @param options Set `isForced` to also validate fields whose first
     * validation would be skipped by `validation.prevent`.
     * @returns The collected validation results, empty if the id is unknown.
     */
    async validate(
        id: string,
        options?: TValidateOptions
    ): Promise<Array<TValidationResult>> {
        const metadata = this.#store.get(id);
        const results: Array<TValidationResult> = [];

        if (!metadata) {
            return results;
        }

        const metadatas: TMetadata[] = [];

        if (metadata.node instanceof HTMLFormElement) {
            const insideFormNodes = new Set(getFormElements(metadata.node));

            for (const [, value] of this.#store.entries()) {
                if (insideFormNodes.has(value.node)) {
                    metadatas.push(value);
                }
            }
        } else {
            metadatas.push(metadata);
        }

        if (metadatas.length === 0) {
            return results;
        }

        const validationResults = await Promise.allSettled(
            metadatas.map(async (metadata) =>
                this.#handleMetadata(metadata, options)
            )
        );

        for (const validationResult of validationResults) {
            if (validationResult.status === "rejected") {
                results.push({
                    result: false,
                    message: validationResult.reason
                });
            } else {
                results.push(...validationResult.value);
            }
        }

        return results;
    }

    /**
     * Runs the validation handler of one registered element.
     * @param metadata Metadata of the element to validate.
     * @param options Options passed on to the validation handler.
     * @returns The handler's results, or one passing result without a handler.
     */
    async #handleMetadata(
        { node, validationHandler }: TMetadata,
        options?: TValidateOptions
    ): Promise<TValidationResult[]> {
        if (node instanceof HTMLFormElement || !validationHandler) {
            return [
                {
                    result: true,
                    message: ""
                }
            ];
        }

        return validationHandler(options);
    }
}

const STORE_KEY = Symbol.for("@bool-ts/react-form/store");
const globalStores = globalThis as typeof globalThis & {
    [STORE_KEY]?: FormMetadataStore;
};

export const formMetadataStore = (globalStores[STORE_KEY] ??=
    new FormMetadataStore());

export default formMetadataStore;
