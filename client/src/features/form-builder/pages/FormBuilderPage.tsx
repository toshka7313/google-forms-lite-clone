import { BuilderForm } from '../components/BuilderForm';
import { useFormBuilder } from '../hooks/useFormBuilder';

export function FormBuilderPage() {
    const builder = useFormBuilder();

    return (
        <BuilderForm
            draft={builder.draft}
            errors={builder.errors}
            handlers={builder.handlers}
            isSaving={builder.isSaving}
            onSubmit={() => {
                void builder.submit();
            }}
            submitError={builder.submitError}
        />
    );
}
