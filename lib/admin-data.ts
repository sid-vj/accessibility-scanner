import { prisma } from '@/lib/prisma'
import { Prisma } from '@prisma/client'

export async function getAdminStats() {
    const [
        totalUsers,
        totalScans,
        totalViolations,
        tokenLogs,
        mostActiveUsers,
        mostTriggeredRules,
        totalRemediated
    ] = await Promise.all([
        prisma.user.count(),
        prisma.scanResult.count(),
        prisma.scanResult.findMany({
            select: { failedComponents: true }
        }).then((scans: { failedComponents: string[] }[]) => scans.reduce((acc, scan) => acc + scan.failedComponents.length, 0)),
        prisma.tokenLog.findMany(),
        prisma.user.findMany({
            take: 5,
            orderBy: {
                scans: {
                    _count: 'desc'
                }
            },
            include: {
                _count: {
                    select: { scans: true }
                }
            }
        }),
        prisma.scanResult.findMany({
            select: { standards: true }
        }),
        prisma.generatedFix.count()
    ])

    // Process Token Logs
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

    const totalTokens = tokenLogs.reduce((acc: number, log: { tokens: number }) => acc + log.tokens, 0)
    const tokensToday = tokenLogs
        .filter((log: { createdAt: Date }) => log.createdAt >= today)
        .reduce((acc: number, log: { tokens: number }) => acc + log.tokens, 0)
    const tokensThisWeek = tokenLogs
        .filter((log: { createdAt: Date }) => log.createdAt >= oneWeekAgo)
        .reduce((acc: number, log: { tokens: number }) => acc + log.tokens, 0)

    const totalCost = tokenLogs.reduce((acc: number, log: { cost: number }) => acc + log.cost, 0)

    // Process Most Triggered Rules (Standards)
    const ruleCounts: Record<string, number> = {}
    mostTriggeredRules.forEach((scan: { standards: string[] }) => {
        scan.standards.forEach((std: string) => {
            ruleCounts[std] = (ruleCounts[std] || 0) + 1
        })
    })
    const sortedRules = Object.entries(ruleCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([name, count]) => ({ name, count }))

    return {
        totalUsers,
        totalScans,
        totalViolations,
        totalRemediated,
        tokens: {
            total: totalTokens,
            today: tokensToday,
            week: tokensThisWeek
        },
        totalCost,
        mostActiveUsers: mostActiveUsers.map((u: any) => ({
            id: u.id,
            email: u.email,
            name: u.name,
            scanCount: u._count.scans
        })),
        mostTriggeredRules: sortedRules
    }
}

export async function getScans(
    query: string = '',
    status: string = 'all',
    page: number = 1,
    limit: number = 20
) {
    const where: Prisma.ScanResultWhereInput = {}

    if (query) {
        where.OR = [
            { customId: { contains: query, mode: 'insensitive' } },
            { user: { email: { contains: query, mode: 'insensitive' } } },
            { project: { name: { contains: query, mode: 'insensitive' } } }
        ]
    }

    if (status !== 'all') {
        where.status = { equals: status, mode: 'insensitive' }
    }

    const [scans, total] = await Promise.all([
        prisma.scanResult.findMany({
            where,
            include: {
                user: { select: { email: true } },
                project: { select: { name: true } },
                tokenLogs: { select: { tokens: true } }
            },
            orderBy: { createdAt: 'desc' },
            skip: (page - 1) * limit,
            take: limit
        }),
        prisma.scanResult.count({ where })
    ])

    return {
        scans: scans.map((scan: any) => ({
            ...scan,
            tokensUsed: scan.tokenLogs.reduce((acc: number, log: { tokens: number }) => acc + log.tokens, 0)
        })),
        total,
        pages: Math.ceil(total / limit)
    }
}

export async function getUsers(
    query: string = '',
    page: number = 1,
    limit: number = 20
) {
    const where: Prisma.UserWhereInput = {}

    if (query) {
        where.OR = [
            { email: { contains: query, mode: 'insensitive' } },
            { name: { contains: query, mode: 'insensitive' } }
        ]
    }

    const [users, total] = await Promise.all([
        prisma.user.findMany({
            where,
            include: {
                _count: {
                    select: { scans: true }
                },
                tokenLogs: {
                    select: { tokens: true, cost: true }
                }
            },
            orderBy: { createdAt: 'desc' },
            skip: (page - 1) * limit,
            take: limit
        }),
        prisma.user.count({ where })
    ])

    return {
        users: users.map((user: any) => ({
            ...user,
            totalScans: user._count.scans,
            totalTokens: user.tokenLogs.reduce((acc: number, log: { tokens: number }) => acc + log.tokens, 0),
            totalCost: user.tokenLogs.reduce((acc: number, log: { cost: number }) => acc + log.cost, 0)
        })),
        total,
        pages: Math.ceil(total / limit)
    }
}

export async function getAnalytics() {
    const tokenLogs = await prisma.tokenLog.findMany({
        orderBy: { createdAt: 'asc' }
    })

    // Group by day for timeline
    const timelineMap = new Map<string, { date: string; tokens: number; cost: number }>()

    tokenLogs.forEach((log: { createdAt: Date; tokens: number; cost: number }) => {
        const date = log.createdAt.toISOString().split('T')[0]
        const existing = timelineMap.get(date) || { date, tokens: 0, cost: 0 }
        existing.tokens += log.tokens
        existing.cost += log.cost
        timelineMap.set(date, existing)
    })

    const timeline = Array.from(timelineMap.values())

    // Top expensive scans
    const expensiveScans = await prisma.tokenLog.findMany({
        take: 5,
        orderBy: { cost: 'desc' },
        include: {
            scan: {
                select: {
                    id: true,
                    customId: true,
                    project: { select: { name: true } }
                }
            },
            user: { select: { email: true } }
        }
    })

    // Avg tokens per scan
    const totalTokens = tokenLogs.reduce((acc: number, log: { tokens: number }) => acc + log.tokens, 0)
    const avgTokens = tokenLogs.length > 0 ? Math.round(totalTokens / tokenLogs.length) : 0

    return {
        timeline,
        expensiveScans: expensiveScans.map((log: any) => ({
            id: log.scan?.id,
            customId: log.scan?.customId,
            projectName: log.scan?.project?.name,
            userEmail: log.user.email,
            tokens: log.tokens,
            cost: log.cost,
            date: log.createdAt
        })),
        avgTokens
    }
}

export async function getContactForms() {
    return prisma.contactForm.findMany({
        orderBy: { createdAt: 'desc' }
    })
}
