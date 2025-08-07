




import { CVData, EducationEntry, WorkExperienceEntry } from '../types';
import { 
    Packer, 
    Document, 
    Paragraph, 
    TextRun, 
    AlignmentType, 
    Table,
    TableRow,
    TableCell,
    WidthType,
    BorderStyle,
    VerticalAlign,
    TabStopPosition,
    ShadingType,
    convertInchesToTwip,
    HeightRule,
} from 'docx';
import saveAs from 'file-saver';
import { TemplateId } from '../types';

const FONT_FAMILY_PRIMARY = "Calibri";
const TEXT_COLOR_HEADING = "333333";
const TEXT_COLOR_BODY = "555555";

const formatDocxDate = (dateString: string): string => {
  if (!dateString) return '';
  if (typeof dateString === 'string' && (dateString.toLowerCase().includes('present') || dateString.toLowerCase().includes('saat ini'))) {
    return "Saat Ini";
  }

  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    return dateString;
  }
  
  // Check if it's a month input (YYYY-MM)
  if (/^\d{4}-\d{2}$/.test(dateString)) {
     const [year, month] = dateString.split('-');
     return new Date(parseInt(year), parseInt(month) - 1, 15).toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
    });
  }

  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
};

// --- Template: PREMA (Formal Corporate Blue) ---
const generatePremaDOCX = (cvData: CVData): Promise<Blob> => {
    const { personalData, education, workExperience, languageProficiency, integrityStatement, penaltyStatement, closingSignature, approverSignature } = cvData;
    
    const ACCENT_COLOR = "0D47A1"; // Darker, more corporate blue

    const createSectionTitle = (title: string, number: number): Paragraph => {
        return new Paragraph({
            children: [
                new TextRun({ text: `${number}.`, font: FONT_FAMILY_PRIMARY, size: 24, bold: true, color: TEXT_COLOR_HEADING }),
                new TextRun({ text: `\t${title}`, font: FONT_FAMILY_PRIMARY, size: 24, bold: true, color: TEXT_COLOR_HEADING }),
            ],
            spacing: { after: 200, before: 300 },
        });
    };
    
    const createKeyValueRow = (label: string, value?: string, isBold?: boolean): TableRow => {
        return new TableRow({
            children: [
                new TableCell({ 
                    children: [new Paragraph({ children: [new TextRun({ text: label, font: FONT_FAMILY_PRIMARY, size: 22 })] })],
                    borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
                    verticalAlign: VerticalAlign.TOP,
                }),
                new TableCell({ 
                    children: [new Paragraph({ children: [new TextRun({ text: ':', font: FONT_FAMILY_PRIMARY, size: 22 })] })],
                    borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
                    width: { size: 5, type: WidthType.PERCENTAGE }
                }),
                new TableCell({ 
                    children: [new Paragraph({ children: [new TextRun({ text: value || '-', font: FONT_FAMILY_PRIMARY, size: 22, bold: isBold })] })],
                    borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
                }),
            ],
        });
    };

    const createNestedList = (title: string, items: string[]): TableRow => {
         return new TableRow({
            children: [
                 new TableCell({
                    children: [new Paragraph(title)],
                    borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
                    verticalAlign: VerticalAlign.TOP,
                }),
                new TableCell({
                    children: [new Paragraph(":")],
                    borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
                }),
                new TableCell({
                    children: items.map(item => new Paragraph({ text: item, bullet: { level: 0 }})),
                    borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
                }),
            ]
        });
    };
    
    const formalEducation = (education ?? []).filter(e => e.isFormal);
    const nonFormalEducation = (education ?? []).filter(e => !e.isFormal);

    const docChildren = [
        new Paragraph({
            text: "DAFTAR RIWAYAT HIDUP",
            alignment: AlignmentType.CENTER,
            style: "docTitle"
        }),
        new Paragraph({ text: "", spacing: { after: 400 } }),
        
        // --- SECTIONS in a table for alignment ---
        new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            columnWidths: [5, 30, 65],
            borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }, insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } },
            rows: [
                new TableRow({ children: [new TableCell({ children: [createSectionTitle("Informasi Umum", 1)], columnSpan: 3 })] }),
                createKeyValueRow("Posisi yang Diusulkan", personalData.proposedPosition),
                createKeyValueRow("Nama Perusahaan", personalData.lastCompany),
                createKeyValueRow("Nama Personil", personalData.fullName, true),
                createKeyValueRow("Tempat/Tanggal Lahir", `${personalData.placeOfBirth}, ${formatDocxDate(personalData.dateOfBirth)}`),
                
                new TableRow({ children: [new TableCell({ children: [createSectionTitle("Pendidikan", 2)], columnSpan: 3 })] }),
                ...formalEducation.map(edu => createKeyValueRow(`  - ${edu.degree}`, `${edu.institutionName}, Lulus ${edu.graduationYear}`)),
                
                new TableRow({ children: [new TableCell({ children: [createSectionTitle("Pendidikan Non-Formal", 3)], columnSpan: 3 })] }),
                ...(nonFormalEducation.length > 0
                    ? nonFormalEducation.map(edu => createKeyValueRow(`  - ${edu.degree}`, `${edu.institutionName}, Selesai ${edu.graduationYear}`))
                    : [createKeyValueRow('', '-')]),
                
                new TableRow({ children: [new TableCell({ children: [createSectionTitle("Penguasaan Bahasa", 4)], columnSpan: 3 })] }),
                createKeyValueRow("a. Bahasa Indonesia", languageProficiency.indonesia),
                createKeyValueRow("b. Bahasa Inggris", languageProficiency.inggris),
                createKeyValueRow("c. Bahasa Setempat", languageProficiency.setempat),
            ],
        }),

        createSectionTitle("Pengalaman Kerja", 5),
        ...(workExperience ?? []).flatMap((exp, index) => [
            new Paragraph({
                children: [new TextRun({ text: `Pengalaman Kerja #${index + 1}`, font: FONT_FAMILY_PRIMARY, size: 22, bold: true, italics: true, color: TEXT_COLOR_BODY })],
                spacing: { before: 200, after: 100 },
            }),
             new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                columnWidths: [35, 5, 60],
                borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }, insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } },
                rows: [
                    createKeyValueRow("Nama Kegiatan", exp.activityName),
                    createKeyValueRow("Lokasi Kegiatan", exp.location),
                    createKeyValueRow("Pengguna Jasa", exp.clientName),
                    createKeyValueRow("Nama Perusahaan", exp.companyName),
                    createNestedList("Uraian Tugas", exp.responsibilities),
                    createKeyValueRow("Waktu Pelaksanaan", `${formatDocxDate(exp.startDate)} - ${formatDocxDate(exp.endDate)}`),
                    createKeyValueRow("Posisi Penugasan", exp.jobTitle, true),
                    createKeyValueRow("Status Kepegawaian", exp.employmentStatus),
                    createKeyValueRow("Surat Referensi", exp.referenceInfo),
                ]
            })
        ]),

        // --- DECLARATION SECTION ---
        new Paragraph({ text: "", spacing: { after: 400 } }),
        new Paragraph({
            text: penaltyStatement,
            style: "body",
            alignment: AlignmentType.JUSTIFIED,
            indent: { firstLine: 720 }
        }),
        new Paragraph({ text: "", spacing: { after: 200 } }),
        new Paragraph({
            text: "Demikian daftar riwayat hidup ini saya buat dengan sesungguhnya dan penuh rasa tanggung jawab.",
            style: "body",
            alignment: AlignmentType.JUSTIFIED,
            indent: { firstLine: 720 }
        }),
        new Paragraph({ text: "", spacing: { after: 400 } }),

        // --- SIGNATURES ---
        new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            columnWidths: [50, 50],
            borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }, insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } },
            rows: [
                new TableRow({
                    children: [
                        new TableCell({
                            children: [
                                new Paragraph({ text: closingSignature.date || 'Bogor, ...', alignment: AlignmentType.CENTER }),
                                new Paragraph({ text: `Yang membuat pernyataan,`, alignment: AlignmentType.CENTER }),
                                new Paragraph({ text: "", spacing: { after: 1200 } }),
                                new Paragraph({ text: `( ${closingSignature.name || personalData.fullName} )`, alignment: AlignmentType.CENTER, style: "signatureName" }),
                                new Paragraph({ text: closingSignature.position || personalData.proposedPosition, alignment: AlignmentType.CENTER, style: "signaturePosition" }),
                            ],
                            borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } }
                        }),
                        new TableCell({
                            children: [
                                new Paragraph({ text: "Mengetahui,", alignment: AlignmentType.CENTER }),
                                new Paragraph({ text: approverSignature.company || personalData.lastCompany, alignment: AlignmentType.CENTER }),
                                new Paragraph({ text: "", spacing: { after: 1200 } }),
                                new Paragraph({ text: `( ${approverSignature.name || 'Nama Penanggung Jawab'} )`, alignment: AlignmentType.CENTER, style: "signatureName" }),
                                new Paragraph({ text: approverSignature.position || 'Jabatan', alignment: AlignmentType.CENTER, style: "signaturePosition" }),
                            ],
                            borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } }
                        }),
                    ]
                })
            ]
        })
    ];

    const doc = new Document({
        creator: "CVista Smart CV Generator",
        title: `CV - ${personalData.fullName || 'Personil'}`,
        styles: {
            paragraphStyles: [
                { id: "docTitle", name: "Doc Title", run: { font: FONT_FAMILY_PRIMARY, size: 28, bold: true, underline: { type: "single" } }, paragraph: { spacing: { after: 100 } } },
                { id: "body", name: "Body", run: { font: FONT_FAMILY_PRIMARY, size: 22 }, paragraph: { spacing: { line: 360 } } }, // 1.5 line spacing
                { id: "signatureName", name: "Signature Name", run: { font: FONT_FAMILY_PRIMARY, size: 22, bold: true }, paragraph: { spacing: { after: 20 } } },
                { id: "signaturePosition", name: "Signature Position", run: { font: FONT_FAMILY_PRIMARY, size: 22, italics: true } },
            ],
        },
        sections: [{
            properties: { page: { margin: { top: 1440, right: 1000, bottom: 1000, left: 1440 } } },
            children: docChildren,
        }],
    });
    return Packer.toBlob(doc);
};

