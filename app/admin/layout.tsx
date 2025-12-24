import { AdminSidebar } from '@/components/admin-sidebar'
import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { isAdminEmail } from '@/lib/plans'

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const user = await currentUser()
    const email = user?.emailAddresses[0]?.emailAddress

    if (!isAdminEmail(email)) {
        redirect('/dashboard')
    }

    return (
        <div className="flex h-screen">
            <aside className="w-64 hidden md:block h-full fixed left-0 top-0 z-30">
                <AdminSidebar />
            </aside>
            <main className="flex-1 md:ml-64 h-full overflow-y-auto p-8">
                <div className="max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    )
}
