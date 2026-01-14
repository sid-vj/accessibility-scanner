"use client";

import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { ACCESSIBILITY_ISSUE_MAP } from "@/lib/accessibility-data";

export function IssueReferenceGenerator() {
    const handleGeneratePDF = () => {
        const doc = new jsPDF();
        const currentYear = new Date().getFullYear();

        // --- Header ---
        doc.setFontSize(20);
        doc.setTextColor(29, 29, 31); // #1D1D1F
        doc.text("Accessify AI - Issue Reference Guide", 14, 20);

        doc.setFontSize(10);
        doc.setTextColor(100, 116, 139); // Slate-500
        doc.text(`Generated on ${new Date().toLocaleDateString()}`, 14, 28);

        // --- Company Info ---
        doc.setFontSize(10);
        doc.setTextColor(30, 64, 175); // Blue-800
        doc.textWithLink("www.accessify-ai.com", 14, 35, { url: "https://www.accessify-ai.com" });
        doc.textWithLink("support@accessify-ai.com", 14, 40, { url: "mailto:support@accessify-ai.com" });

        // --- Data Preparation ---
        const tableData = Object.entries(ACCESSIBILITY_ISSUE_MAP).map(([ruleId, details]) => {
            return [
                ruleId, // Issue ID
                details.userImpact, // Real World Meaning
                details.affectedDisabilities.join(", ") // Affected Users
            ];
        });

        // --- Table ---
        autoTable(doc, {
            head: [['Issue ID', 'Real World Meaning & Impact', 'Affected Users']],
            body: tableData,
            startY: 45,
            theme: 'grid',
            headStyles: {
                fillColor: [30, 41, 59], // Slate-900
                textColor: [255, 255, 255],
                fontSize: 10,
                fontStyle: 'bold'
            },
            bodyStyles: {
                textColor: [51, 65, 85], // Slate-700
                fontSize: 9,
                cellPadding: 3
            },
            columnStyles: {
                0: { cellWidth: 40, fontStyle: 'bold' }, // Issue ID
                1: { cellWidth: 'auto' }, // Meaning
                2: { cellWidth: 40 }  // Impact
            },
            alternateRowStyles: {
                fillColor: [248, 250, 252] // Slate-50
            },
            margin: { top: 45 }
        });

        // --- Footer ---
        const pageCount = doc.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.setTextColor(150);
            const text = `Page ${i} of ${pageCount} | Accessify AI Reference`;
            const pdfWidth = doc.internal.pageSize.getWidth();
            doc.text(text, pdfWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: "center" });
        }

        // Save
        doc.save(`Accessify-AI-Issue-Reference.pdf`);
    };

    return (
        <Button variant="outline" onClick={handleGeneratePDF}>
            <Download className="mr-2 h-4 w-4" />
            Download Issue Reference
        </Button>
    );
}
