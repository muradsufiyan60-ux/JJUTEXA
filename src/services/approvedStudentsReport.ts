import { adminApi, type ApprovedStudentReportRow } from './memberService';

export interface ApprovedStudentsReportSettings {
  organizationName: string;
  abbreviation: string;
  logoUrl: string;
}

type RGB = [number, number, number];

const COLORS = {
  navy: [11, 31, 59] as RGB,
  navySoft: [18, 46, 84] as RGB,
  navyLine: [28, 59, 96] as RGB,
  blue: [59, 139, 255] as RGB,
  sky: [139, 194, 255] as RGB,
  gold: [212, 168, 83] as RGB,
  slate: [81, 101, 123] as RGB,
  ink: [11, 31, 59] as RGB,
  muted: [122, 138, 156] as RGB,
  border: [222, 232, 242] as RGB,
  headerFill: [234, 243, 255] as RGB,
  rowAlt: [248, 251, 255] as RGB,
  white: [255, 255, 255] as RGB,
  paleText: [199, 216, 240] as RGB,
};

const PAGE_WIDTH = 210;
const MARGIN_X = 14;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;
const TABLE_BOTTOM = 276;
const TABLE_HEADER_HEIGHT = 9.5;

const COLUMNS: Array<{
  key: keyof ApprovedStudentReportRow;
  label: string;
  width: number;
}> = [
  { key: 'studentId', label: 'Student ID', width: 33 },
  { key: 'fullName', label: 'Full Name', width: 38 },
  { key: 'gender', label: 'Gender', width: 22 },
  { key: 'department', label: 'Department', width: 42 },
  { key: 'course', label: 'Course', width: 47 },
];

interface LoadedLogo {
  dataUrl: string;
  format: 'PNG' | 'JPEG';
  width: number;
  height: number;
}

interface PdfMeta {
  organizationName: string;
  abbreviation: string;
  generatedAt: Date;
  generatedDateLabel: string;
  generatedTimeLabel: string;
  total: number;
}

function setFill(doc: import('jspdf').jsPDF, color: RGB): void {
  doc.setFillColor(color[0], color[1], color[2]);
}

function setText(doc: import('jspdf').jsPDF, color: RGB): void {
  doc.setTextColor(color[0], color[1], color[2]);
}

function setStroke(doc: import('jspdf').jsPDF, color: RGB): void {
  doc.setDrawColor(color[0], color[1], color[2]);
}

async function blobToBase64(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function rasterizeSvg(svgUrl: string): Promise<string | null> {
  if (typeof Image === 'undefined' || typeof document === 'undefined') return null;
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      const size = 512;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(null);
        return;
      }
      const ratio = Math.min(
        size / (image.naturalWidth || size),
        size / (image.naturalHeight || size)
      );
      const width = (image.naturalWidth || size) * ratio;
      const height = (image.naturalHeight || size) * ratio;
      ctx.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
      resolve(canvas.toDataURL('image/png'));
    };
    image.onerror = () => resolve(null);
    image.src = svgUrl;
  });
}

async function readImageDimensions(
  dataUrl: string
): Promise<{ width: number; height: number }> {
  if (typeof Image === 'undefined') return { width: 1, height: 1 };
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () =>
      resolve({
        width: image.naturalWidth || 1,
        height: image.naturalHeight || 1,
      });
    image.onerror = () => resolve({ width: 1, height: 1 });
    image.src = dataUrl;
  });
}

async function loadLogo(logoUrl: string): Promise<LoadedLogo | null> {
  if (!logoUrl) return null;
  try {
    if (logoUrl.startsWith('data:image/svg+xml')) {
      const png = await rasterizeSvg(logoUrl);
      if (!png) return null;
      const dimensions = await readImageDimensions(png);
      return { dataUrl: png, format: 'PNG', ...dimensions };
    }

    if (logoUrl.startsWith('data:image/')) {
      const format = logoUrl.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';
      const dimensions = await readImageDimensions(logoUrl);
      return { dataUrl: logoUrl, format, ...dimensions };
    }

    const response = await fetch(logoUrl, { credentials: 'same-origin' });
    if (!response.ok) return null;
    const blob = await response.blob();

    if (blob.type === 'image/svg+xml') {
      const objectUrl = URL.createObjectURL(blob);
      try {
        const png = await rasterizeSvg(objectUrl);
        URL.revokeObjectURL(objectUrl);
        if (!png) return null;
        const dimensions = await readImageDimensions(png);
        return { dataUrl: png, format: 'PNG', ...dimensions };
      } catch {
        URL.revokeObjectURL(objectUrl);
        return null;
      }
    }

    const format: 'PNG' | 'JPEG' = blob.type === 'image/jpeg' ? 'JPEG' : 'PNG';
    const base64 = await blobToBase64(blob);
    const dataUrl = `data:${blob.type || 'image/png'};base64,${base64}`;
    const dimensions = await readImageDimensions(dataUrl);
    return { dataUrl, format, ...dimensions };
  } catch {
    return null;
  }
}

