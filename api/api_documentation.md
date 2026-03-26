# CareLoom Mobile API Documentation (v0.1.0)

This documentation provides the technical details for all **21 endpoints** (17 existing + 4 new) specifically designed for the Mobile App User.

## **Base URL**
`http://localhost:3000/api`

---

## **1. Authentication Module**

### **POST** `/auth/signup`
- **Desc**: Register a new patient and create a default profile.
- **Request**: `{ "email", "password", "firstName", "lastName" }`

### **POST** `/auth/login`
- **Desc**: Authenticate patient and retrieve JWT session.

### **POST** `/auth/consent`
- **Desc**: Record HIPAA/Regulatory consent.

### **POST** `/auth/reset-password` [NEW]
- **Desc**: Create a password reset request.
- **Request**: `{ "email", "patientId" }`
- **Logic**: Inserts a record into the `password_resets` table with a secure token.

---

## **2. Onboarding & Profile**

### **POST** `/onboarding/history`
- **Desc**: Update patient medical history.
- **Constraints**: Uses Snake_Case columns (`patient_id`, `date_of_birth`).

### **GET** `/onboarding/profile/:patientId`
- **Desc**: Retrieve the full patient profile.

### **POST** `/onboarding/devices`
- **Desc**: Pair a medical device.

---

## **3. Vitals & Monitoring**

### **POST** `/vitals/log`
- **Desc**: Log a new vital reading.
- **Alert Engine**: If `vitalType` is 'Blood Pressure' and `value > 140`, automatically inserts into `vitals_alerts`.
- **Partitioning**: Includes `recorded_at` to ensure PostgreSQL routes data to the correct partition.

### **GET** `/vitals/history/:patientId`
- **Desc**: Get historical readings.

### **GET** `/vitals/stats/:patientId` [NEW]
- **Desc**: Weekly trends for graphs.
- **Logic**: Aggregates average values for the last 7 days.

---

## **4. Medication Adherence**

### **POST** `/medication/schedule`
- **Desc**: Set up a medication schedule.

### **POST** `/medication/dose`
- **Desc**: Confirm taken/missed dose.

### **GET** `/medication/adherence/:patientId`
- **Desc**: Calculate % adherence score.
- **Logic**: Compares `medication_logs` (actual) vs `medication_schedules` (expected).

---

## **5. Care Plan & Check-ins**

### **GET** `/careplan/:patientId`
- **Desc**: Fetch daily tasks from `patient_program_tasks`.

### **POST** `/careplan/checkin`
- **Desc**: Submit daily health questionnaire.

---

## **6. Messaging & Documents**

### **GET** `/messages/history/:patientId` [NEW]
- **Desc**: Fetch chat history from `clinical_messages`.

### **POST** `/documents/upload` [NEW]
- **Desc**: Upload patient prescription metadata to `documents` table.

---

## **7. Dashboard**

### **GET** `/dashboard/:patientId`
- **Desc**: Unified home screen summary.

---

## **8. Database Mappings & RLS**

- **RLS**: Every query is strictly filtered by `patient_id` (representing the session user id).
- **Format**: All database columns use `snake_case`.

| API Module | Native Table Name |
| :--- | :--- |
| **Auth** | `patients`, `password_resets`, `consent_logs` |
| **Vitals** | `vitals_readings` (Partitioned), `vitals_alerts` |
| **Meds** | `medication_schedules`, `medication_logs` |
| **Messaging**| `clinical_messages` |
| **Documents**| `documents` |
