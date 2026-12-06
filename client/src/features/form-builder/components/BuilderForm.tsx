import {
    MAX_DESCRIPTION_LENGTH,
    MAX_FORM_TITLE_LENGTH,
    MAX_QUESTIONS,
} from '@forms/shared';
import type { ValidationIssue } from '@forms/shared';
import { Button } from '../../../shared/ui/Button';
import { PageLayout } from '../../../shared/ui/PageLayout';
import { TextArea } from '../../../shared/ui/TextArea';
import { TextField } from '../../../shared/ui/TextField';
import type { FormDraft, QuestionDraft } from '../slice/formBuilderSlice';
import { AddQuestionBar } from './AddQuestionBar';
import { QuestionCard } from './QuestionCard';
import styles from './BuilderForm.module.css';

export interface FormBuilderHandlers {
    setTitle: (value: string) => void;
    setDescription: (value: string) => void;
    addQuestion: (type: QuestionDraft['type']) => void;
    removeQuestion: (clientId: string) => void;
    moveQuestion: (clientId: string, direction: 'up' | 'down') => void;
    updateQuestion: (
        clientId: string,
        changes: Partial<Pick<QuestionDraft, 'title' | 'type'>>,
    ) => void;
    toggleRequired: (clientId: string) => void;
    addOption: (clientId: string) => void;
    updateOption: (
        clientId: string,
        optionIndex: number,
        value: string,
    ) => void;
    removeOption: (clientId: string, optionIndex: number) => void;
}

interface BuilderFormProps {
    draft: FormDraft;
    errors: ValidationIssue[];
    handlers: FormBuilderHandlers;
    isSaving: boolean;
    canSubmit: boolean;
    saveHint: string | null;
    onSubmit: () => void;
    submitError: string | null;
}

export function BuilderForm({
    draft,
    errors,
    handlers,
    isSaving,
    canSubmit,
    saveHint,
    onSubmit,
    submitError,
}: BuilderFormProps) {
    const titleError = errors.find((issue) => issue.path === 'title')?.message;
    const descriptionError = errors.find(
        (issue) => issue.path === 'description',
    )?.message;
    const questionCountError = errors.find(
        (issue) => issue.path === 'questions',
    )?.message;

    return (
        <PageLayout title="Create a form">
            <form
                className={styles.form}
                noValidate
                onSubmit={(event) => {
                    event.preventDefault();
                    onSubmit();
                }}
            >
                <section className={styles.details} aria-label="Form details">
                    <TextField
                        autoComplete="off"
                        error={titleError}
                        id="form-title"
                        label="Form title"
                        maxLength={MAX_FORM_TITLE_LENGTH}
                        onChange={handlers.setTitle}
                        required
                        value={draft.title}
                    />
                    <TextArea
                        error={descriptionError}
                        id="form-description"
                        label="Description"
                        maxLength={MAX_DESCRIPTION_LENGTH}
                        onChange={handlers.setDescription}
                        value={draft.description}
                    />
                </section>

                <section className={styles.questions} aria-label="Questions">
                    <div className={styles.questionsHeader}>
                        <div>
                            <h2>Questions</h2>
                            <p>Add and arrange the questions in your form.</p>
                        </div>
                        <span>
                            {draft.questions.length}/{MAX_QUESTIONS}
                        </span>
                    </div>
                    {questionCountError && (
                        <p className={styles.error} role="alert">
                            {questionCountError}
                        </p>
                    )}
                    {draft.questions.map((question, index) => (
                        <QuestionCard
                            errors={errors}
                            index={index}
                            key={question.clientId}
                            onMove={(direction) =>
                                handlers.moveQuestion(
                                    question.clientId,
                                    direction,
                                )
                            }
                            onRemove={() =>
                                handlers.removeQuestion(question.clientId)
                            }
                            onRequiredChange={() =>
                                handlers.toggleRequired(question.clientId)
                            }
                            onTitleChange={(title) =>
                                handlers.updateQuestion(question.clientId, {
                                    title,
                                })
                            }
                            onTypeChange={(type) =>
                                handlers.updateQuestion(question.clientId, {
                                    type,
                                })
                            }
                            onOptionAdd={() =>
                                handlers.addOption(question.clientId)
                            }
                            onOptionChange={(optionIndex, value) =>
                                handlers.updateOption(
                                    question.clientId,
                                    optionIndex,
                                    value,
                                )
                            }
                            onOptionRemove={(optionIndex) =>
                                handlers.removeOption(
                                    question.clientId,
                                    optionIndex,
                                )
                            }
                            question={question}
                            questionCount={draft.questions.length}
                        />
                    ))}
                    <AddQuestionBar
                        disabled={draft.questions.length >= MAX_QUESTIONS}
                        onAddQuestion={handlers.addQuestion}
                    />
                </section>

                {submitError && (
                    <p className={styles.submitError} role="alert">
                        {submitError}
                    </p>
                )}
                <div className={styles.footer}>
                    {saveHint && (
                        <p id="save-form-hint" className={styles.submitError}>
                            {saveHint}
                        </p>
                    )}
                    <Button
                        aria-describedby={saveHint ? 'save-form-hint' : undefined}
                        disabled={!canSubmit || isSaving}
                        type="submit"
                    >
                        {isSaving ? 'Saving…' : 'Save form'}
                    </Button>
                </div>
            </form>
        </PageLayout>
    );
}
