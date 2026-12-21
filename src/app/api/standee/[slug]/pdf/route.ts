import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";
import { fetchPublicStorefront } from "@/lib/storefront-data";
import { buildCanonicalQrUrl, formatDateShort } from "@/lib/pricing";

const PAPER_SIZES: Record<string, [number, number]> = {
  A4: [595.28, 841.89],
  A5: [419.53, 595.28],
};

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const sizeParam = (req.nextUrl.searchParams.get("size") ?? "A5").toUpperCase();
  const [width, height] = PAPER_SIZES[sizeParam] ?? PAPER_SIZES.A5;
  const scale = sizeParam === "A4" ? 1.32 : 1;

  const result = await fetchPublicStorefront(slug);
  if (!result.payload) {
    return NextResponse.json({ error: "Pharmacy not found" }, { status: 404 });
  }

  const { tenant, licences, on_duty_pharmacist } = result.payload;
  const qrUrl = buildCanonicalQrUrl(tenant.slug);

  const qrPngBuffer = await QRCode.toBuffer(qrUrl, {
    type: "png",
    errorCorrectionLevel: "H",
    width: 640,
    margin: 2,
    color: { dark: "#0F172A", light: "#FFFFFF" },
  });

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([width, height]);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontReg = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontMono = await pdfDoc.embedFont(StandardFonts.CourierBold);

  const ink = rgb(0.11, 0.098, 0.09);
  const muted = rgb(0.34, 0.325, 0.306);
  const emerald = rgb(0.09, 0.098, 0.11); // #17191C Steep Ink Black
  const amber = rgb(0.851, 0.467, 0.024); // #D97706
  const softBg = rgb(0.96, 0.96, 0.955);
  const emeraldTint = rgb(0.925, 0.992, 0.961);

  // Print Crop / Trim Marks at all 4 page corners
  const tm = 12 * scale;
  const tl = 10 * scale;
  const trimColor = rgb(0.55, 0.55, 0.55);
  // Top-left
  page.drawLine({ start: { x: tm, y: height - tm }, end: { x: tm + tl, y: height - tm }, thickness: 0.6, color: trimColor });
  page.drawLine({ start: { x: tm, y: height - tm }, end: { x: tm, y: height - tm - tl }, thickness: 0.6, color: trimColor });
  // Top-right
  page.drawLine({ start: { x: width - tm, y: height - tm }, end: { x: width - tm - tl, y: height - tm }, thickness: 0.6, color: trimColor });
  page.drawLine({ start: { x: width - tm, y: height - tm }, end: { x: width - tm, y: height - tm - tl }, thickness: 0.6, color: trimColor });
  // Bottom-left
  page.drawLine({ start: { x: tm, y: tm }, end: { x: tm + tl, y: tm }, thickness: 0.6, color: trimColor });
  page.drawLine({ start: { x: tm, y: tm }, end: { x: tm, y: tm + tl }, thickness: 0.6, color: trimColor });
  // Bottom-right
  page.drawLine({ start: { x: width - tm, y: tm }, end: { x: width - tm - tl, y: tm }, thickness: 0.6, color: trimColor });
  page.drawLine({ start: { x: width - tm, y: tm }, end: { x: width - tm, y: tm + tl }, thickness: 0.6, color: trimColor });

  const pad = 24 * scale;

  // Outer Standee Card Frame
  page.drawRectangle({
    x: pad,
    y: pad,
    width: width - pad * 2,
    height: height - pad * 2,
    borderColor: emerald,
    borderWidth: 1.75,
    color: rgb(1, 1, 1),
  });

  // Rich Emerald Header Banner
  const bannerH = 52 * scale;
  page.drawRectangle({
    x: pad,
    y: height - pad - bannerH,
    width: width - pad * 2,
    height: bannerH,
    color: emerald,
  });
  // Thin saffron accent strip below header
  page.drawRectangle({
    x: pad,
    y: height - pad - bannerH - 3.5 * scale,
    width: width - pad * 2,
    height: 3.5 * scale,
    color: amber,
  });

  const bannerSubtitle =
    tenant.pharmacy_type === "hospital"
      ? "VERIFIED HOSPITAL PHARMACY · PTR & LICENCE PORTAL"
      : "VERIFIED RETAIL CHEMIST · LICENCE & STOCK PORTAL";
  page.drawText(bannerSubtitle, {
    x: pad + 18 * scale,
    y: height - pad - 22 * scale,
    size: 8.2 * scale,
    font: fontBold,
    color: rgb(0.99, 0.87, 0.45),
  });

  const firmTitle =
    tenant.display_name_en.length > 36
      ? `${tenant.display_name_en.slice(0, 35)}...`
      : tenant.display_name_en;
  page.drawText(firmTitle, {
    x: pad + 18 * scale,
    y: height - pad - 42 * scale,
    size: 14.5 * scale,
    font: fontBold,
    color: rgb(1, 1, 1),
  });

  // Premises address line
  let cursorY = height - pad - bannerH - 22 * scale;
  const addrLine = `${tenant.premises_address}, ${tenant.district_name_en} - ${tenant.pincode}`;
  page.drawText(addrLine.slice(0, 74), {
    x: pad + 18 * scale,
    y: cursorY,
    size: 8.2 * scale,
    font: fontReg,
    color: muted,
  });

  // Framed QR Code with Corner Scan Brackets
  const qrSize = 190 * scale;
  const qrImage = await pdfDoc.embedPng(qrPngBuffer);
  const qrX = (width - qrSize) / 2;
  const qrY = cursorY - qrSize - 26 * scale;
  const framePad = 12 * scale;
  const fx = qrX - framePad;
  const fy = qrY - framePad;
  const fw = qrSize + framePad * 2;
  const fh = qrSize + framePad * 2;
  const brLen = 18 * scale;

  page.drawRectangle({
    x: fx,
    y: fy,
    width: fw,
    height: fh,
    color: rgb(1, 1, 1),
    borderColor: rgb(0.9, 0.89, 0.88),
    borderWidth: 1,
  });

  // 4 Emerald Corner Scan Brackets
  const bt = 3 * scale;
  // Top-left
  page.drawLine({ start: { x: fx, y: fy + fh }, end: { x: fx + brLen, y: fy + fh }, thickness: bt, color: emerald });
  page.drawLine({ start: { x: fx, y: fy + fh }, end: { x: fx, y: fy + fh - brLen }, thickness: bt, color: emerald });
  // Top-right
  page.drawLine({ start: { x: fx + fw, y: fy + fh }, end: { x: fx + fw - brLen, y: fy + fh }, thickness: bt, color: emerald });
  page.drawLine({ start: { x: fx + fw, y: fy + fh }, end: { x: fx + fw, y: fy + fh - brLen }, thickness: bt, color: emerald });
  // Bottom-left
  page.drawLine({ start: { x: fx, y: fy }, end: { x: fx + brLen, y: fy }, thickness: bt, color: emerald });
  page.drawLine({ start: { x: fx, y: fy }, end: { x: fx, y: fy + brLen }, thickness: bt, color: emerald });
  // Bottom-right
  page.drawLine({ start: { x: fx + fw, y: fy }, end: { x: fx + fw - brLen, y: fy }, thickness: bt, color: emerald });
  page.drawLine({ start: { x: fx + fw, y: fy }, end: { x: fx + fw, y: fy + brLen }, thickness: bt, color: emerald });

  page.drawImage(qrImage, {
    x: qrX,
    y: qrY,
    width: qrSize,
    height: qrSize,
  });

  // Bilingual Scan Instructions (English + Romanized Hindi for crisp universal Helvetica glyphs)
  cursorY = fy - 20 * scale;
  const engInstruction =
    tenant.pharmacy_type === "hospital"
      ? "Scan with any camera to verify license, pharmacist, stock & PTR/PTC rates"
      : "Scan with any camera to verify drug licenses, pharmacist & live stock";
  page.drawText(engInstruction, {
    x: pad + 18 * scale,
    y: cursorY,
    size: 8.2 * scale,
    font: fontBold,
    color: emerald,
  });

  cursorY -= 13 * scale;
  page.drawText(
    "Camera se QR scan karein | Bina login, Form 20/21 aur stock dekhein",
    {
      x: pad + 18 * scale,
      y: cursorY,
      size: 7.8 * scale,
      font: fontReg,
      color: muted,
    }
  );

  // Permanent URL Pill Box
  cursorY -= 24 * scale;
  page.drawRectangle({
    x: pad + 18 * scale,
    y: cursorY - 6 * scale,
    width: width - (pad + 18 * scale) * 2,
    height: 22 * scale,
    color: emeraldTint,
    borderColor: emerald,
    borderWidth: 0.75,
  });
  page.drawText(qrUrl.slice(0, 62), {
    x: pad + 26 * scale,
    y: cursorY + 2 * scale,
    size: 8.8 * scale,
    font: fontMono,
    color: emerald,
  });

  // Bottom Form 20/21 + Pharmacist Footer Strip
  const footerStripH = 74 * scale;
  page.drawRectangle({
    x: pad + 1,
    y: pad + 1,
    width: width - pad * 2 - 2,
    height: footerStripH,
    color: softBg,
    borderColor: rgb(0.9, 0.89, 0.88),
    borderWidth: 0.75,
  });

  let fY = pad + footerStripH - 16 * scale;
  page.drawText("DRUG LICENCES & REGISTERED PHARMACIST", {
    x: pad + 18 * scale,
    y: fY,
    size: 7.2 * scale,
    font: fontBold,
    color: muted,
  });
  fY -= 13 * scale;
  for (const lic of licences.slice(0, 2)) {
    page.drawText(
      `${lic.form_type.replace("_", " ").toUpperCase()}: ${lic.licence_number} (valid till ${formatDateShort(lic.expiry_date)})`,
      {
        x: pad + 18 * scale,
        y: fY,
        size: 8.5 * scale,
        font: fontMono,
        color: ink,
      }
    );
    fY -= 12 * scale;
  }

  if (on_duty_pharmacist) {
    page.drawText(
      `${on_duty_pharmacist.full_name} (${on_duty_pharmacist.qualification})  |  UPSPC: ${on_duty_pharmacist.upspc_reg_no}`,
      {
        x: pad + 18 * scale,
        y: fY,
        size: 8.1 * scale,
        font: fontBold,
        color: ink,
      }
    );
    fY -= 12 * scale;
  }

  page.drawText(
    "RxRegister UP  |  Zero Login Required  |  PvPI ADR Helpline: 1800-180-3024",
    {
      x: pad + 18 * scale,
      y: pad + 7 * scale,
      size: 6.8 * scale,
      font: fontReg,
      color: muted,
    }
  );

  const pdfBytes = await pdfDoc.save();
  const safeName = tenant.slug.replace(/[^a-z0-9-]/gi, "");

  return new NextResponse(Buffer.from(pdfBytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="rxregister-standee-${safeName}-${sizeParam.toLowerCase()}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