function drawLogo(
  doc: import('jspdf').jsPDF,
  logo: LoadedLogo | null,
  x: number,
  y: number,
  size: number,
  abbreviation: string
): void {
  setFill(doc, COLORS.white);
  doc.roundedRect(x, y, size, size, size * 0.16, size * 0.16, 'F');

  if (logo) {
    const max = size - 4;
    const ratio = Math.min(max / logo.width, max / logo.height);
    const width = logo.width * ratio;
    const height = logo.height * ratio;
    try {
      doc.addImage(
        logo.dataUrl,
        logo.format,
        x + (size - width) / 2,
        y + (size - height) / 2,
        width,
        height,
        undefined,
        'FAST'
      );
      return;
    } catch {
      /* fall through to monogram */
    }
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(size * 0.26);
  setText(doc, COLORS.navy);
  const mark = abbreviation.slice(0, 2).toUpperCase() || 'JJ';
  doc.text(mark, x + size / 2, y + size / 2 + size * 0.09, { align: 'center' });
}

function drawFirstPageHeader(
  doc: import('jspdf').jsPDF,
  logo: LoadedLogo | null,
  meta: PdfMeta
): number {
  setFill(doc, COLORS.navy);
  doc.rect(0, 0, PAGE_WIDTH, 62, 'F');

  // Subtle layered brand arcs on the right.
  setFill(doc, COLORS.navySoft);
  doc.circle(PAGE_WIDTH - 10, 0, 34, 'F');
  setFill(doc, COLORS.navyLine);
  doc.circle(PAGE_WIDTH - 4, 4, 22, 'F');

  setFill(doc, COLORS.gold);
  doc.rect(0, 61.2, PAGE_WIDTH, 0.9, 'F');

  drawLogo(doc, logo, MARGIN_X, 11.5, 25, meta.abbreviation);

  const textX = MARGIN_X + 32;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  setText(doc, COLORS.sky);
  doc.text('OFFICIAL MEMBERSHIP DIRECTORY', textX, 15);

  doc.setFontSize(20);
  setText(doc, COLORS.white);
  doc.text('Approved Students Report', textX, 25.6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.6);
  setText(doc, COLORS.paleText);
  const orgLines = doc.splitTextToSize(meta.organizationName, PAGE_WIDTH - textX - 18);
  doc.text(orgLines.slice(0, 2), textX, 33.6);

  const generatedLabel = `Generated on ${meta.generatedDateLabel} at ${meta.generatedTimeLabel}`;
  doc.setFontSize(8);
  setText(doc, COLORS.paleText);
  doc.text(generatedLabel, textX, 52.2);

  // Total count pill.
  const totalLabel = `${meta.total} APPROVED STUDENT${meta.total === 1 ? '' : 'S'}`;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.1);
  const pillWidth = Math.max(45, doc.getTextWidth(totalLabel) + 10);
  const pillX = PAGE_WIDTH - MARGIN_X - pillWidth;
  const pillY = 45;
  setFill(doc, COLORS.gold);
  doc.roundedRect(pillX, pillY, pillWidth, 9.4, 4.7, 4.7, 'F');
  setText(doc, COLORS.navy);
  doc.text(totalLabel, pillX + pillWidth / 2, pillY + 6, { align: 'center' });

  return 75;
}

