import { getContactForms } from '@/lib/admin-data'
import { ContactList } from './ContactList'

export const dynamic = 'force-dynamic'

export default async function AdminContactsPage() {
    const contacts = await getContactForms()

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Contact Submissions</h1>
                <p className="text-muted-foreground">Manage and view all contact form submissions.</p>
            </div>

            <ContactList contacts={contacts} />
        </div>
    )
}
