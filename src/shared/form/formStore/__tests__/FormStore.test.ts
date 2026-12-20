import { autorun } from "mobx";
import { FormStore } from "../FormStore";

type Values = {
    name?: string;
    age?: number;
    comment?: string;
};

/** Minimal concrete form: name is required, age must be positive, comment has no validator */
class TestForm extends FormStore<Values> {
    submit = jest.fn(async () => { });

    constructor() {
        super();
        this.initValidation({
            name: (v) => (v ? undefined : "required"),
            age: (v) => (v === undefined || v > 0 ? undefined : "positive"),
        });
    }
}

const fillValid = (form: TestForm) => {
    form.setValue("name", "Ann");
    form.setValue("age", 30);
};

describe("FormStore", () => {
    describe("setValue", () => {
        it("stores the value and marks the field as touched", () => {
            const form = new TestForm();

            form.setValue("name", "Ann");

            expect(form.getValue("name")).toBe("Ann");
            expect(form.touched.name).toBe(true);
            expect(form.touched.age).toBeUndefined();
        });

        it("validates the field right away", () => {
            const form = new TestForm();

            form.setValue("name", "");

            expect(form.errors.name).toBe("required");
            expect(form.hasError).toBe(true);
        });

        it("clears the error once the value becomes valid", () => {
            const form = new TestForm();
            form.setValue("name", "");

            form.setValue("name", "Ann");

            expect(form.errors).not.toHaveProperty("name");
            expect(form.hasError).toBe(false);
        });

        it("never reports an error for a field without a validator", () => {
            const form = new TestForm();

            form.setValue("comment", "");

            expect(form.errors).not.toHaveProperty("comment");
        });
    });

    it("toggles a field's disabled flag", () => {
        const form = new TestForm();

        form.toggleFieldDisabled("comment", true);
        expect(form.disabled.comment).toBe(true);

        form.toggleFieldDisabled("comment", false);
        expect(form.disabled.comment).toBe(false);
    });

    describe("validateAll", () => {
        it("checks every validated field, touched or not", () => {
            const form = new TestForm();
            form.setValue("age", -1);

            const valid = form.validateAll();

            expect(valid).toBe(false);
            expect(form.errors).toEqual({ name: "required", age: "positive" });
        });

        it("returns true when every field is valid", () => {
            const form = new TestForm();
            fillValid(form);

            expect(form.validateAll()).toBe(true);
            expect(form.errors).toEqual({});
        });
    });

    it("markAllTouched marks only the validated fields", () => {
        const form = new TestForm();

        form.markAllTouched();

        expect(form.touched).toEqual({ name: true, age: true });
    });

    describe("handleSubmit", () => {
        it("does not submit an invalid form and shows every error", async () => {
            const form = new TestForm();

            await form.handleSubmit();

            expect(form.submit).not.toHaveBeenCalled();
            expect(form.touched).toEqual({ name: true, age: true });
            expect(form.errors.name).toBe("required");
            expect(form.isSubmitting).toBe(false);
            expect(form.isSubmitted).toBe(false);
        });

        it("submits a valid form and is busy while the submit runs", async () => {
            const form = new TestForm();
            fillValid(form);
            let finish!: () => void;
            form.submit.mockImplementation(() => new Promise<void>((resolve) => { finish = resolve; }));

            const pending = form.handleSubmit();
            expect(form.submit).toHaveBeenCalledTimes(1);
            expect(form.isSubmitting).toBe(true);
            expect(form.isSubmitted).toBe(false);

            finish();
            await pending;

            expect(form.isSubmitting).toBe(false);
            expect(form.isSubmitted).toBe(true);
        });

        describe("when the submit fails", () => {
            const error = new Error("db down");

            beforeEach(() => {
                jest.spyOn(console, "warn").mockImplementation(() => { });
            });

            afterEach(() => {
                jest.restoreAllMocks();
            });

            const failSubmit = async () => {
                const form = new TestForm();
                fillValid(form);
                form.submit.mockRejectedValueOnce(error);
                await form.handleSubmit();
                return form;
            };

            it("stops being busy and keeps the error and the values", async () => {
                const form = await failSubmit();

                expect(form.submitError).toBe(error);
                expect(form.isSubmitting).toBe(false);
                expect(form.isSubmitted).toBe(false);
                expect(form.values).toEqual({ name: "Ann", age: 30 });
            });

            it("clears the error when the next submit succeeds", async () => {
                const form = await failSubmit();

                await form.handleSubmit();

                expect(form.submitError).toBeNull();
                expect(form.isSubmitted).toBe(true);
            });

            it("clears the error on reset", async () => {
                const form = await failSubmit();

                form.reset();

                expect(form.submitError).toBeNull();
            });

            it("notifies observers", async () => {
                const form = new TestForm();
                fillValid(form);
                form.submit.mockRejectedValueOnce(error);
                const seen: unknown[] = [];
                const dispose = autorun(() => { seen.push(form.submitError); });

                await form.handleSubmit();
                dispose();

                expect(seen).toEqual([null, error]);
            });
        });
    });

    it("reset clears values, errors, touched, disabled and submit flags", async () => {
        const form = new TestForm();
        fillValid(form);
        form.toggleFieldDisabled("comment", true);
        await form.handleSubmit();
        form.setValue("name", "");

        form.reset();

        expect(form.values).toEqual({});
        expect(form.errors).toEqual({});
        expect(form.touched).toEqual({});
        expect(form.disabled).toEqual({});
        expect(form.isSubmitting).toBe(false);
        expect(form.isSubmitted).toBe(false);
    });

    it("keeps the validators after a reset", () => {
        const form = new TestForm();
        form.reset();

        expect(form.validateAll()).toBe(false);
        expect(form.errors.name).toBe("required");
    });

    describe("reactivity", () => {
        it("notifies observers when hasError changes", () => {
            const form = new TestForm();
            const seen: boolean[] = [];
            const dispose = autorun(() => { seen.push(form.hasError); });

            form.setValue("name", "");
            form.setValue("name", "Ann");
            dispose();

            expect(seen).toEqual([false, true, false]);
        });

        it("notifies observers when a field value changes", () => {
            const form = new TestForm();
            const seen: (string | undefined)[] = [];
            const dispose = autorun(() => { seen.push(form.values.name); });

            form.setValue("name", "Ann");
            form.reset();
            dispose();

            expect(seen).toEqual([undefined, "Ann", undefined]);
        });
    });
});
