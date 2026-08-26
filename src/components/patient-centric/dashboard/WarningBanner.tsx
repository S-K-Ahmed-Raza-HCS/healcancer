export default function WarningBanner({ userName }: { userName: string }) {
  // Use the first name for the personal touch
  const firstName = userName.split(' ')[0] || "the patient";
  
  return (
    <div className="redflag-banner">
      <div className="redflag-icon">!</div>
      <div className="redflag-text">
        <b>Please read before you rely on this dashboard.</b> Everything below is only as accurate as what your family reports on WhatsApp each day — it is a pattern-tracking tool, not a diagnosis, a lab test, or a substitute for your oncologist's advice. If {firstName} has severe pain, breathlessness, high fever, or anything that feels like an emergency, message us on WhatsApp right away or go to the hospital directly — please don't wait for this page to update.
      </div>
    </div>
  );
}
