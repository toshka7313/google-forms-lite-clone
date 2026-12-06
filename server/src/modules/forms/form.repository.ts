import type { Form } from '@forms/shared';

export interface FormRepository {
    findById(id: string): Form | null;
    list(): Form[];
    save(form: Form): void;
}

export class InMemoryFormRepository implements FormRepository {
    private readonly forms = new Map<string, Form>();

    findById(id: string): Form | null {
        return this.forms.get(id) ?? null;
    }

    list(): Form[] {
        return Array.from(this.forms.values());
    }

    save(form: Form): void {
        this.forms.set(form.id, form);
    }
}
