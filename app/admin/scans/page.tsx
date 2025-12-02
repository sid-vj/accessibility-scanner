import { getScans } from '@/lib/admin-data'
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

export default async function ScansPage({
    searchParams,
}: {
    searchParams: Promise<{ q?: string; status?: string; page?: string }>
}) {
    const params = await searchParams
    const query = params.q || ''
    const status = params.status || 'all'
    const page = Number(params.page) || 1

    const { scans, total, pages } = await getScans(query, status, page)

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Compliance Scans</h1>
                    <p className="text-muted-foreground">
                        View and manage all compliance scans.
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
                            placeholder="Search scans..."
                            className="pl-8"
                            defaultValue={query}
                        />
                    </form>
                </div>
                <div className="flex gap-2">
                    {/* Simple status filter links for now */}
                    <Link href="/admin/scans?status=all">
                        <Button variant={status === 'all' ? 'default' : 'outline'} size="sm">All</Button>
                    </Link>
                    <Link href="/admin/scans?status=completed">
                        <Button variant={status === 'completed' ? 'default' : 'outline'} size="sm">Passed</Button>
                    </Link>
                    <Link href="/admin/scans?status=failed">
                        <Button variant={status === 'failed' ? 'default' : 'outline'} size="sm">Failed</Button>
                    </Link>
                </div>
            </div>

            <div className="rounded-md border glass-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Scan ID</TableHead>
                            <TableHead>User</TableHead>
                            <TableHead>Project</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Violations</TableHead>
                            <TableHead>Tokens</TableHead>
                            <TableHead>Date</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {scans.map((scan) => (
                            <TableRow key={scan.id}>
                                <TableCell className="font-medium">{scan.customId || scan.id.slice(0, 8)}</TableCell>
                                <TableCell>{scan.user.email}</TableCell>
                                <TableCell>{scan.project?.name || '-'}</TableCell>
                                <TableCell>
                                    <Badge
                                        variant={
                                            scan.status.toLowerCase() === 'completed'
                                                ? 'success'
                                                : scan.status.toLowerCase() === 'failed'
                                                    ? 'destructive'
                                                    : 'secondary'
                                        }
                                    >
                                        {scan.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>{scan.failedComponents.length}</TableCell>
                                <TableCell>{scan.tokensUsed}</TableCell>
                                <TableCell>{new Date(scan.createdAt).toLocaleDateString()}</TableCell>
                            </TableRow>
                        ))}
                        {scans.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={7} className="h-24 text-center">
                                    No scans found.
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
                    <Link href={`/admin/scans?page=${page - 1}&q=${query}&status=${status}`}>Previous</Link>
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= pages}
                    asChild
                >
                    <Link href={`/admin/scans?page=${page + 1}&q=${query}&status=${status}`}>Next</Link>
                </Button>
            </div>
        </div>
    )
}
