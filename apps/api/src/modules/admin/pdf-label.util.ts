import { OrderRecord } from '@/database/db-store.service';

function escapePdfText(input: string): string {
  return String(input || '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .trim();
}

function wrapText(text: string, maxChars: number): string[] {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if ((current + ' ' + word).trim().length <= maxChars) {
      current = (current + ' ' + word).trim();
    } else {
      if (current) lines.push(current);
      current = word.length > maxChars ? word.slice(0, maxChars) : word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawText(
  cmds: string[],
  x: number,
  y: number,
  text: string,
  size = 10,
  bold = false
) {
  const font = bold ? 'F2' : 'F1';
  cmds.push(`BT /${font} ${size} Tf 1 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)} Tm (${escapePdfText(text)}) Tj ET`);
}

function drawRect(cmds: string[], x: number, y: number, w: number, h: number, fillGray?: number) {
  if (typeof fillGray === 'number') {
    cmds.push(`${fillGray.toFixed(2)} g`);
    cmds.push(`${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re f`);
    cmds.push(`0 g`);
  } else {
    cmds.push(`${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re S`);
  }
}

function drawLine(cmds: string[], x1: number, y1: number, x2: number, y2: number) {
  cmds.push(`${x1.toFixed(1)} ${y1.toFixed(1)} m ${x2.toFixed(1)} ${y2.toFixed(1)} l S`);
}

function renderShippingLabel(cmds: string[], order: OrderRecord, topY: number) {
  const left = 36;
  const width = 523;
  const height = 360;
  const bottomY = topY - height;

  cmds.push('0.8 w 0 G 0 g');
  drawRect(cmds, left, bottomY, width, height);

  // Header black bar
  drawRect(cmds, left, topY - 48, width, 48, 0.04);
  cmds.push('1 g');
  drawText(cmds, left + 16, topY - 22, 'UNSULID  HAUTE PARFUMERIE', 13, true);
  drawText(cmds, left + 16, topY - 37, 'EXPRESS SHIPPING LABEL  |  SURAT FRAGRANCE FACILITY', 8, false);
  drawText(
    cmds,
    left + width - 175,
    topY - 24,
    `#${String(order.orderNumber).replace(/^#/, '')}`,
    13,
    true
  );
  drawText(
    cmds,
    left + width - 175,
    topY - 38,
    `${order.paymentMethod === 'COD' ? `COD COLLECT INR ${order.grandTotal}` : `PREPAID INR ${order.grandTotal} (PAID)`}`,
    8.5,
    true
  );
  cmds.push('0 g');

  // Horizontal divider
  const midY = topY - 222;
  drawLine(cmds, left, midY, left + width, midY);

  // Vertical divider between Ship To and Order Info
  const splitX = left + 320;
  drawLine(cmds, splitX, topY - 48, splitX, midY);

  // Ship To block
  drawText(cmds, left + 16, topY - 68, 'DELIVER TO (SHIPPING ADDRESS):', 8, true);
  drawText(
    cmds,
    left + 16,
    topY - 87,
    order.addressSnapshot?.fullName || order.customerSnapshot?.name || 'Customer',
    12,
    true
  );
  drawText(
    cmds,
    left + 16,
    topY - 103,
    `Mobile: +91 ${String(order.addressSnapshot?.phone || order.customerSnapshot?.phone || '').replace(/^\+?91/, '')}`,
    9.5,
    true
  );

  const addrLine1 = `${order.addressSnapshot?.houseBuilding || ''}, ${order.addressSnapshot?.streetLocality || ''}`;
  const wrappedAddr = wrapText(addrLine1, 48).slice(0, 3);
  let addrY = topY - 122;
  for (const line of wrappedAddr) {
    drawText(cmds, left + 16, addrY, line, 9.5, false);
    addrY -= 14;
  }
  drawText(
    cmds,
    left + 16,
    topY - 168,
    `${order.addressSnapshot?.city || ''}, ${order.addressSnapshot?.state || ''}`,
    10.5,
    true
  );
  drawText(
    cmds,
    left + 16,
    topY - 186,
    `PIN CODE: ${order.addressSnapshot?.pinCode || '------'}`,
    12,
    true
  );
  if (order.addressSnapshot?.deliveryInstructions) {
    drawText(
      cmds,
      left + 16,
      topY - 205,
      `Note: ${order.addressSnapshot.deliveryInstructions.slice(0, 52)}`,
      8,
      false
    );
  }

  // Right column: Order & Courier summary
  const rightX = splitX + 14;
  drawText(cmds, rightX, topY - 68, 'DISPATCH DETAILS:', 8, true);
  drawText(
    cmds,
    rightX,
    topY - 85,
    `Status: ${order.orderStatus}`,
    9.5,
    true
  );
  drawText(
    cmds,
    rightX,
    topY - 101,
    `Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}`,
    9,
    false
  );
  drawText(
    cmds,
    rightX,
    topY - 117,
    `Payment: ${order.paymentMethod} (${order.paymentStatus})`,
    9,
    false
  );
  drawText(
    cmds,
    rightX,
    topY - 135,
    `Courier: ${order.shipment?.courierName || 'Express Priority Air'}`,
    9,
    true
  );
  drawText(
    cmds,
    rightX,
    topY - 151,
    `AWB: ${order.shipment?.awbNumber || `AWB-${String(order.orderNumber).replace(/[^A-Z0-9]/gi, '')}`}`,
    9.5,
    true
  );
  drawText(
    cmds,
    rightX,
    topY - 172,
    'FROM: UNSULID Warehouse,',
    8,
    true
  );
  drawText(
    cmds,
    rightX,
    topY - 184,
    'Dumas Road, Surat, GJ - 395007',
    8,
    false
  );

  // Items Section
  drawText(cmds, left + 16, midY - 20, 'ITEMS IN PACKAGE:', 8.5, true);
  let itemY = midY - 38;
  const items = Array.isArray(order.items) ? order.items.slice(0, 4) : [];
  for (const item of items) {
    const qty = item.quantity || 1;
    drawText(
      cmds,
      left + 16,
      itemY,
      `${item.productName} [${item.productSku || '50ML'}]  x ${qty}`,
      9.5,
      true
    );
    drawText(
      cmds,
      left + width - 110,
      itemY,
      `INR ${Number(item.subtotal || 0).toLocaleString('en-IN')}`,
      9.5,
      false
    );
    itemY -= 15;
  }

  // Footer stripe + Total box
  drawLine(cmds, left, bottomY + 42, left + width, bottomY + 42);
  drawText(
    cmds,
    left + 16,
    bottomY + 24,
    'HANDLE WITH CARE - GLASS FRAGRANCE FLACON  |  unsulid.com',
    8,
    true
  );
  drawText(
    cmds,
    left + width - 165,
    bottomY + 22,
    `COLLECT/TOTAL: INR ${order.grandTotal}`,
    10.5,
    true
  );
}

/**
 * Builds a valid multi-page PDF 1.4 buffer stacking 2 shipping labels per A4 page.
 */
export function buildShippingLabelsPdf(orders: OrderRecord[]): Buffer {
  const list = orders.length > 0 ? orders : [];
  const pageCount = Math.max(1, Math.ceil(list.length / 2));

  // Object numbering:
  // 1 = Catalog
  // 2 = Pages
  // 3 = Helvetica Regular (/F1)
  // 4 = Helvetica Bold (/F2)
  // Per page i (0..pageCount-1): pageObj = 5 + i*2, contentObj = 6 + i*2
  const objects: { id: number; body: string }[] = [];
  const pageObjectIds: number[] = [];

  for (let p = 0; p < pageCount; p++) {
    const pageObjId = 5 + p * 2;
    const contentObjId = 6 + p * 2;
    pageObjectIds.push(pageObjId);

    const cmds: string[] = [];
    if (list.length === 0) {
      drawText(cmds, 72, 740, 'UNSULID - NO CONFIRMED ORDERS FOR SHIPPING LABELS', 13, true);
      drawText(cmds, 72, 718, 'Confirm one or more orders in Order Management first, then download labels.', 10, false);
    } else {
      const topOrder = list[p * 2];
      const bottomOrder = list[p * 2 + 1];
      if (topOrder) renderShippingLabel(cmds, topOrder, 806);
      if (bottomOrder) renderShippingLabel(cmds, bottomOrder, 412);
    }

    const streamStr = cmds.join('\n');
    const streamLen = Buffer.byteLength(streamStr, 'latin1');

    objects.push({
      id: pageObjId,
      body: `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjId} 0 R >>`,
    });
    objects.push({
      id: contentObjId,
      body: `<< /Length ${streamLen} >>\nstream\n${streamStr}\nendstream`,
    });
  }

  const allObjects: { id: number; body: string }[] = [
    { id: 1, body: '<< /Type /Catalog /Pages 2 0 R >>' },
    {
      id: 2,
      body: `<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjectIds.length} >>`,
    },
    { id: 3, body: '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>' },
    { id: 4, body: '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>' },
    ...objects,
  ].sort((a, b) => a.id - b.id);

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  for (const obj of allObjects) {
    offsets.push(Buffer.byteLength(pdf, 'latin1'));
    pdf += `${obj.id} 0 obj\n${obj.body}\nendobj\n`;
  }

  const xrefOffset = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${allObjects.length + 1}\n`;
  pdf += `0000000000 65535 f \n`;
  for (let i = 1; i <= allObjects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${allObjects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, 'latin1');
}
