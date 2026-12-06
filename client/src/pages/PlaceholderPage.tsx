import { LinkButton } from '../shared/ui/LinkButton';
import { PageLayout } from '../shared/ui/PageLayout';

interface PlaceholderPageProps {
    title: string;
}

export function PlaceholderPage({ title }: PlaceholderPageProps) {
    return (
        <PageLayout title={title}>
            <LinkButton to="/" variant="secondary">
                Back to forms
            </LinkButton>
        </PageLayout>
    );
}
