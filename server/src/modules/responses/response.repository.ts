import type { Response } from '@forms/shared';

export interface ResponseRepository {
    listByFormId(formId: string): Response[];
    save(response: Response): void;
}

export class InMemoryResponseRepository implements ResponseRepository {
    private readonly responses = new Map<string, Response>();

    listByFormId(formId: string): Response[] {
        return Array.from(this.responses.values()).filter(
            (response) => response.formId === formId,
        );
    }

    save(response: Response): void {
        this.responses.set(response.id, response);
    }
}
