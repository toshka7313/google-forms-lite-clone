import { BuilderForm } from '../components/BuilderForm';
import { useFormBuilder } from '../hooks/useFormBuilder';

export function FormBuilderPage() {
    const builder = useFormBuilder();

    return (
        <BuilderForm
            canSubmit={builder.canSubmit}
            draft={builder.draft}
            errorsByPath={builder.errorsByPath}
            handlers={builder.handlers}
            isSaving={builder.isSaving}
            saveHint={builder.saveHint}
            onSubmit={() => {
                void builder.submit();
            }}
            submitError={builder.submitError}
        />
    );
}
