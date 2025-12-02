import { getAnalytics } from '@/lib/admin-data'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AnalyticsCharts } from '@/components/analytics-charts'
import { Coins, DollarSign, Zap } from 'lucide-react'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'

export const dynamic = 'force-dynamic'

export default async function AnalyticsPage() {
    const { timeline, expensiveScans, avgTokens } = await getAnalytics()

    // Calculate totals from timeline for display
    const totalTokens = timeline.reduce((acc, item) => acc + item.tokens, 0)
    const totalCost = timeline.reduce((acc, item) => acc + item.cost, 0)

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Token & Cost Analytics</h1>
                <p className="text-muted-foreground">
                    Monitor token consumption and operational costs.
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Tokens Used</CardTitle>
                        <Coins className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalTokens.toLocaleString()}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Cost</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">${totalCost.toFixed(4)}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg Tokens / Scan</CardTitle>
                        <Zap className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{avgTokens.toLocaleString()}</div>
                    </CardContent>
                </Card>
            </div>

            <AnalyticsCharts timeline={timeline} />

            <Card>
                <CardHeader>
                    <CardTitle>Top 5 Most Expensive Scans</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Scan ID</TableHead>
                                <TableHead>Project</TableHead>
                                <TableHead>User</TableHead>
                                <TableHead>Tokens</TableHead>
                                <TableHead>Cost</TableHead>
                                <TableHead>Date</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {expensiveScans.map((scan) => (
                                <TableRow key={scan.id || Math.random()}>
                                    <TableCell className="font-medium">{scan.customId || scan.id?.slice(0, 8) || '-'}</TableCell>
                                    <TableCell>{scan.projectName || '-'}</TableCell>
                                    <TableCell>{scan.userEmail}</TableCell>
                                    <TableCell>{scan.tokens.toLocaleString()}</TableCell>
                                    <TableCell>${scan.cost.toFixed(4)}</TableCell>
                                    <TableCell>{new Date(scan.date).toLocaleDateString()}</TableCell>
                                </TableRow>
                            ))}
                            {expensiveScans.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center">
                                        No data available.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
