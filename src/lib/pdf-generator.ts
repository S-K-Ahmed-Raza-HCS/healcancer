import puppeteer from "puppeteer";

export async function generatePrescriptionPDFBuffer(html: string): Promise<Buffer> {
  const browser = await puppeteer.launch({
    headless: true,
  });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "networkidle0" });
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
  await browser.close();
  return Buffer.from(pdfBuffer);
}

export function getPrescriptionHTML(data: {
  doctorName: string;
  qualification: string;
  patientName: string;
  age: number;
  gender: string;
  phone: string;
  bucket: string;
  tests: any[];
  notes?: string;
  logoUrl?: string;
}) {
  const testsList = data.tests
    .map(
      (test, i) => `
    <div style="margin-bottom: 10px; border-bottom: 1px solid #f1f5f9; padding-bottom: 5px;">
      <div style="font-weight: bold; font-size: 13px; color: #0f172a;">${i + 1}. ${test.name.toUpperCase()}</div>
      <div style="font-size: 11px; color: #64748b;">${test.description}</div>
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
        body { font-family: 'Helvetica', 'Arial', sans-serif; padding: 0; margin: 0; color: #1e293b; }
        .page { width: 210mm; min-height: 297mm; padding: 20mm; margin: auto; background: white; box-sizing: border-box; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; border-bottom: 2px solid #0f172a; padding-bottom: 20px; }
        .logo-section { display: flex; align-items: center; gap: 15px; }
        .logo { width: 60px; height: 60px; border-radius: 12px; }
        .hospital-name { font-size: 24px; font-weight: 900; color: #0f172a; margin: 0; }
        .hospital-sub { font-size: 10px; font-weight: bold; color: #64748b; margin: 0; letter-spacing: 2px; }
        .doctor-info { text-align: right; }
        .doctor-name { font-size: 18px; font-weight: bold; margin: 0; }
        .doctor-qual { font-size: 11px; font-weight: bold; color: #475569; margin: 0; }
        .patient-section { background: #f8fafc; padding: 20px; border-radius: 12px; margin-bottom: 30px; display: flex; gap: 20px; position: relative; }
        .patient-data { flex: 1; }
        .label { font-size: 9px; font-weight: 900; color: #94a3b8; text-transform: uppercase; margin-bottom: 2px; }
        .value { font-size: 13px; font-weight: bold; border-bottom: 1px solid #e2e8f0; margin-bottom: 10px; padding-bottom: 2px; }
        .rx-symbol { font-size: 40px; font-style: italic; font-weight: 900; margin-top: 20px; border-bottom: 2px solid #0f172a; }
        .content { margin-top: 30px; min-height: 500px; }
        .section-title { font-size: 12px; font-weight: 900; background: #0f172a; color: white; display: inline-block; padding: 4px 12px; border-radius: 4px; margin-bottom: 15px; }
        .footer { margin-top: 50px; border-top: 1px solid #f1f5f9; padding-top: 20px; display: flex; justify-content: space-between; font-size: 10px; color: #64748b; }
        .signature { text-align: center; width: 150px; }
        .sig-line { border-bottom: 1px dashed #0f172a; margin-bottom: 5px; height: 40px; }
      </style>
    </head>
    <body>
      <div class="page">
        <div class="header">
          <div class="logo-section">
            <img src="${data.logoUrl || "https://res.cloudinary.com/sksarfaraz/image/upload/v1/images/Heal_Cancer_Support_logo"}" class="logo" />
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
          <div class="patient-data">
            <div class="label">Patient Name</div>
            <div class="value">${data.patientName}</div>
            <div style="display: flex; gap: 20px;">
              <div style="flex: 1;">
                <div class="label">Age / Gender</div>
                <div class="value">${data.age} / ${data.gender}</div>
              </div>
              <div style="flex: 1;">
                <div class="label">Contact</div>
                <div class="value">${data.phone}</div>
              </div>
            </div>
          </div>
          <div style="flex: 1;">
            <div class="label">Triage Assessment</div>
            <div class="value">${data.bucket} Risk</div>
            <div style="font-size: 10px; color: #64748b; font-style: italic;">* Verified by medical staff.</div>
          </div>
        </div>

        <div class="rx-symbol">Rx</div>

        <div class="content">
          <div class="section-title">DIAGNOSTIC RECOMMENDATIONS</div>
          ${testsList}
          
          ${
            data.notes
              ? `
            <div style="margin-top: 30px;">
              <div class="section-title">CLINICAL NOTES</div>
              <p style="font-size: 12px; line-height: 1.5;">${data.notes}</p>
            </div>
          `
              : ""
          }
        </div>

        <div class="footer">
          <div>
            123 Medical Dr, Clinical Heights, NY<br/>
            +1 (555) 000-1234 | central@healcancer.com
          </div>
          <div class="signature">
            <div class="sig-line"></div>
            <div style="font-weight: bold; color: #0f172a;">Dr. ${data.doctorName}</div>
            <div style="font-size: 8px;">(Digital Signature)</div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
}
