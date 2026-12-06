import { FormsList } from '../features/forms-list/components/FormsList';
import { useFormsList } from '../features/forms-list/hooks/useFormsList';
import { LinkButton } from '../shared/ui/LinkButton';
import { PageLayout } from '../shared/ui/PageLayout';

export function HomePage() {
    const formsList = useFormsList();

    return (
        <PageLayout
            headerAction={
                <LinkButton to="/forms/new">Create New Form</LinkButton>
            }
            title="Your forms"
        >
            <FormsList state={formsList} />
        </PageLayout>
    );
}
