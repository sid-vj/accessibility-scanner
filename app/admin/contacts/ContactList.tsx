"use client"

import { useState } from "react"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ContactForm } from "@prisma/client"

interface ContactListProps {
    contacts: ContactForm[]
}

export function ContactList({ contacts }: ContactListProps) {
    const [selectedContact, setSelectedContact] = useState<ContactForm | null>(null)

    return (
        <Card>
            <CardHeader>
                <CardTitle>Recent Messages</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Company</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Message</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {contacts.map((contact) => (
                            <TableRow
                                key={contact.id}
                                className="cursor-pointer hover:bg-slate-50 transition-colors"
                                onClick={() => setSelectedContact(contact)}
                            >
                                <TableCell className="whitespace-nowrap">
                                    {new Date(contact.createdAt).toLocaleDateString('en-US', {
                                        year: 'numeric',
                                        month: 'short',
                                        day: 'numeric'
                                    })}
                                </TableCell>
                                <TableCell className="font-medium">{contact.name}</TableCell>
                                <TableCell>{contact.email}</TableCell>
                                <TableCell>{contact.company || "-"}</TableCell>
                                <TableCell>
                                    <Badge variant="outline">{contact.inquiryType || "General"}</Badge>
                                </TableCell>
                                <TableCell className="max-w-md truncate">
                                    {contact.message}
                                </TableCell>
                                <TableCell>
                                    <Badge variant={contact.status === 'New' ? 'default' : 'secondary'}>
                                        {contact.status}
                                    </Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                        {contacts.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                    No messages found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>

                <Dialog open={!!selectedContact} onOpenChange={(open) => !open && setSelectedContact(null)}>
                    <DialogContent className="sm:max-w-[600px]">
                        <DialogHeader>
                            <DialogTitle>Message Details</DialogTitle>
                            <DialogDescription>
                                Received on {selectedContact && new Date(selectedContact.createdAt).toLocaleDateString('en-US', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </DialogDescription>
                        </DialogHeader>

                        {selectedContact && (
                            <div className="grid gap-6 py-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <h4 className="text-sm font-medium text-slate-500">Sender</h4>
                                        <p className="text-sm font-semibold">{selectedContact.name}</p>
                                        <p className="text-sm text-slate-600">{selectedContact.email}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="text-sm font-medium text-slate-500">Company</h4>
                                        <p className="text-sm font-semibold">{selectedContact.company || "N/A"}</p>
                                        <p className="text-sm text-slate-600">{selectedContact.jobTitle || "N/A"}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <h4 className="text-sm font-medium text-slate-500">Inquiry Type</h4>
                                        <Badge variant="outline">{selectedContact.inquiryType || "General"}</Badge>
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="text-sm font-medium text-slate-500">Phone</h4>
                                        <p className="text-sm">{selectedContact.phone || "N/A"}</p>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <h4 className="text-sm font-medium text-slate-500">Message</h4>
                                    <div className="bg-slate-50 p-4 rounded-lg border text-sm whitespace-pre-wrap">
                                        {selectedContact.message}
                                    </div>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </CardContent>
        </Card>
    )
}
