import puppeteer from "puppeteer";
import { readFile } from "node:fs/promises";
import path from "node:path";

export async function getPublicAssetDataUri(publicRelativePath: string): Promise<string> {
  const diskPath = path.join(process.cwd(), "public", publicRelativePath.replace(/^\/+/, ""));
  const body = await readFile(diskPath);
  const ext = path.extname(diskPath).toLowerCase();
  const mime =
    ext === ".png"
      ? "image/png"
      : ext === ".jpg" || ext === ".jpeg"
        ? "image/jpeg"
        : ext === ".svg"
          ? "image/svg+xml"
          : "application/octet-stream";
  return `data:${mime};base64,${body.toString("base64")}`;
}

export async function generatePrescriptionPDFBuffer(html: string): Promise<Buffer> {
  let browser: Awaited<ReturnType<typeof puppeteer.launch>> | null = null;
  try {
    browser = await puppeteer.launch({
      headless: true,
      // Safer defaults across dev/prod environments (incl. Windows/CI/containers).
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
      ],
    });

    const page = await browser.newPage();
    page.setDefaultNavigationTimeout(30_000);
    page.setDefaultTimeout(30_000);

    // Ensure local assets like `/images/...` resolve in `page.setContent()` rendering.
    await page.setRequestInterception(true);
    page.on("request", async (req) => {
      try {
        const url = req.url();
        if (url.startsWith("file://") || url.startsWith("data:")) {
          return req.continue();
        }
        // Handle root-relative local asset requests from the HTML (e.g. /images/logo.png)
        if (url.startsWith("http://localhost/") || url.startsWith("https://localhost/")) {
          const assetPath = new URL(url).pathname;
          const diskPath = path.join(process.cwd(), "public", assetPath.replace(/^\/+/, ""));
          const body = await readFile(diskPath);
          const ext = path.extname(diskPath).toLowerCase();
          const contentType =
            ext === ".png"
              ? "image/png"
              : ext === ".jpg" || ext === ".jpeg"
                ? "image/jpeg"
                : ext === ".svg"
                  ? "image/svg+xml"
                  : "application/octet-stream";
          return req.respond({ status: 200, contentType, body });
        }
        return req.continue();
      } catch {
        return req.abort();
      }
    });

    // Avoid brittle `networkidle0` which can hang on remote assets (e.g. logo).
    // Provide a dummy base URL so root-relative paths become absolute requests.
    await page.setContent(html, {
      waitUntil: "domcontentloaded",
      timeout: 30_000,
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore - Puppeteer supports `url` option though types may vary.
      url: "http://localhost/",
    });

    // Best-effort settle: don't fail the whole PDF just because some asset stalls.
    try {
      // Not available on very old Puppeteer, but is in modern versions.
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      await page.waitForNetworkIdle({ idleTime: 500, timeout: 5_000 });
    } catch {
      // ignore
    }

    // Ensure fonts are ready when supported.
    try {
      await page.evaluate(async () => {
        // @ts-ignore
        if (document?.fonts?.ready) {
          // @ts-ignore
          await document.fonts.ready;
        }
      });
    } catch {
      // ignore
    }

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: {
        top: "10mm",
        bottom: "10mm",
        left: "10mm",
        right: "10mm",
      },
    });

    return Buffer.from(pdfBuffer);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    throw new Error(`Failed to render prescription PDF: ${message}`);
  } finally {
    if (browser) {
      try {
        await browser.close();
      } catch {
        // ignore
      }
    }
  }
}

