'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
    LayoutDashboard,
    Users,
    ShieldAlert,
    BarChart3,
    Settings,
    LogOut,
    FileText,
    MessageSquare
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SignOutButton } from '@clerk/nextjs'

const sidebarItems = [
    {
        title: 'Overview',
        href: '/admin',
        icon: LayoutDashboard,
    },
    {
        title: 'Scans',
        href: '/admin/scans',
        icon: ShieldAlert,
    },
    {
        title: 'Users',
        href: '/admin/users',
        icon: Users,
    },
    {
        title: 'Analytics',
        href: '/admin/analytics',
        icon: BarChart3,
    },
    {
        title: 'Settings',
        href: '/admin/settings',
        icon: Settings,
    },
    {
        title: 'Waitlist',
        href: '/admin/waitlist',
        icon: Users,
    },
    {
        title: 'Contacts',
        href: '/admin/contacts',
        icon: MessageSquare,
    },
]

export function AdminSidebar() {
    const pathname = usePathname()

    return (
        <div className="flex flex-col h-full border-r glass">
            <div className="p-6 border-b">
                <Link href="/admin" className="flex items-center gap-2 font-bold text-xl">
                    <div className="p-2 bg-blue-600 rounded-lg text-white">
                        <ShieldAlert className="w-5 h-5" />
                    </div>
                    <span>Accessify Admin</span>
                </Link>
            </div>

            <div className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
                {sidebarItems.map((item) => {
                    const isActive = pathname === item.href
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                                isActive
                                    ? "bg-primary/10 text-primary"
                                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            )}
                        >
                            <item.icon className="w-4 h-4" />
                            {item.title}
                        </Link>
                    )
                })}
            </div>

            <div className="p-4 border-t">
                <SignOutButton>
                    <Button variant="ghost" className="w-full justify-start gap-3 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
                        <LogOut className="w-4 h-4" />
                        Sign Out
                    </Button>
                </SignOutButton>
            </div>
        </div>
    )
}
