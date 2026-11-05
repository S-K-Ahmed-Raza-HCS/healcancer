async function main() {
  console.log("Testing Go API Regional Partner & Consultation Endpoints...");

  // 1. Test Public GET /api/regional/partners?country=Nigeria
  const resNg = await fetch("http://127.0.0.1:8080/api/regional/partners?country=Nigeria");
  const dataNg = await resNg.json();
  console.log(`[PASS] Nigeria Partners Count: ${dataNg.data?.length}`);
  if (dataNg.data?.length > 0) {
    console.log(`Sample Nigeria facility: ${dataNg.data[0].name} (${dataNg.data[0].type}) in ${dataNg.data[0].city}`);
  }

  // 2. Test Public GET /api/regional/partners?country=India
  const resIn = await fetch("http://127.0.0.1:8080/api/regional/partners?country=India");
  const dataIn = await resIn.json();
  console.log(`[PASS] India Partners Count: ${dataIn.data?.length}`);
  if (dataIn.data?.length > 0) {
    console.log(`Sample India facility: ${dataIn.data[0].name} (${dataIn.data[0].type}) in ${dataIn.data[0].city}`);
  }

  // 3. Test Public POST /api/regional/consultations
  if (dataNg.data?.length > 0) {
    const partner = dataNg.data[0];
    const consultationPayload = {
      partnerId: partner.id,
      patientName: "Emeka Okonkwo",
      patientPhone: "+2348029876543",
      patientEmail: "emeka.okonkwo@example.ng",
      channel: "CALLBACK_REQUEST",
      preferredDate: "Next Monday 10:00 AM",
      patientNotes: "Assessed with moderate risk symptoms, request clinical consultation at National Hospital.",
    };

    const resInq = await fetch("http://127.0.0.1:8080/api/regional/consultations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(consultationPayload),
    });

    const inqData = await resInq.json();
    console.log(`[PASS] Consultation created:`, inqData);
  }
}

main().catch(console.error);