function drawCompactHeader(
  doc: import('jspdf').jsPDF,
  logo: LoadedLogo | null,
  meta: PdfMeta
): number {
  setFill(doc, COLORS.navy);
  doc.rect(0, 0, PAGE_WIDTH, 24, 'F');
  setFill(doc, COLORS.navySoft);
  doc.circle(PAGE_WIDTH - 8, 0, 18, 'F');
  setFill(doc, COLORS.gold);
  doc.rect(0, 23.4, PAGE_WIDTH, 0.6, 'F');

  drawLogo(doc, logo, MARGIN_X, 5, 14, meta.abbreviation);

  const textX = MARGIN_X + 20;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  setText(doc, COLORS.white);
  doc.text('Approved Students Report', textX, 11.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  setText(doc, COLORS.paleText);
  doc.text(
    `${meta.abbreviation} · ${meta.organizationName}`,
    textX,
    17.2,
    { maxWidth: 112 }
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  setText(doc, COLORS.sky);
  doc.text(`Generated ${meta.generatedDateLabel}`, PAGE_WIDTH - MARGIN_X, 11.2, {
    align: 'right',
  });
  doc.setFont('helvetica', 'normal');
  setText(doc, COLORS.paleText);
  doc.text(
    `${meta.total} approved student${meta.total === 1 ? '' : 's'}`,
    PAGE_WIDTH - MARGIN_X,
    17.2,
    { align: 'right' }
  );

  return 35;
}

function drawTableHeader(doc: import('jspdf').jsPDF, y: number): number {
  setFill(doc, COLORS.headerFill);
  doc.roundedRect(MARGIN_X, y, CONTENT_WIDTH, TABLE_HEADER_HEIGHT, 1.6, 1.6, 'F');
  setFill(doc, COLORS.blue);
  doc.rect(MARGIN_X, y + TABLE_HEADER_HEIGHT - 0.5, CONTENT_WIDTH, 0.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.1);
  setText(doc, COLORS.ink);
  let x = MARGIN_X;
  COLUMNS.forEach((column) => {
    doc.text(column.label.toUpperCase(), x + 3, y + 6.2);
    x += column.width;
  });

  return y + TABLE_HEADER_HEIGHT + 0.7;
}

function wrapCell(
  doc: import('jspdf').jsPDF,
  value: string,
  width: number,
  maxLines = 2
): string[] {
  const text = value.trim() || '—';
  const lines = doc.splitTextToSize(text, width) as string[];
  if (lines.length <= maxLines) return lines;
  const clipped = lines.slice(0, maxLines);
  clipped[maxLines - 1] = `${clipped[maxLines - 1].replace(/\s+$/, '')}…`;
  return clipped;
}

function drawEmptyRow(doc: import('jspdf').jsPDF, y: number): number {
  const height = 26;
  setFill(doc, COLORS.rowAlt);
  doc.roundedRect(MARGIN_X, y + 1, CONTENT_WIDTH, height, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  setText(doc, COLORS.ink);
  doc.text('No approved students found', PAGE_WIDTH / 2, y + 12, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setText(doc, COLORS.muted);
  doc.text(
    'Approved members will appear here automatically once applications are approved.',
    PAGE_WIDTH / 2,
    y + 18,
    { align: 'center' }
  );
  return y + height + 1;
}

function drawTableRows(
  doc: import('jspdf').jsPDF,
  students: ApprovedStudentReportRow[],
  startY: number,
  logo: LoadedLogo | null,
  meta: PdfMeta
): number {
  let y = startY;

  if (students.length === 0) {
    return drawEmptyRow(doc, y);
  }

  students.forEach((student, index) => {
    const cellLines = COLUMNS.map((column, columnIndex) => {
      if (columnIndex === 0) {
        doc.setFont('courier', 'bold');
        doc.setFontSize(7.7);
        return [student.studentId || '—'];
      }
      if (columnIndex === 1) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.2);
        return wrapCell(doc, student[column.key] ?? '', column.width - 6, 3);
      }
      if (columnIndex === 2) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.1);
        return wrapCell(doc, student[column.key] ?? '', column.width - 6, 2);
      }
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.1);
      return wrapCell(doc, student[column.key] ?? '', column.width - 6, 3);
    });
    const maxLines = Math.max(...cellLines.map((lines) => lines.length));
    const rowHeight = Math.max(9.8, 4.8 + maxLines * 4.2);

    if (y + rowHeight > TABLE_BOTTOM) {
      doc.addPage();
      y = drawCompactHeader(doc, logo, meta);
      y = drawTableHeader(doc, y);
    }

    if (index % 2 === 1) {
      setFill(doc, COLORS.rowAlt);
      doc.rect(MARGIN_X, y, CONTENT_WIDTH, rowHeight, 'F');
    }

    let x = MARGIN_X;
    COLUMNS.forEach((column, columnIndex) => {
      const lines = cellLines[columnIndex];
      const lineHeight = 4.1;
      const firstBaseline = y + (rowHeight - lines.length * lineHeight) / 2 + 3.1;

      if (columnIndex === 0) {
        doc.setFont('courier', 'bold');
        doc.setFontSize(7.7);
        setText(doc, COLORS.ink);
      } else if (columnIndex === 1) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.2);
        setText(doc, COLORS.ink);
      } else {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.1);
        setText(doc, COLORS.slate);
      }

      lines.forEach((line, lineIndex) => {
        doc.text(line, x + 3, firstBaseline + lineIndex * lineHeight);
      });
      x += column.width;
    });

    setStroke(doc, COLORS.border);
    doc.setLineWidth(0.2);
    doc.line(MARGIN_X, y + rowHeight, MARGIN_X + CONTENT_WIDTH, y + rowHeight);

    y += rowHeight;
  });

  return y;
}

