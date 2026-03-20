# API: Patient Dashboard Integration

This document defines the backend endpoints and data structures required for the Patient Dashboard.

## Dashboard Overview API
- **Endpoint**: `/api/patient/dashboard`
- **Method**: `GET`
- **Output**:
    ```json
    {
      "nextStep": "Consult Oncologist",
      "nextCost": 5000,
      "nextMedicine": "Paracetamol 500mg",
      "intelligencePanel": {
        "appointment": { "value": "2024-03-25", "priority": "high" },
        "refill": { "value": "Next Refill in 3 Days", "priority": "high" },
        "test": { "value": "CBC Blood Test Due", "priority": "high" },
        "reminders": ["Take medicine at 9 AM"],
        "cost": { "value": "₹6,200", "priority": "medium" },
        "urgent": { "value": "Missed Medication Alert", "priority": "critical" }
      },
      "recentReports": [...],
      "journeyTimeline": [...]
    }
    ```

## Journey API
- **Endpoint**: `/api/patient/journey`
- **Method**: `GET`
- **Description**: Returns all clinical events (prescriptions, assessments, reports) in chronological order.

## Reports API
- **Endpoint**: `/api/patient/history`
- **Method**: `GET`
- **Description**: Fetches all uploaded documents for the authenticated patient.

## Support API
- **Endpoint**: `/api/patient/contact`
- **Method**: `POST`
- **Description**: Routes support queries to the assigned nurse or doctor.