export function getPrescriptionHTML(data: {
  doctorName: string;
  qualification: string;
  patientName: string;
  age: number;
  gender: string;
  phone?: string;
  bucket: string;
  score?: number;
  reasons?: string[];
  tests: any[];
  notes?: string;
  logoUrl?: string;
}) {
  const testsList = data.tests
    .map(
      (test, i) => `
    <div style="margin-bottom: 8px; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px; display: flex; gap: 12px;">
      <div style="font-size: 11px; font-weight: 900; color: #cbd5e1; margin-top: 2px;">${(i + 1).toString().padStart(2, '0')}</div>
      <div style="flex: 1;">
        <div style="font-weight: 800; font-size: 12px; color: #0f172a; text-transform: uppercase; letter-spacing: -0.01em;">${test.name}</div>
        <div style="font-size: 10px; color: #64748b; margin-top: 2px; line-height: 1.4;">${test.description}</div>
      </div>
    </div>
  `
    )
    .join("");

  const reasonsList = (data.reasons || [])
    .map(
      (r) => `
    <div class="reason-item">
      <div class="reason-dot"></div>
      <div class="reason-text">${r}</div>
    </div>
  `
    )
    .join("");

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <style>
        @page { margin: 0; size: A4; }
        body { 
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"; 
          padding: 0; 
          margin: 0; 
          color: #1e293b; 
          background: #f1f5f9; 
          -webkit-print-color-adjust: exact;
        }
        .page { 
          width: 210mm; 
          height: 297mm; 
          padding: 15mm; 
          margin: auto; 
          background: white; 
          box-sizing: border-box; 
          display: flex; 
          flex-direction: column; 
          position: relative;
        }
        .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; border-bottom: 2px solid #0f172a; padding-bottom: 10px; }
        .logo-section { display: flex; align-items: center; gap: 10px; }
        .logo { width: 45px; height: 45px; border-radius: 12px; }
        .hospital-name { font-size: 18px; font-weight: 900; color: #0f172a; margin: 0; letter-spacing: -0.02em; }
        .hospital-sub { font-size: 8px; font-weight: 800; color: #64748b; margin: 0; letter-spacing: 0.15em; text-transform: uppercase; }
        .doctor-info { text-align: right; }
        .doctor-name { font-size: 14px; font-weight: 900; margin: 0; color: #0f172a; }
        .doctor-qual { font-size: 9px; font-weight: 800; color: #475569; margin: 0; text-transform: uppercase; }
        .patient-section { background: #f8fafc; padding: 12px; border-radius: 10px; border: 1px solid #f1f5f9; margin-bottom: 15px; display: grid; grid-template-columns: 1fr 3fr; gap: 20px; position: relative; overflow: hidden; }
        .clinical-badge { position: absolute; top: 0; right: 0; background: #0f172a; color: white; padding: 3px 8px; font-size: 7px; font-weight: 900; text-transform: uppercase; border-bottom-left-radius: 6px; }
        .label { font-size: 7px; font-weight: 900; color: #94a3b8; text-transform: uppercase; margin-bottom: 2px; letter-spacing: 0.05em; }
        .value { font-size: 11px; font-weight: 800; color: #0f172a; border-bottom: 1px solid #e2e8f0; margin-bottom: 8px; padding-bottom: 1px; }
        .bucket-badge { background: #0f172a; color: white; padding: 1px 5px; border-radius: 3px; font-size: 7px; font-weight: 900; text-transform: uppercase; }
        .rx-symbol { font-size: 24px; font-style: italic; font-weight: 900; margin-top: 5px; margin-bottom: 15px; display: flex; align-items: center; gap: 10px; }
        .rx-line { flex: 1; height: 2px; background: #0f172a; }
        .content { flex: 1; min-height: 0; }
        .section-header { font-size: 9px; font-weight: 900; color: #0f172a; display: flex; align-items: center; gap: 6px; margin-bottom: 10px; }
        .section-header::before { content: ''; width: 3px; height: 14px; background: #0f172a; }
        .reasons-grid { column-count: 3; column-gap: 8px; margin-top: 4px; }
        .reason-item { break-inside: avoid; display: flex; align-items: start; gap: 4px; margin-bottom: 3px; }
        .reason-dot { width: 2px; height: 2px; border-radius: 50%; background: #0f172a; margin-top: 4px; shrink: 0; }
        .reason-text { font-size: 7.5px; font-weight: bold; color: #475569; line-height: 1.2; text-transform: uppercase; font-style: italic; }
        .footer { margin-top: 10px; border-top: 1px solid #f1f5f9; padding-top: 8px; display: flex; justify-content: space-between; align-items: flex-end; }
        .footer-info { font-size: 8px; color: #64748b; font-weight: 600; line-height: 1.4; }
        .signature { text-align: center; width: 140px; }
        .sig-line { border-bottom: 2px dotted #0f172a; margin-bottom: 4px; height: 25px; }
        .sig-name { font-size: 8px; font-weight: 900; text-transform: uppercase; color: #0f172a; }
        .sig-sub { font-size: 7px; color: #94a3b8; font-weight: 700; }
      </style>
    </head>
    <body>
      <div class="page">
        <div class="header">
          <div class="logo-section">
            <img src="${data.logoUrl || ""}" class="logo" />
            <div>
              <h1 class="hospital-name">HEAL CANCER</h1>
              <p class="hospital-sub">ADVANCED ONCOLOGY CENTER</p>
            </div>
          </div>
          <div class="doctor-info">
            <h2 class="doctor-name">Dr. ${data.doctorName}</h2>
            <p class="doctor-qual">${data.qualification}</p>
          </div>
        </div>

        <div class="patient-section">
          <div class="clinical-badge">Clinical Summary</div>
          <div>
            <div class="label">Patient</div>
            <div class="value">${data.patientName} ${data.phone ? `<span style="font-size: 9px; color: #64748b; font-weight: normal; margin-left: 5px;">(${data.phone})</span>` : ""}</div>
            <div class="label">Age / Gender</div>
            <div class="value">${data.age} / ${data.gender}</div>
          </div>
          <div>
            <div class="label">Clinical Justification & Triage</div>
            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 5px;">
               <span class="bucket-badge">${data.bucket} RISK</span>
               <span style="font-size: 8px; color: #94a3b8; font-weight: bold; font-style: italic;">Score: ${data.score || 0}</span>
            </div>
            <div class="reasons-grid">
               ${reasonsList}
            </div>
          </div>
        </div>

        <div class="rx-symbol">
          Rx <div class="rx-line"></div>
        </div>

        <div class="content">
          <div style="position: relative; z-index: 1;">
            <div class="section-header" style="border-bottom: 2px solid #0f172a; padding-bottom: 2px; text-transform: uppercase; letter-spacing: 0.2em; font-size: 8px;">RECOMMENDED DIAGNOSTIC TESTS</div>
            <div style="margin-left: 0;">
              ${testsList}
            </div>
          </div>
          
          ${
            data.notes
              ? `
            <div style="margin-top: 15px;">
              <div class="section-header">CLINICAL NOTES & INSTRUCTIONS</div>
              <div style="font-size: 10px; line-height: 1.4; color: #334155; margin-left: 10px; font-weight: 500;">
                ${data.notes}
              </div>
            </div>
          `
              : ""
          }
        </div>

        <div class="footer">
          <div class="footer-info">
            123 Medical Dr, Clinical Heights, NY<br/>
            +1 (555) 000-1234 | central@healcancer.com
          </div>
          <div class="signature">
            <div class="sig-line"></div>
            <div class="sig-name">Dr. ${data.doctorName}</div>
            <div class="sig-sub">(Digital Signature)</div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
}