function drawFooters(
  doc: import('jspdf').jsPDF,
  meta: PdfMeta,
  generatedLabel: string
): void {
  const totalPages = doc.getNumberOfPages();
  for (let page = 1; page <= totalPages; page += 1) {
    doc.setPage(page);
    setStroke(doc, COLORS.border);
    doc.setLineWidth(0.25);
    doc.line(MARGIN_X, 282.5, PAGE_WIDTH - MARGIN_X, 282.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    setText(doc, COLORS.muted);
    doc.text(
      `${meta.abbreviation} · Approved Students Report · ${generatedLabel}`,
      MARGIN_X,
      287.6
    );

    doc.setFont('helvetica', 'bold');
    setText(doc, COLORS.ink);
    doc.text(`Page ${page} of ${totalPages}`, PAGE_WIDTH - MARGIN_X, 287.6, {
      align: 'right',
    });
  }
}

function formatDateParts(date: Date): {
  dateLabel: string;
  timeLabel: string;
  fileDate: string;
} {
  const dateLabel = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
  const timeLabel = new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
  const pad = (value: number) => String(value).padStart(2, '0');
  const fileDate = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return { dateLabel, timeLabel, fileDate };
}

export async function downloadApprovedStudentsPdf(
  settings: ApprovedStudentsReportSettings
): Promise<{ total: number; generatedAt: string }> {
  // Always pull the live approved roster from PostgreSQL through the protected
  // admin API — never from pending/rejected or client-side cached lists.
  const report = await adminApi.getApprovedStudentsReport();
  const students = [...report.students].sort(
    (a, b) =>
      a.fullName.localeCompare(b.fullName, 'en', { sensitivity: 'base' }) ||
      a.studentId.localeCompare(b.studentId, 'en')
  );

  const generatedAt = report.generatedAt ? new Date(report.generatedAt) : new Date();
  const { dateLabel, timeLabel, fileDate } = formatDateParts(generatedAt);
  const meta: PdfMeta = {
    organizationName: settings.organizationName || 'Jigjiga University Technological Explorers Association',
    abbreviation: settings.abbreviation || 'JJUTEXA',
    generatedAt,
    generatedDateLabel: dateLabel,
    generatedTimeLabel: timeLabel,
    total: students.length,
  };
  const generatedLabel = `${dateLabel} at ${timeLabel}`;

  const [{ jsPDF }, logo] = await Promise.all([
    import('jspdf'),
    loadLogo(settings.logoUrl || '/logo/jjutexa-seal.png'),
  ]);

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  doc.setProperties({
    title: `${meta.abbreviation} Approved Students Report`,
    subject: `Official list of ${students.length} approved JJUTEXA students`,
    author: meta.organizationName,
    creator: `${meta.abbreviation} Admin`,
  });

  const headerBottom = drawFirstPageHeader(doc, logo, meta);
  const tableStart = drawTableHeader(doc, headerBottom);
  drawTableRows(doc, students, tableStart, logo, meta);
  drawFooters(doc, meta, generatedLabel);

  doc.save(`${meta.abbreviation}-Approved-Students-Report-${fileDate}.pdf`);
  return { total: students.length, generatedAt: generatedAt.toISOString() };
}