// --- Template: SHAWN (Modern Two-Column Dark Blue) ---
const generateShawnDOCX = (cvData: CVData): Promise<Blob> => {
    const { personalData, education, workExperience, languageProficiency, skills } = cvData;
    
    const ACCENT_COLOR_FILL = "2E3A4D";
    const ACCENT_COLOR_TEXT = "4A5C7A";
    const TEXT_COLOR_SIDEBAR = "FFFFFF";

    const createLeftSectionTitle = (title: string) => new Paragraph({
        children: [new TextRun({ text: title.toUpperCase(), font: FONT_FAMILY_PRIMARY, size: 22, bold: true, color: TEXT_COLOR_SIDEBAR, allCaps: true })],
        spacing: { after: 150, before: 300 },
        border: { bottom: { color: "FFFFFF", space: 1, style: BorderStyle.SINGLE, size: 2 } },
    });
    
    const createRightSectionTitle = (title: string) => new Paragraph({
        children: [new TextRun({ text: title.toUpperCase(), font: FONT_FAMILY_PRIMARY, size: 24, bold: true, color: ACCENT_COLOR_TEXT })],
        spacing: { after: 200, before: 400 },
        border: { bottom: { color: "E0E0E0", space: 1, style: BorderStyle.SINGLE, size: 4 } },
    });

    const formalEducation = (education ?? []).filter(e => e.isFormal);
    const nonFormalEducation = (education ?? []).filter(e => !e.isFormal);

    const leftColumnChildren = [
        new Paragraph({ text: "", spacing: { after: 400 } }), // Spacer for "photo"
        new Paragraph({
            children: [new TextRun({ text: (personalData.fullName ?? '').toUpperCase(), font: FONT_FAMILY_PRIMARY, size: 36, bold: true, color: TEXT_COLOR_SIDEBAR })],
            spacing: { after: 300 },
        }),
        createLeftSectionTitle("Kontak"),
        new Paragraph({ children: [new TextRun({ text: personalData.phone || '', style: "contact" })] }),
        new Paragraph({ children: [new TextRun({ text: personalData.email || '', style: "contact" })] }),
        new Paragraph({ children: [new TextRun({ text: personalData.address || '', style: "contact" })] }),

        createLeftSectionTitle("Pendidikan"),
        ...formalEducation.flatMap(edu => [
            new Paragraph({ children: [new TextRun({ text: edu.degree ?? '', style: "sidebarBold" })] }),
            new Paragraph({ children: [new TextRun({ text: `${edu.institutionName ?? ''}, ${edu.graduationYear ?? ''}`, style: "sidebar" })], spacing: { after: 150 } }),
        ]),
        
        createLeftSectionTitle("Keahlian"),
        ...(skills ?? []).filter(s => s.trim()).map(skill => new Paragraph({ text: skill, style: "sidebar" })),
        
        createLeftSectionTitle("Bahasa"),
        new Paragraph({ children: [new TextRun({ text: `Indonesia: ${languageProficiency.indonesia}`, style: "sidebar" })] }),
        new Paragraph({ children: [new TextRun({ text: `Inggris: ${languageProficiency.inggris}`, style: "sidebar" })] }),
    ];

    const rightColumnChildren = [
        new Paragraph({ text: "", spacing: { after: 400 } }),
        new Paragraph({
            children: [new TextRun({ text: personalData.proposedPosition || "Posisi yang Diusulkan", font: FONT_FAMILY_PRIMARY, size: 40, bold: true, color: ACCENT_COLOR_TEXT })],
            spacing: { after: 300 },
        }),
        ...(personalData.profileSummary ? [
            createRightSectionTitle("Profil"),
            new Paragraph({ text: personalData.profileSummary, style: "bodyRight", alignment: AlignmentType.JUSTIFIED })
        ] : []),
        createRightSectionTitle("Pengalaman Kerja"),
        ...(workExperience ?? []).flatMap(exp => [
            new Paragraph({
                children: [ new TextRun({ text: exp.jobTitle ?? '', style: "jobTitleRight" }) ],
                spacing: { before: 200 }
            }),
            new Paragraph({
                children: [
                    new TextRun({ text: `${exp.companyName ?? ''} | ${exp.location ?? ''}`, style: "subheadingRight" }),
                    new TextRun({ text: `\t${formatDocxDate(exp.startDate)} - ${formatDocxDate(exp.endDate)}`, style: "subheadingRight" }),
                ],
                tabStops: [{ type: "right", position: TabStopPosition.MAX }],
            }),
            ...(exp.responsibilities ?? []).filter(r => r.trim()).map(resp => new Paragraph({ text: resp, bullet: { level: 0 }, style: "bodyRight" })),
        ]),
    ];

    const doc = new Document({
        creator: "CVista Smart CV Generator",
        title: `CV - ${personalData.fullName || 'Personil'}`,
        styles: {
            paragraphStyles: [
                { id: "contact", name: "Contact", run: { font: FONT_FAMILY_PRIMARY, size: 18, color: "E0E0E0" }, paragraph: { spacing: { after: 40 } } },
                { id: "sidebar", name: "Sidebar", run: { font: FONT_FAMILY_PRIMARY, size: 20, color: TEXT_COLOR_SIDEBAR }, paragraph: { spacing: { after: 80 } } },
                { id: "sidebarBold", name: "Sidebar Bold", basedOn: "sidebar", run: { bold: true } },
                { id: "jobTitleRight", name: "Job Title Right", run: { font: FONT_FAMILY_PRIMARY, size: 24, bold: true, color: "000000" }, paragraph: { spacing: { after: 20 } } },
                { id: "subheadingRight", name: "Subheading Right", run: { font: FONT_FAMILY_PRIMARY, size: 20, italics: true, color: TEXT_COLOR_BODY }, paragraph: { spacing: { after: 100 } } },
                { id: "bodyRight", name: "Body Right", run: { font: FONT_FAMILY_PRIMARY, size: 22 }, paragraph: { spacing: { after: 80, line: 360 }, indent: { left: 400 } } },
            ],
        },
        sections: [{
            properties: { page: { margin: { top: 720, right: 720, bottom: 720, left: 720 } } },
            children: [
                new Table({
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    columnWidths: [35, 65],
                    borders: { insideVertical: { style: BorderStyle.NONE }, top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
                    rows: [ new TableRow({
                        children: [
                            new TableCell({
                                children: leftColumnChildren,
                                shading: { type: ShadingType.CLEAR, fill: ACCENT_COLOR_FILL },
                                verticalAlign: VerticalAlign.TOP,
                                margins: { top: 200, bottom: 200, left: 300, right: 300 },
                            }),
                            new TableCell({
                                children: rightColumnChildren,
                                verticalAlign: VerticalAlign.TOP,
                                margins: { top: 0, bottom: 200, left: 400, right: 200 },
                            }),
                        ],
                    })],
                }),
            ],
        }],
    });
    return Packer.toBlob(doc);
};


// --- Template: TASYA (Modern Split-Column) ---
const generateTasyaDOCX = (cvData: CVData): Promise<Blob> => {
    const { personalData, education, workExperience, skills, languageProficiency } = cvData;
    
    const ACCENT_COLOR_FILL = "2d5b91";
    const ACCENT_COLOR_TEXT = "2d5b91";
    const TEXT_COLOR_SIDEBAR = "FFFFFF";
    
    const createLeftSectionTitle = (title: string) => new Paragraph({
        children: [new TextRun({ text: title.toUpperCase(), font: FONT_FAMILY_PRIMARY, size: 22, bold: true, color: TEXT_COLOR_SIDEBAR, allCaps: true })],
        spacing: { after: 150, before: 300 },
        border: { bottom: { color: "FFFFFF", space: 1, style: BorderStyle.SINGLE, size: 2 } },
    });
    
    const createRightSectionTitle = (title: string) => new Paragraph({
        children: [new TextRun({ text: title.toUpperCase(), font: FONT_FAMILY_PRIMARY, size: 24, bold: true, color: ACCENT_COLOR_TEXT })],
        spacing: { after: 200, before: 400 },
        border: { bottom: { color: "E0E0E0", space: 1, style: BorderStyle.SINGLE, size: 4 } },
    });
    
    const formalEducation = (education ?? []).filter(e => e.isFormal);

    // --- LEFT COLUMN ---
    const leftColumnChildren = [
         new Paragraph({ text: "", spacing: { after: 400 } }), // Spacer for "photo"
         new Paragraph({
            children: [new TextRun({ text: personalData.fullName || '', font: FONT_FAMILY_PRIMARY, size: 36, bold: true, color: TEXT_COLOR_SIDEBAR })],
            spacing: { after: 50 },
            alignment: AlignmentType.CENTER
        }),
        new Paragraph({
            children: [new TextRun({ text: personalData.proposedPosition || '', font: FONT_FAMILY_PRIMARY, size: 24, color: TEXT_COLOR_SIDEBAR })],
            spacing: { after: 400 },
            alignment: AlignmentType.CENTER
        }),
        createLeftSectionTitle("Kontak"),
        new Paragraph({ children: [new TextRun({ text: personalData.phone || '', style: "sidebar" })] }),
        new Paragraph({ children: [new TextRun({ text: personalData.email || '', style: "sidebar" })] }),
        new Paragraph({ children: [new TextRun({ text: personalData.address || '', style: "sidebar" })] }),

        createLeftSectionTitle("Keahlian"),
        ...(skills ?? []).filter(s => s.trim()).map(skill => new Paragraph({ text: `• ${skill}`, style: "sidebar" })),

        createLeftSectionTitle("Bahasa"),
        new Paragraph({ children: [new TextRun({ text: `Indonesia: ${languageProficiency.indonesia}`, style: "sidebar" })] }),
        new Paragraph({ children: [new TextRun({ text: `Inggris: ${languageProficiency.inggris}`, style: "sidebar" })] }),
    ];

    // --- RIGHT COLUMN ---
    const rightColumnChildren = [
        new Paragraph({ text: "", spacing: { after: 600 } }),
        ...(personalData.profileSummary ? [
            createRightSectionTitle("Profil"),
            new Paragraph({ text: personalData.profileSummary, style: "bodyRight", alignment: AlignmentType.JUSTIFIED })
        ] : []),

        createRightSectionTitle("Pengalaman Kerja"),
        ...(workExperience ?? []).flatMap(exp => [
            new Paragraph({
                children: [ new TextRun({ text: exp.jobTitle ?? '', style: "jobTitleRight" }) ],
                spacing: { before: 200 }
            }),
            new Paragraph({
                children: [
                    new TextRun({ text: `${exp.companyName ?? ''} | ${exp.location ?? ''}`, style: "subheadingRight" }),
                    new TextRun({ text: `\t${formatDocxDate(exp.startDate)} - ${formatDocxDate(exp.endDate)}`, style: "subheadingRight" }),
                ],
                tabStops: [{ type: "right", position: TabStopPosition.MAX }],
            }),
            ...(exp.responsibilities ?? []).filter(r => r.trim()).map(resp => new Paragraph({ text: resp, bullet: { level: 0 }, style: "bodyRight" })),
        ]),
        
        createRightSectionTitle("Pendidikan"),
        ...(formalEducation ?? []).flatMap(edu => [
            new Paragraph({
                children: [ new TextRun({ text: edu.degree ?? '', style: "jobTitleRight" }) ],
                spacing: { before: 200 }
            }),
            new Paragraph({
                children: [
                    new TextRun({ text: edu.institutionName ?? '', style: "subheadingRight" }),
                    new TextRun({ text: `\t${edu.graduationYear ?? ''}`, style: "subheadingRight" }),
                ],
                tabStops: [{ type: "right", position: TabStopPosition.MAX }],
            }),
            ...(edu.description ? [new Paragraph({ text: edu.description, style: "bodyRight" })] : [])
        ]),
    ];

    const doc = new Document({
        creator: "CVista Smart CV Generator",
        title: `CV - ${personalData.fullName || 'Personil'}`,
        styles: {
            paragraphStyles: [
                { id: "sidebar", name: "Sidebar", run: { font: FONT_FAMILY_PRIMARY, size: 20, color: "E0E0E0" }, paragraph: { spacing: { after: 80 } } },
                { id: "jobTitleRight", name: "Job Title Right", run: { font: FONT_FAMILY_PRIMARY, size: 24, bold: true, color: "000000" }, paragraph: { spacing: { after: 20 } } },
                { id: "subheadingRight", name: "Subheading Right", run: { font: FONT_FAMILY_PRIMARY, size: 20, italics: true, color: TEXT_COLOR_BODY }, paragraph: { spacing: { after: 100 } } },
                { id: "bodyRight", name: "Body Right", run: { font: FONT_FAMILY_PRIMARY, size: 22 }, paragraph: { spacing: { after: 80, line: 360 }, indent: { left: 400 } } },
            ],
        },
        sections: [{
            properties: { page: { margin: { top: 720, right: 720, bottom: 720, left: 720 } } },
            children: [
                new Table({
                    width: { size: 100, type: WidthType.PERCENTAGE },
                    columnWidths: [35, 65],
                    borders: { insideVertical: { style: BorderStyle.NONE }, top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
                    rows: [ new TableRow({
                        children: [
                            new TableCell({
                                children: leftColumnChildren,
                                shading: { type: ShadingType.CLEAR, fill: ACCENT_COLOR_FILL },
                                verticalAlign: VerticalAlign.TOP,
                                margins: { top: 200, bottom: 200, left: 300, right: 300 },
                            }),
                            new TableCell({
                                children: rightColumnChildren,
                                verticalAlign: VerticalAlign.TOP,
                                margins: { top: 0, bottom: 200, left: 400, right: 200 },
                            }),
                        ],
                    })],
                }),
            ],
        }],
    });
    return Packer.toBlob(doc);
};


export const exportToDOCX = async (cvData: CVData, templateId: TemplateId, fileName: string): Promise<void> => {
    let blob: Blob;
    try {
        switch (templateId) {
            case 'prema':
                blob = await generatePremaDOCX(cvData);
                break;
            case 'shawn':
                blob = await generateShawnDOCX(cvData);
                break;
            case 'tasya':
                blob = await generateTasyaDOCX(cvData);
                break;
            default:
                // Fallback to the formal template if something goes wrong
                blob = await generatePremaDOCX(cvData);
                break;
        }
        saveAs(blob, fileName);
    } catch (err) {
        console.error(`Error creating DOCX for template ${templateId}: `, err);
        alert("Gagal membuat file DOCX. Silakan coba lagi.");
    }
};