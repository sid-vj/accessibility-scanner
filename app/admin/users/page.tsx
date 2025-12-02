import { getUsers } from '@/lib/admin-data'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Download, Search } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function UsersPage({
    searchParams,
}: {
    searchParams: Promise<{ q?: string; page?: string }>
}) {
    const params = await searchParams
    const query = params.q || ''
    const page = Number(params.page) || 1

    const { users, total, pages } = await getUsers(query, page)

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">User Metrics</h1>
                    <p className="text-muted-foreground">
                        View active users and their usage insights.
                    </p>
                </div>
                <Button variant="outline">
                    <Download className="mr-2 h-4 w-4" />
                    Export CSV
                </Button>
            </div>

            <div className="flex items-center gap-4">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <form>
                        <Input
                            name="q"
                            placeholder="Search users..."
                            className="pl-8"
                            defaultValue={query}
                        />
                    </form>
                </div>
            </div>

            <div className="rounded-md border glass-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>User ID</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Plan</TableHead>
                            <TableHead>Total Scans</TableHead>
                            <TableHead>Tokens Used</TableHead>
                            <TableHead>Total Cost</TableHead>
                            <TableHead>Joined</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users.map((user) => (
                            <TableRow key={user.id}>
                                <TableCell className="font-medium">{user.id.slice(0, 8)}...</TableCell>
                                <TableCell>{user.email}</TableCell>
                                <TableCell>
                                    <Badge variant={user.plan === 'Free' ? 'secondary' : 'default'}>
                                        {user.plan}
                                    </Badge>
                                </TableCell>
                                <TableCell>{user.totalScans}</TableCell>
                                <TableCell>{user.totalTokens.toLocaleString()}</TableCell>
                                <TableCell>${user.totalCost.toFixed(4)}</TableCell>
                                <TableCell>{new Date(user.createdAt).toLocaleDateString()}</TableCell>
                            </TableRow>
                        ))}
                        {users.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={7} className="h-24 text-center">
                                    No users found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Simple Pagination */}
            <div className="flex items-center justify-end space-x-2">
                <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    asChild
                >
                    <Link href={`/admin/users?page=${page - 1}&q=${query}`}>Previous</Link>
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= pages}
                    asChild
                >
                    <Link href={`/admin/users?page=${page + 1}&q=${query}`}>Next</Link>
                </Button>
            </div>
        </div>
    )
}
