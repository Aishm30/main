
# 📘 Hospital Management System – Backend API Documentation (Updated Aug 2025)
---
## 🔐 Authentication Middleware
**File:** `middlewares/authMiddleware.js`
* **Middleware:** `verifyToken`
* **Description:** Verifies JWT token from `Authorization: Bearer <token>`.
* **Adds:** `req.user = { id, email, role, sessionId }`.
* **Failure Response:** `{ code: 0, message: 'Token missing or invalid' }`.
---
## 🧾 Auth Routes ## 🔐 Authentication & Session Routes
**File:** `routes/authRoutes.js`
---
### `GET /verify-session`
* Verifies if the provided JWT token and session are valid.
* **Protected:** ✅
* **Headers:**
  ```
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6...
  ```
* **Returns:**
  ```json
  { "valid": true }
  ```
* **Failure Response:**
  ```json
  { "valid": false, "message": "Session invalid or expired" }
  ```
---
### `POST /register`
* Registers a new user/admin.
* **Protected:** ❌
* **Body:**
  ```json
  {
    "firstName": "John",
    "lastName": "Smith",
    "email": "john.smith@example.com",
    "mobileNo": 9876543210,
    "password": "Pass@123",
    "role": "Admin",
    "CreatedBy": "64b0c2f2e1a3b9..."
  }
  ```
* **Failure Response:**
  ```json
  { "code": 400, "message": "All fields are required" }
  ```
---
### `POST /login`
* Authenticates user and creates a login session.
* **Protected:** ❌
* **Body:**
  ```json
  {
    "email": "john.smith@example.com",
    "password": "Pass@123"
  }
  ```
* **Returns:**
  ```json
  {
    "code": 200,
    "message": "Login successful",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
    "sessionId": "64b0c3a1e1a3b9...",
    "user": {
      "_id": "64b0c2f2e1a3b9...",
      "firstName": "John",
      "lastName": "Smith",
      "email": "john.smith@example.com",
      "mobileNo": 9876543210,
      "role": "Admin",
      "active": true
    },
    "remainingDays": 15
  }
  ```
---
### `GET /allUsers`
* Fetches all registered users.
* **Protected:** ✅
* **Headers:**
  ```
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6...
  ```
* **Returns:**
  ```json
  [
    {
      "_id": "64b0c2f2e1a3b9...",
      "firstName": "John",
      "lastName": "Smith",
      "email": "john.smith@example.com",
      "mobileNo": 9876543210,
      "role": "Admin",
      "active": true
    }
  ]
  ```
---
### `DELETE /delete/:id`
* Deletes a user by their MongoDB `_id`.
* **Protected:** ✅
* **Headers:**
  ```
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6...
  ```
* **Example URL:**
  ```
  DELETE /delete/64b0c2f2e1a3b9...
  ```
* **Failure Response:**
  ```json
  { "code": 404, "message": "User not found" }
  ```
---
### `POST /logout`
* Ends a login session.
* **Protected:** ❌ (requires `sessionId`)
* **Body:**
  ```json
  {
    "sessionId": "64b0c3a1e1a3b9...",
    "status": "logged_out"
  }
  ```
* **Failure Responses:**
  ```json
  { "message": "Session ID is required" }
  ```
  ```json
  { "message": "Session not found" }
  ```
---
**File:** `routes/authRT.js`
### `POST /register`
* Registers a new user (Admin, Doctor, Staff).
* **Body:** `{ firstName, lastName, email, mobileNo, role, password }`
* **Validations:** All fields required except `lastName`.
* **Auto-Generated:**
  * `password` → hashed before saving
  * `CreatedBy` default = null
  * `active: true` by default
* **Failure:** Email already exists.

### `POST /login`
* Logs in a user and generates JWT + session.
* **Body:** `{ email, password }`
* **Failure:**
  * Invalid credentials
  * Account inactive
  * Subscription expired

### `GET /verify-session`
* Checks if token is still valid.

### `GET /allUsers`
* Returns all registered users.
* **Protected:** ✅

### `DELETE /delete/:id`
* Deletes a user by ID.
* **Protected:** ✅

### `POST /logout`
* Ends user session.
---
## 📅 Appointment Routes **File:** `routes/appointmentRT.js`

### `POST /createAppointment`
* **Purpose:** Creates a new appointment; optionally registers patient if `registerPatient=true`.
* **Protected:** ✅
* **Body Example:**
```json
{
  "name": "Michael Scott",
  "mobile": "9876512345",
  "age": 45,
  "gender": "Male",
  "department": "Cardiology",
  "doctor": "Dr. Emily Watson",
  "appointmentDate": "2025-08-15",
  "reason": "Chest pain and shortness of breath",
  "consultationFee": 500,
  "registerPatient": true,
  "bloodGroup": "B+",
  "appointmentType": "First Visit"
}
```
* **Auto-Generated Fields:** `appointmentID: apptYYMMDD###`, `tokenNum: TK###`, `patientID` (if patient registered).
* **Success (201):**
```json
{
  "message": "Appointment created successfully",
  "appointment": {
    "appointmentID": "appt250815001",
    "tokenNum": "TK001",
    "name": "Michael Scott",
    "mobile": "9876512345",
    "age": 45,
    "gender": "Male",
    "department": "Cardiology",
    "doctor": "Dr. Emily Watson",
    "appointmentDate": "2025-08-15",
    "reason": "Chest pain and shortness of breath",
    "consultationFee": 500,
    "appointmentType": "First Visit",
    "status": "Scheduled"
  },
  "patient": {
    "patientID": "PAT250815001",
    "name": "Michael Scott",
    "bloodGroup": "B+"
  }
}
```
* **Failure (400/409):**
```json
{ "message": "Missing required fields or token capacity reached" }
```
---
### `GET /getTodayAppointments`
* **Purpose:** Fetch today's appointments or appointments by date range (`from`, `to`).
* **Protected:** ✅
* **Query Example:** `/getTodayAppointments?from=2025-08-15&to=2025-08-15`
* **Success (200):**
```json
[
  {
    "appointmentID": "appt250815001",
    "tokenNum": "TK001",
    "name": "Michael Scott",
    "mobile": "9876512345",
    "department": "Cardiology",
    "doctor": "Dr. Emily Watson",
    "appointmentDate": "2025-08-15",
    "status": "Pending"
  }
]
```
---
### `GET /getAllAppointments`
* **Purpose:** Fetch all appointments. Filter by status: `Pending`, `Assigned`, `Closed`.
* **Protected:** ✅
* **Success (200):**
```json
[
  { "appointmentID": "appt250815001", "status": "Pending" },
  { "appointmentID": "appt250815002", "status": "Assigned" }
]
```
---
### `GET /getAppointment/:appointmentId`
* **Purpose:** Fetch single appointment details by ID.
* **Protected:** ✅
* **Example URL:** `/getAppointment/appt250815001`
* **Success (200):**
```json
{
  "appointmentID": "appt250815001",
  "name": "Michael Scott",
  "mobile": "9876512345",
  "department": "Cardiology",
  "doctor": "Dr. Emily Watson",
  "appointmentDate": "2025-08-15",
  "tokenNum": "TK001",
  "status": "Pending"
}
```
* **Failure (404):**
```json
{ "message": "Appointment not found" }
```
---
### `PUT /assignToDoctor/:appointmentId`
* **Purpose:** Assign an appointment to a doctor.
* **Protected:** ✅
* **Body Example:**
```json
{ "doctor": "Dr. Emily Watson" }
```
* **Success (200):**
```json
{ "message": "Appointment assigned to doctor successfully" }
```
* **Failure (404):**
```json
{ "message": "Appointment not found" }
```
---
### `GET /doctorAppointment`
* **Purpose:** Returns a doctor’s appointments for a given day.
* **Protected:** ✅
* **Query Example:** `/doctorAppointment?doctor=Dr.%20Emily%20Watson&date=2025-08-15`
* **Success (200):**
```json
[
  { "appointmentID": "appt250815001", "tokenNum": "TK001", "status": "Assigned" }
]
```
---
### `GET /monthlyAppointments`
* **Purpose:** Returns monthly stats for a doctor.
* **Protected:** ✅
* **Query Example:** `/monthlyAppointments?doctorId=66b1d3a0a9e12b0077c0d001&month=2025-08`
* **Success (200):**
```json
{ "doctorId": "66b1d3a0a9e12b0077c0d001", "month": "2025-08", "totalAppointments": 42 }
```
---
### `GET /doctorAppointmentsHistory`
* **Purpose:** Fetch a doctor’s past appointments in a date range.
* **Protected:** ✅
* **Query Example:** `/doctorAppointmentsHistory?doctorId=66b1d3a0a9e12b0077c0d001&from=2025-07-01&to=2025-07-31`
* **Success (200):**
```json
[ { "appointmentID": "appt250715010", "status": "Closed" } ]
```
---
### `PUT /closeAppointment/:id`
* **Purpose:** Close appointment and add closure reason.
* **Protected:** ✅
* **Body Example:**
```json
{ "closeReason": "Consultation completed and prescription given" }
```
* **Success (200):**
```json
{ "message": "Appointment closed successfully" }
```
---
### `DELETE /permanentDelete/:id`
* **Purpose:** Permanently delete appointment by ID.
* **Protected:** ✅
* **Success (200):**
```json
{ "message": "Appointment permanently deleted" }
```
---
### `DELETE /deleteAllAppointments`
* **Purpose:** Remove all appointments (admin only).
* **Protected:** ✅
* **Success (200):**
```json
{ "message": "All appointments deleted successfully", "deletedCount": 128 }
```
---
### `GET /generateTodayAppointmentsPdf`
* **Purpose:** Generate PDF report for today’s appointments.
* **Protected:** ✅
* **Success (200):**
```json
{ "pdfUrl": "/downloads/reports/today-appointments-2025-08-15.pdf" }
```
---

### `GET /generateDoctorAppointmentsPdf`
* **Purpose:** Generate PDF for doctor’s appointments on a date.
* **Protected:** ✅
* **Query Example:** `/generateDoctorAppointmentsPdf?doctorId=66b1d3a0a9e12b0077c0d001&date=2025-08-15`
* **Success (200):**
```json
{ "pdfUrl": "/downloads/reports/doctor-EmilyWatson-2025-08-15.pdf" }
```
---
### `GET /generateAppointmentPdf/:appointmentID`
* **Purpose:** Generate PDF slip for an individual appointment.
* **Protected:** ✅
* **Example URL:** `/generateAppointmentPdf/appt250815001`
* **Success (200):**
```json
{ "pdfUrl": "/downloads/slips/appt250815001.pdf" }
```
---

## 💊 Consultation Routes **File:** `routes/consultationRT.js`
---
### `POST /addConsultation`
* **Purpose:** Add a new consultation record for a patient.
* **Protected:** ✅
* **Body Example:**
```json
{
  "patientID": "PAT250815001",
  "doctorID": "66b1d3a0a9e12b0077c0d001",
  "appointmentID": "appt250815001",
  "consultationDate": "2025-08-15",
  "symptoms": "Chest pain and shortness of breath",
  "diagnosis": "Mild angina",
  "prescription": [
    { "medication": "Aspirin", "dosage": "75mg", "frequency": "Once daily" },
    { "medication": "Atorvastatin", "dosage": "10mg", "frequency": "Once daily" }
  ],
  "notes": "Patient advised lifestyle modifications",
  "followUpDate": "2025-08-22"
}
```
* **Success (201):**
```json
{
  "message": "Consultation added successfully",
  "consultation": {
    "consultationID": "CONS250815001",
    "patientID": "PAT250815001",
    "doctorID": "66b1d3a0a9e12b0077c0d001",
    "appointmentID": "appt250815001",
    "consultationDate": "2025-08-15",
    "symptoms": "Chest pain and shortness of breath",
    "diagnosis": "Mild angina",
    "prescription": [
      { "medication": "Aspirin", "dosage": "75mg", "frequency": "Once daily" },
      { "medication": "Atorvastatin", "dosage": "10mg", "frequency": "Once daily" }
    ],
    "notes": "Patient advised lifestyle modifications",
    "followUpDate": "2025-08-22"
  }
}
```
* **Failure (400):**
```json
{ "message": "Missing required fields or invalid patient/doctor ID" }
```
---
### `GET /getConsultation/:consultationID`
* **Purpose:** Fetch details of a specific consultation.
* **Protected:** ✅
* **Example URL:** `/getConsultation/CONS250815001`
* **Success (200):**
```json
{
  "consultationID": "CONS250815001",
  "patientID": "PAT250815001",
  "doctorID": "66b1d3a0a9e12b0077c0d001",
  "appointmentID": "appt250815001",
  "consultationDate": "2025-08-15",
  "symptoms": "Chest pain and shortness of breath",
  "diagnosis": "Mild angina",
  "prescription": [
    { "medication": "Aspirin", "dosage": "75mg", "frequency": "Once daily" },
    { "medication": "Atorvastatin", "dosage": "10mg", "frequency": "Once daily" }
  ],
  "notes": "Patient advised lifestyle modifications",
  "followUpDate": "2025-08-22"
}
```
* **Failure (404):**
```json
{ "message": "Consultation not found" }
```
---

### `GET /getAllConsultations`
* **Purpose:** Fetch all consultations.
* **Protected:** ✅
* **Success (200):**
```json
[
  {
    "consultationID": "CONS250815001",
    "patientID": "PAT250815001",
    "doctorID": "66b1d3a0a9e12b0077c0d001",
    "consultationDate": "2025-08-15",
    "diagnosis": "Mild angina"
  }
]
```
---
### `GET /getDoctorConsultations`
* **Purpose:** Fetch consultations of a specific doctor.
* **Protected:** ✅
* **Query Example:** `/getDoctorConsultations?doctorID=66b1d3a0a9e12b0077c0d001&from=2025-08-01&to=2025-08-15`
* **Success (200):**

```json
[
  { "consultationID": "CONS250815001", "patientID": "PAT250815001", "diagnosis": "Mild angina" }
]
```
---
### `PUT /updateConsultation/:consultationID`
* **Purpose:** Update consultation details (diagnosis, prescription, notes, follow-up).
* **Protected:** ✅
* **Body Example:**
```json
{
  "diagnosis": "Angina improved",
  "prescription": [
    { "medication": "Aspirin", "dosage": "75mg", "frequency": "Once daily" }
  ],
  "notes": "Patient advised to continue exercise",
  "followUpDate": "2025-08-29"
}
```
* **Success (200):**
```json
{ "message": "Consultation updated successfully" }
```
---
### `DELETE /deleteConsultation/:consultationID`
* **Purpose:** Delete a consultation record.
* **Protected:** ✅
* **Success (200):**
```json
{ "message": "Consultation deleted successfully" }
```
* **Failure (404):**
```json
{ "message": "Consultation not found" }
```
---
### `GET /generateConsultationPdf/:consultationID`
* **Purpose:** Generate PDF for a consultation (including prescription and notes).
* **Protected:** ✅
* **Example URL:** `/generateConsultationPdf/CONS250815001`
* **Success (200):**
```json
{ "pdfUrl": "/downloads/consultations/CONS250815001.pdf" }
```
---
## 🏥 Department Routes
**File:** `routes/departmentRT.js`
---
### `POST /addDepartment`
* **Purpose:** Add a new hospital department.
* **Protected:** ✅
* **Body Example:**
```json
{
  "departmentName": "Cardiology"
}
```
* **Auto-Generated:** `isDeleted: false`
* **Success (201):**
```json
{
  "message": "Department added successfully",
  "departmentId": "DEPT1001"
}
```
* **Failure (400):**
```json
{ "message": "Department name is required" }
```
* **Failure (409 - duplicate):**
```json
{ "message": "Department already exists" }
```
---
### `GET /getDepartment`
* **Purpose:** Get all active (non-deleted) departments.
* **Protected:** ✅
* **Success (200):**
```json
[
  {
    "_id": "66b1d3a0a9e12b0077c0d555",
    "departmentName": "Cardiology",
    "isDeleted": false
  },
  {
    "_id": "66b1d3a0a9e12b0077c0d556",
    "departmentName": "Neurology",
    "isDeleted": false
  }
]
```
---
### `PUT /editDepartment/:id`
* **Purpose:** Update an existing department name.
* **Protected:** ✅
* **Body Example:**
```json
{
  "departmentName": "Neurology"
}
```
* **Success (200):**
```json
{ "message": "Department updated successfully" }
```
* **Failure (404):**
```json
{ "message": "Department not found" }
```
---
### `DELETE /deleteDepartment/:id`
* **Purpose:** Soft delete a department (sets `isDeleted: true`).
* **Protected:** ✅
* **Success (200):**
```json
{ "message": "Department deleted successfully" }
```
* **Failure (404):**
```json
{ "message": "Department not found" }
```
---
## 🧪 Diagnosis Routes
**File:** `routes/diagnosisRT.js`
---
### `POST /addDiagnosis`
* **Purpose:** Add a new diagnosis/test.
* **Protected:** ✅
* **Body Example:**
```json
{
  "testNames": "Lipid Profile",
  "description": "Complete cholesterol panel"
}
```
* **Auto-Generated:** `isDeleted: false`
* **Success (201):**
```json
{
  "message": "Diagnosis added successfully",
  "diagnosisId": "DGN1001"
}
```
* **Failure (400):**
```json
{ "message": "Test name is required" }
```
* **Failure (409 - duplicate):**
```json
{ "message": "Diagnosis already exists" }
```
---
### `GET /getDiagnosis`
* **Purpose:** List all active (non-deleted) diagnoses.
* **Protected:** ✅
* **Success (200):**
```json
[
  { "_id": "66b1d3a0...", "testNames": "Lipid Profile", "isDeleted": false },
  { "_id": "66b1d3a0...", "testNames": "ECG", "isDeleted": false }
]
```
---
### `GET /getDiagnosis/:id`
* **Purpose:** Get details of a specific diagnosis by ID.
* **Protected:** ✅
* **Example URL:** `/getDiagnosis/66b1d3a0a9e12b0077c0d555`
* **Success (200):**
```json
{
  "_id": "66b1d3a0a9e12b0077c0d555",
  "testNames": "Lipid Profile",
  "description": "Complete cholesterol panel"
}
```
* **Failure (404):**
```json
{ "message": "Diagnosis not found" }
```
---
### `PUT /editDiagnosis/:id`
* **Purpose:** Update an existing diagnosis.
* **Protected:** ✅
* **Body Example:**
```json
{
  "testNames": "ECG",
  "description": "Electrocardiogram"
}
```
* **Success (200):**
```json
{ "message": "Diagnosis updated successfully" }
```
* **Failure (404):**
```json
{ "message": "Diagnosis not found" }
```
---
### `DELETE /deleteDiagnosis/:id`
* **Purpose:** Soft delete a diagnosis (sets `isDeleted: true`).
* **Protected:** ✅
* **Success (200):**
```json
{ "message": "Diagnosis deleted successfully" }
```
* **Failure (404):**
```json
{ "message": "Diagnosis not found" }
```
---
## ⚙️ Model Notes
**File:** `models/authModel.js`
* Hashes password before save.
* Generates JWT with 1-day expiry.

**File:** `models/appointmentModel.js`
* Auto-generates `appointmentID` & `tokenNum`.

**File:** `models/departmentModel.js`
* Default: `isDeleted: false`.

**File:** `models/diagnosisModel.js`
* Default: `isDeleted: false`.

---
## 💰 **Hospital Expense Routes** (`routes/hospitalExpenseRT.js`)
### **`POST /add`**
**Purpose:** Add a new hospital expense.
**Auth Required:** ✅ (Protected Route)
**Request Body:**
```json
{
  "expenseType": "Pharmacy",
  "customExpense": "Night Duty Allowance",
  "date": "2025-08-12",
  "amount": 1200,
  "description": "Additional staff allowance",
  "IPaddress": "192.168.1.5",
  "file": "receipt.pdf"
}
```
**Validations:**
* `expenseType`, `date`, and `amount` are **mandatory**.
* If `expenseType` is `"Miscellaneous"` **and** `customExpense` is provided → Stored as `"Miscellaneous-CustomValue"`.
**Auto-generated:**
* `createdBy` → from logged-in user.
* `sessionId` → extracted from token.
* File saved to `/uploads/expenses` with **timestamped filename**.
* `isDeleted` defaults to `false`.
**Failure Response:**
```json
{ "message": "expenseType, date, and amount are required" }
```
---
### **`GET /all`**
**Purpose:** Fetch all non-deleted hospital expenses.
**Auth Required:** ✅
**Sorting:** Newest first.
---
### **`GET /by-date`**
**Purpose:** Get expenses within a date range.
**Auth Required:** ✅
**Query Parameters:**
* `from` → Start date (`YYYY-MM-DD`)
* `to` → End date (`YYYY-MM-DD`)
**Response Example:**
```json
{
  "expenses": [ ... ],
  "totalAmount": 3500
}
```
**Failure Response:**
```json
{ "message": "From and To dates are required" }
```
---

### **`GET /getExpense/:id`**
**Purpose:** Fetch single expense by ID.
**Auth Required:** ✅
**Extra:** Adds `fileUrl` with absolute path if a file is uploaded.
**Failure Response:**
```json
{ "message": "Expense not found" }
```
---
### **`PUT /update/:id`**
**Purpose:** Update an expense.
**Auth Required:** ✅
**Request Body:**
```json
{
  "expenseType": "Miscellaneous",
  "customExpense": "Water Supply",
  "date": "2025-08-11",
  "amount": 800,
  "description": "Water tanker bill",
  "file": "new_receipt.pdf"
}
```
**Logic:**
* If `Miscellaneous` + `customExpense` → merged into one field.
* If new file uploaded → replaces old file.
**Failure Response:**
```json
{ "message": "Expense not found" }
```
---
### **`DELETE /delete/:id`**
**Purpose:** Soft delete expense (sets `isDeleted: true`).
**Auth Required:** ✅
**Extra:** Saves `sessionId` of the deleter for audit.
**Failure Response:**

```json
{ "message": "Expense not found" }
```
---
### **`DELETE /deleteAll`**
**Purpose:** Permanently delete all expenses.
**Auth Required:** ✅
**Response:**
```json
{
  "message": "All Expenses deleted successfully",
  "deletedCount": 42
}
```
## 🏥 **Hospital Profile Routes** (`routes/hospitalProfileRT.js`)
### **`POST /ProfileCreate`**
**Purpose:** Create a hospital profile.
**Auth Required:** ✅
**Request Body:**
```json
{
  "hospitalName": "City Hospital",
  "hospitalAddress": "123 Main St, Downtown",
  "hospitalPhone": "044-1234567",
  "hospitalMobile": "9876543210",
  "hospitalEmail": "info@cityhospital.com",
  "tokenCapacity": 50,
  "logo": "hospital_logo.png"
}
```
**Validations:**
* All fields except `logo` are **required**.
* `hospitalPhone` must be **unique**.
**Auto-generated:**
* `createdBy` → from logged-in user.
* `sessionId` → from token.
* `IPaddress` → from request.
* `logo` saved in `/uploads/hospitallogo` with timestamp.
**Failure Responses:**
```json
{ "code": 400, "message": "All fields are required except logo." }
{ "code": 400, "message": "Hospital with this phone number already exists." }
```
---
### **`GET /getprofile`**
**Purpose:** Get the first (only) hospital profile.
**Auth Required:** ✅
**Failure Response:**
```json
{ "code": 404, "message": "Hospital profile not found." }
```
---
### **`PUT /editprofile`**
**Purpose:** Update hospital profile.
**Auth Required:** ✅
**Logic:**
* Updates details and replaces logo only if a new one is uploaded.
* Updates `sessionId`.
**Failure Response:**
```json
{ "code": 404, "message": "Hospital profile not found." }
```
---

### **`POST /sendEmail`**
**Purpose:** Send login credentials to hospital email.
**Auth Required:** ✅
**Logic:**
* Generates random password.
* If hospital admin exists → update password.
* If not → create admin with role `"Admin"`.
* Send credentials using `sendEmail()`.
**Failure Responses:**
```json
{ "code": 401, "message": "Missing session ID." }
{ "code": 400, "message": "Hospital email and name are required." }
```
---
### **`GET /`**
**Purpose:** Get all hospital profiles.
**Auth Required:** ✅ (requires `x-session-id`)
**Failure Responses:**
```json
{ "code": 401, "error": "Missing session ID" }
{ "code": 401, "error": "Invalid or expired session ID" }
```
---
### **`GET /:id`**
**Purpose:** Get hospital profile by ID.
**Auth Required:** ✅ (requires `x-session-id`)
**Failure Responses:**
```json
{ "code": 404, "message": "Hospital profile not found" }
{ "code": 401, "error": "Invalid or expired session ID" }
```
---

### **`PUT /:id`**
**Purpose:** Update hospital profile by ID.
**Auth Required:** ✅ (requires `x-session-id`)
**Failure Response:**

```json
{ "code": 404, "message": "Hospital profile not found" }
```
---
### **`DELETE /deleteAll`**
**Purpose:** Permanently delete all profiles.
**Auth Required:** ✅
**Response:**
```json
{
  "code": 200,
  "message": "All hospital profiles deleted successfully",
  "deletedCount": 5
}
```
---
### **`DELETE /:id`**
**Purpose:** Permanently delete hospital profile by ID.
**Auth Required:** ✅
**Failure Response:**
```json
{ "code": 404, "message": "Hospital profile not found" }
```
---
## 💰 Hospital Expense Routes **File:** `routes/hospitalExpenseRT.js`
---
### `POST /add`
* **Purpose:** Adds a new hospital expense record.
* **Protected:** ✅ (Requires valid authentication token)
#### **Request Body Example:**
```json
{
  "expenseType": "Medicines",
  "date": "2025-08-12",
  "amount": 1500,
  "description": "Purchased antibiotics for ICU",
  "IPaddress": "192.168.1.15"
}
```
#### **Special Logic:**
* `expenseType`, `date`, and `amount` are **mandatory**.
* If `expenseType` is `"Miscellaneous"` **and** `customExpense` is provided, they are merged into a single string like:
  `"Miscellaneous-Oxygen Supply"`
* Uploaded file is stored in `/uploads/expenses` with a timestamped filename.
#### **Auto-Generated Fields:**
* `CreatedBy` → taken from the logged-in user’s ID
* `sessionId` → extracted from authentication token
* `file` → name of the uploaded file if any
#### **Success Response:**
```json
{
  "code": 200,
  "message": "Expense added successfully",
  "expense": {
    "_id": "64fb01bcd45e12c5ff9020b9",
    "expenseType": "Medicines",
    "date": "2025-08-12",
    "amount": 1500,
    "description": "Purchased antibiotics for ICU",
    "file": "expenses_20250812153022.pdf",
    "isDeleted": false
  }
}
```
#### **Failure Response:**
```json
{
  "code": 400,
  "message": "expenseType, date, and amount are required"
}
```
---
### `GET /all`
* **Purpose:** Fetches all active (non-deleted) hospital expenses.
* **Protected:** ✅
* **Returns:** Sorted array of expenses (`createdAt` DESC).
#### **Example Response:**
```json
[
  {
    "_id": "64fb01bcd45e12c5ff9020b9",
    "expenseType": "Medicines",
    "date": "2025-08-12",
    "amount": 1500,
    "description": "Purchased antibiotics for ICU",
    "file": "expenses_20250812153022.pdf"
  },
  {
    "_id": "64fb01bcd45e12c5ff9020ba",
    "expenseType": "Utilities",
    "date": "2025-08-10",
    "amount": 800,
    "description": "Electricity bill"
  }
]
```
---
### `GET /by-date`
* **Purpose:** Fetches expenses between two dates (inclusive).
* **Protected:** ✅
* **Query Parameters:**
```
from=2025-08-01&to=2025-08-12
```
#### **Example Response:**
```json
{
  "expenses": [
    {
      "expenseType": "Medicines",
      "date": "2025-08-12",
      "amount": 1500
    },
    {
      "expenseType": "Utilities",
      "date": "2025-08-10",
      "amount": 800
    }
  ],
  "totalAmount": 2300
}
```
#### **Failure Response:**
```json
{
  "code": 400,
  "message": "From and To dates are required"
}
```
---
### `GET /getExpense/:id`
* **Purpose:** Fetches a single expense by its ID.
* **Protected:** ✅
* **Extra Logic:**
  * Adds `fileUrl` → full path to file if uploaded.
#### **Example Response:**
```json
{
  "_id": "64fb01bcd45e12c5ff9020b9",
  "expenseType": "Medicines",
  "date": "2025-08-12",
  "amount": 1500,
  "description": "Purchased antibiotics for ICU",
  "file": "expenses_20250812153022.pdf",
  "fileUrl": "https://server.com/uploads/expenses/expenses_20250812153022.pdf"
}
```
#### **Failure Response:**
```json
{
  "code": 404,
  "message": "Expense not found"
}
```
---
### `PUT /update/:id`
* **Purpose:** Updates an existing hospital expense.
* **Protected:** ✅
#### **Request Body Example:**
```json
{
  "expenseType": "Miscellaneous",
  "customExpense": "Oxygen Supply",
  "date": "2025-08-12",
  "amount": 2000,
  "description": "Emergency oxygen supply during night shift"
}
```
#### **Logic:**
* If `"Miscellaneous"` + `customExpense` → merges names.
* If new file is uploaded → replaces old file.
* Tracks `sessionId` of updater.
#### **Failure Response:**
```json
{
  "code": 404,
  "message": "Expense not found"
}
```
---
### `DELETE /delete/:id`
* **Purpose:** Soft deletes an expense.
* **Protected:** ✅
* **Logic:**
  * Sets `isDeleted = true`.
  * Stores deleter’s `sessionId`.
#### **Success Response:**
```json
{
  "code": 200,
  "message": "Expense deleted successfully"
}
```
#### **Failure Response:**
```json
{
  "code": 404,
  "message": "Expense not found"
}
```
---
### `DELETE /deleteAll`
* **Purpose:** Permanently deletes **all** hospital expenses.
* **Protected:** ✅
#### **Success Response:**
```json
{
  "code": 200,
  "message": "All Expenses deleted successfully",
  "deletedCount": 42
}
```
---
## **File:** `routes/labTestRT.js`
### `POST /addLabTest`
* Adds a new lab test record.
* **Protected:** ✅
* **Body:**
  `{ testName, description?, IPaddress? }`
* **Validations:**
  * `testName` is required and cannot be empty (trimmed).
* **Auto-Generated:**
  * `CreatedBy` → from logged-in user.
  * `sessionId` → from token.
  * `isDeleted` → defaults to `false`.
  * `timestamps` → `createdAt`, `updatedAt`.
* **Failure Responses:**
  * `{ code: 400, error: "Test name is required" }`
  * `{ code: 500, error: "Failed to add lab test" }`
---
### `GET /getLabTests`
* Fetches all **active** (non-deleted) lab tests.
* **Protected:** ✅
* **Returns:** Array of lab test objects with details.
* **Logic:**
  * Only returns tests where `isDeleted = false`.
* **Failure Responses:**
  * `{ code: 500, error: "Failed to fetch lab tests" }`
---
### `GET /getLabTests/:id`
* Fetches a single lab test by its ID.
* **Protected:** ✅
* **Params:**
  `id` → MongoDB `_id` of lab test.
* **Failure Responses:**
  * `{ code: 400, error: "Lab test ID is required" }`
  * `{ code: 404, error: "Lab test not found" }`
  * `{ code: 500, error: "Failed to fetch lab test" }`
---
### `PUT /editLabTest/:id`
* Updates lab test details by ID.
* **Protected:** ✅
* **Body:**
  `{ testName, description? }`
* **Validations:**
  * `id` and `testName` are required.
  * All values are trimmed before saving.
* **Auto-Generated:**
  * Updates `sessionId` from token.
* **Failure Responses:**
  * `{ code: 400, error: "Lab test ID and new test name are required" }`
  * `{ code: 404, error: "Lab test not found" }`
  * `{ code: 500, error: "Failed to update lab test" }`
---
### `DELETE /deleteLabTest/:id`
* Soft deletes a lab test (marks `isDeleted = true`).
* **Protected:** ✅
* **Params:**
  `id` → MongoDB `_id` of lab test.
* **Logic:**
  * Tracks `sessionId` of deleting user.
* **Failure Responses:**
  * `{ code: 400, error: "Lab test ID is required for deletion" }`
  * `{ code: 404, error: "Lab test not found" }`
  * `{ code: 500, error: "Failed to soft delete lab test" }`
---
## **File:** `routes/moduleRT.js`
### `POST /addModule`
* Adds a new module record.
* **Protected:** ✅
* **Body:**
  `{ name }`
* **Validations:**
  * `name` is required and cannot be empty (trimmed).
  * Module name must be unique.
  * Requires valid `sessionId` from token.
* **Auto-Generated:**
  * `CreatedBy` → from logged-in user.
  * `sessionId` → from token.
  * `isDeleted` → defaults to `false`.
  * `timestamps` → `createdAt`, `updatedAt`.
* **Failure Responses:**
  * `{ code: 401, error: "Missing session ID." }`
  * `{ code: 400, error: "Module name is required." }`
  * `{ code: 409, error: "Module already exists." }`
  * `{ code: 500, error: "Internal server error." }`
---
### `GET /getModule`
* Fetches all **active** (non-deleted) modules.
* **Protected:** ✅
* **Returns:** Array of module objects with details.
* **Logic:**
  * Only returns modules where `isDeleted = false`.
* **Failure Responses:**
  * `{ code: 500, error: "Server error" }`
---
### `DELETE /deleteModule`
* Soft deletes a module (marks `isDeleted = true`).
* **Protected:** ✅
* **Body:**
  `{ name }`
* **Validations:**
  * `name` is required and cannot be empty.
* **Auto-Generated:**
  * Updates `sessionId` from token.
* **Failure Responses:**
  * `{ code: 400, error: "Module name is required" }`
  * `{ code: 404, error: "Module not found or already deleted" }`
  * `{ code: 500, error: "Server error" }`
---
### `PUT /editModule`
* Updates the name of an existing module.
* **Protected:** ✅
* **Body:**
  `{ oldName, newName }`
* **Validations:**
  * Both `oldName` and `newName` are required.
* **Auto-Generated:**
  * Updates `sessionId` from token.
* **Failure Responses:**
  * `{ code: 400, error: "Old name and new name are required." }`
  * `{ code: 404, error: "Module not found" }`
  * `{ code: 500, error: "Server error" }`
---
## **File:** `routes/opdRT.js`
### `POST /opdCreate`
* Adds a new OPD (Outpatient Department) record.
* **Protected:** ✅
* **Body:**
```json
{
  "OPDId": "OPD001",
  "OPDNUM": "NUM001",
  "PatientID": "PAT001",
  "OPDDate": "2025-08-11",
  "ConsultantDoctor": "Dr. John Doe",
  "ConsultantFees": 500,
  "PrimaryInformation": "Initial complaint",
  "PrimaryHealthInfo": "General health details",
  "PrescriptionDetails": "Medicine list",
  "LabTests": "Blood Test",
  "Scanning": "X-Ray",
  "ConsultSummary": "Consultation summary",
  "IPDSuggestion": "No admission needed",
  "ReceptionDeclartion": "Reception remarks",
  "opdStatus": "Pending",
  "closeDate": "2025-08-12",
  "CreatedBy": "admin@example.com"
}
```
* **Validations:**
  * All fields are required except `closeDate` (optional).
  * `opdStatus` must be one of: `"Pending"`, `"Completed"`, `"Cancelled"`.
* **Auto-Generated:**
  * `IPaddress` → from request headers or socket.
  * `timestamps` → `createdAt`, `updatedAt`.
* **Failure Responses:**
  * `{ "message": "Please provide all required fields" }`
  * `{ "message": "Error creating OPD entry" }`
---
### `GET /list`
* Fetches all OPD entries.
* **Protected:** ✅
* **Returns:** Array of OPD records.
* **Failure Responses:**
  * `{ "message": "Error fetching OPD entries" }`
---
### `GET /:id`
* Fetches a specific OPD entry by its ID.
* **Protected:** ✅
* **Params:**
  * `id` → MongoDB `_id` of OPD.
* **Failure Responses:**
  * `{ "message": "OPD entry not found" }`
  * `{ "message": "Error fetching OPD entry" }`
---
### `PUT /:id`
* Updates an existing OPD entry by ID.
* **Protected:** ✅
* **Body:**
  * Any of the fields from `POST /opdCreate` (all optional).
* **Logic:**
  * Only updates provided fields, retains existing values for omitted ones.
  * Updates `closeDate` only if provided.
* **Failure Responses:**
  * `{ "message": "OPD entry not found" }`
  * `{ "message": "Error updating OPD entry" }`
---
### `DELETE /:id`
* Permanently deletes an OPD entry.
* **Protected:** ✅
* **Params:**
  * `id` → MongoDB `_id` of OPD.
* **Failure Responses:**
  * `{ "message": "OPD entry not found" }`
  * `{ "message": "Error deleting OPD entry" }`
---
### `POST /registerPatient`
* Registers a new patient.
* **Protected:** ✅
* **Body:**
  `{ name, mobile, dob?, age, gender, address?, email? }`
* **Logic:**
  * Validates required fields: `name`, `mobile`, `age`, `gender`.
  * Ensures `mobile` is a valid **10-digit number**.
  * Generates `patientID` as `"patient" + (count+1)`.
  * Auto-fills `patientRegDate`, `CreatedBy`, `IPaddress`, and `sessionId`.
* **Failure Responses:**
  * `{ "code": 400, "message": "Please provide all required fields for patient registration" }`
  * `{ "code": 400, "message": "Mobile number must be a valid 10-digit number" }`
  * `{ "code": 500, "message": "Error registering patient" }`
---
### `GET /getPatients`
* Fetches all **active** (non-deleted) patients.
* **Protected:** ✅
* **Returns:** Array of patient objects.
* **Failure Responses:**
  * `{ "code": 404, "message": "No patients found" }`
  * `{ "code": 500, "message": "Error retrieving patients" }`
---
### `GET /getPatients/:id`
* Fetches a patient by ID.
* **Protected:** ✅
* **Params:**
  * `id` → MongoDB `_id` of patient.
* **Failure Responses:**
  * `{ "code": 404, "message": "Patient not found with the given ID" }`
  * `{ "code": 500, "message": "Error retrieving patient" }`
---
### `DELETE /deleteAllPatients`
* Permanently deletes all patients.
* **Protected:** ✅
* **Failure Responses:**
  * `{ "code": 404, "message": "No patients found to delete" }`
  * `{ "code": 500, "message": "Error deleting all patients" }`
---
### `DELETE /deletePatient/:id`
* Soft deletes a patient by setting `isDeleted = true`.
* **Protected:** ✅
* **Params:**
  * `id` → MongoDB `_id` of patient.
* **Logic:**
  * Updates `sessionId` from token.
* **Failure Responses:**
  * `{ "code": 404, "message": "Patient not found with the given ID" }`
  * `{ "code": 500, "message": "Error soft deleting patient" }`
---
### `GET /searchPatient?mobile=9876543210`
* Searches for a patient by mobile number.
* **Protected:** ✅
* **Query Params:**
  * `mobile` → Required, must be a valid 10-digit number.
* **Failure Responses:**
  * `{ "code": 400, "message": "Invalid mobile number format. Please provide a 10-digit mobile number." }`
  * `{ "code": 404, "message": "Patient not found." }`
  * `{ "code": 500, "message": "Error searching patient" }`
---
### `PUT /updatePatientById/:id`
* Updates an existing patient by ID.
* **Protected:** ✅
* **Body:**
  * Any of the fields from `POST /registerPatient` (all optional).
* **Logic:**
  * Only updates provided fields.
  * Updates `sessionId` from token.
* **Failure Responses:**
  * `{ "code": 404, "message": "Patient not found with the given ID" }`
  * `{ "code": 500, "message": "Error updating patient" }`
---
### `POST /addprescriptions`
* Adds a new prescription record.
* **Protected:** ✅
* **Body:**
  `{ tabletName, quantity, dosageMg, description?, stockDate?, active?, CreatedBy?, IPaddress? }`
* **Logic:**
  * Saves a new prescription document with `sessionId` from token.
  * Requires `tabletName`, `quantity`, and `dosageMg`.
* **Failure Responses:**
  * `{ "code": 400, "error": "Failed to add prescription" }`
  * `{ "code": 500, "error": "Internal server error" }`
---
### `GET /prescriptions/:id`
* Fetches a prescription by its ID.
* **Protected:** ✅
* **Params:**
  * `id` → MongoDB `_id` of prescription.
* **Failure Responses:**
  * `{ "code": 400, "error": "Prescription ID is required" }`
  * `{ "code": 404, "error": "Prescription not found" }`
  * `{ "code": 500, "error": "Failed to fetch prescription" }`
---
### `GET /tablets`
* Fetches distinct tablet names from prescriptions.
* **Protected:** ✅
* **Returns:**
  * `{ tabletNames: ["Tablet A", "Tablet B", ...] }`
* **Failure Responses:**
  * `{ "code": 500, "error": "Failed to fetch tablet names" }`
---
### `POST /addpharmaprescriptions`
* Adds multiple pharmacy prescriptions at once.
* **Protected:** ✅
* **Body:**
  * Array of prescriptions:
    `[ { tabletName, quantity?, dosageMg?, description?, active?, stockDate? }, ... ]`
* **Logic:**
  * Creates new prescription records for each valid `tabletName`.
* **Failure Responses:**
  * `{ "code": 400, "error": "Invalid data. Expected an array of prescriptions." }
  * `{ "code": 500, "error": "Failed to add prescriptions" }`
---
### `GET /prescriptions`
* Fetches prescriptions, optionally filtered by date range.
* **Protected:** ✅
* **Query Params:**
  * `fromDate` & `toDate` → YYYY-MM-DD format (optional).
* **Logic:**
  * If dates provided → filters by `stockDate` or `createdAt`.
  * Returns all prescriptions if no filter applied.
* **Failure Responses:**
  * `{ "code": 500, "error": "Failed to fetch prescriptions" }`
---
### `PUT /editPrescriptions/:id`
* Updates a prescription by ID (dynamic update).
* **Protected:** ✅
* **Body:**
  `{ tabletName, quantity?, dosageMg?, description?, active?, stockDate? }`
* **Logic:**
  * Requires `tabletName`.
  * Only updates provided fields.
* **Failure Responses:**
  * `{ "code": 400, "error": "Prescription ID is required" }`
  * `{ "code": 400, "error": "Tablet name is required" }`
  * `{ "code": 404, "error": "Prescription not found" }`
  * `{ "code": 500, "error": "Internal server error" }`
---
### `PUT /editPrescription/:id`
* Updates a prescription by ID (direct replace of fields).
* **Protected:** ✅
* **Body:**
  `{ tabletName, quantity?, dosageMg?, description?, active?, stockDate? }`
* **Failure Responses:**

  * `{ "code": 400, "error": "Prescription ID and tablet name are required" }`
  * `{ "code": 404, "error": "Prescription not found" }`
  * `{ "code": 500, "error": "Failed to update prescription" }`
---
### `PUT /editpharmaPrescription/:id`
* Updates pharmacy prescription (tablet name, quantity, dosage only).
* **Protected:** ✅
* **Body:**
  `{ tabletName, quantity?, dosageMg? }`
* **Failure Responses:**
  * `{ "code": 400, "error": "Prescription ID and tablet name are required" }`
  * `{ "code": 404, "error": "Prescription not found" }`
  * `{ "code": 500, "error": "Failed to update prescription" }`
---
### `DELETE /deletePrescription/:id`
* Deletes a prescription by ID (permanent delete).
* **Protected:** ✅
* **Params:**
  * `id` → MongoDB `_id` of prescription.
* **Failure Responses:**
  * `{ "code": 400, "error": "Prescription ID is required for deletion" }`
  * `{ "code": 404, "error": "Prescription not found" }`
  * `{ "code": 500, "error": "Failed to delete prescription" }`
---
### `GET /mediciensQuantity`
* Fetches total quantity of each tablet.
* **Protected:** ❌ (Public endpoint in current code).
* **Returns:**
  * `[ { tabletName: "Paracetamol", totalQuantity: 200 }, ... ]`
* **Failure Responses:**
  * `{ "message": "Failed to fetch tablet quantities." }`
---
### `POST /addRole`
* Adds a new role.
* **Protected:** ✅
* **Body:**
  `{ roleName, IPaddress? }`
* **Logic:**
  * Requires `roleName`.
  * Checks for duplicate `roleName` (case-insensitive).
  * Saves with `CreatedBy`, `IPaddress`, and `sessionId` from authenticated user.
* **Failure Responses:**
  * `{ "code": 400, "error": "Role Name is required" }`
  * `{ "code": 409, "error": "Role already exists" }`
  * `{ "code": 500, "error": "Error adding role" }`
---
### `GET /getRole`
* Fetches all active roles (not soft deleted).
* **Protected:** ✅
* **Returns:**
  * `{ code: 200, roleDetails: [...] }`
* **Failure Responses:**
  * `{ "code": 500, "error": "Error fetching roles" }`
---
### `PUT /editRole/:id`
* Updates a role by its ID.
* **Protected:** ✅
* **Params:**
  * `id` → MongoDB `_id` of role.
* **Body:**
  `{ roleName }`
* **Logic:**
  * Requires `roleName`.
  * Updates `CreatedBy`, `IPaddress`, and `sessionId` from authenticated user.
* **Failure Responses:**
  * `{ "code": 400, "error": "Role Name is required" }`
  * `{ "code": 404, "error": "Role not found" }`
  * `{ "code": 500, "error": "Error editing role" }`
---
### `DELETE /deleteRole/:id`
* Soft deletes a role by marking `isDeleted = true`.
* **Protected:** ✅
* **Params:**
  * `id` → MongoDB `_id` of role.
* **Logic:**
  * Only deletes if role exists and is not already deleted.
  * Saves `sessionId` of the user performing the delete.
* **Failure Responses:**
  * `{ "code": 404, "error": "Role not found or already deleted" }`
  * `{ "code": 500, "error": "Error soft deleting role" }`
---
**📄 Filename:** `routes/roleRT.js`
**📄 Model Filename:** `models/roleModel.js`
---
### `POST /addRole`
* **Description:** Adds a new role to the system after checking for duplicates (case-insensitive).
* **Protected:** ✅
* **Body (Required):**
  * `roleName` → Name of the role (string)
* **Body (Optional):**
  * `IPaddress` → IP address of the request source
* **Logic:**
  * Validates `roleName` is provided.
  * Checks if role already exists (case-insensitive).
  * Saves role with `CreatedBy`, `IPaddress`, and `sessionId`.
* **Failure Responses:**
  * `{ "error": "Role Name is required" }`
  * `{ "error": "Role already exists" }`
  * `{ "error": "<error.message>" }`
---
### `GET /getRole`
* **Description:** Retrieves all active (non-deleted) roles.
* **Protected:** ✅
* **Logic:**
  * Fetches only roles where `isDeleted: false`.
* **Failure Responses:**
  * `{ "error": "<error.message>" }`
---
### `PUT /editRole/:id`
* **Description:** Updates a role name by its `_id`.
* **Protected:** ✅
* **Params:**
  * `id` → MongoDB `_id` of role.
* **Body (Required):**
  * `roleName` → New role name.
* **Logic:**
  * Validates `roleName`.
  * Updates role with `CreatedBy`, `IPaddress`, and `sessionId`.
* **Failure Responses:**
  * `{ "error": "Role Name is required" }`
  * `{ "error": "Role not found" }`
  * `{ "error": "<error.message>" }`
---
### `DELETE /deleteRole/:id`
* **Description:** Soft deletes a role by marking `isDeleted: true`.
* **Protected:** ✅
* **Params:**
  * `id` → MongoDB `_id` of role.
* **Logic:**
  * Updates `isDeleted` to `true` and sets `sessionId` from the authenticated user.
* **Failure Responses:**
  * `{ "error": "Role not found or already deleted" }`
---
**📄 Filename:** `routes/subscriptionRT.js`
**📄 Model Filename:** `models/subscriptionModel.js`
---
### **POST** `/subscriptionCreate`
* **Description:** Creates a new subscription record for the hospital.
* **Protected:** ✅
* **Body (Required):**
```json
{
  "activeModules": ["Billing", "Inventory", "Reports"],
  "startDate": "23/04/2038",
  "endDate": "30/04/2038",
  "subscriptionPackage": "7 days",
  "amount": 500
}
```
* **Auto-Generated:**
  * `CreatedBy` → From logged-in user
  * `IPaddress` → From request source
  * `sessionId` → From `"x-session-id"` header
* **Logic:**
  * Validates required fields.
  * Creates a subscription document and saves it.
* **Failure Responses:**
```json
{ "code": 400, "message": "Please provide all required fields" }
{ "code": 500, "message": "Error creating subscription" }
```
---

### **GET** `/getSubscription`
* **Description:** Retrieves the single subscription record for the hospital.
* **Protected:** ✅
* **Logic:**
  * Finds one subscription record.
  * Returns 404 if no subscription exists.
* **Failure Responses:**
```json
{ "code": 404, "message": "No subscription found" }
{ "code": 500, "message": "Error fetching subscription" }
```
---
### **PUT** `/updateSubscription`
* **Description:** Updates the existing subscription (first record found).
* **Protected:** ✅
* **Body (Required):**
```json
{
  "activeModules": ["Billing", "Inventory", "Reports"],
  "startDate": "01/05/2038",
  "endDate": "01/05/2039",
  "subscriptionPackage": "1 year",
  "amount": 5000
}
```
* **Logic:**

  * Finds first subscription and updates it.
  * Formats returned dates as `YYYY-MM-DD`.
* **Failure Responses:**
```json
{ "code": 404, "message": "Subscription not found" }
{ "code": 500, "message": "Error updating subscription" }
```
---
### **GET** `/list`
* **Description:** Retrieves all subscription records.
* **Protected:** ✅
* **Headers:**
  * `x-session-id`: `"abc123xyz"`
* **Logic:**
  * Validates `sessionId` and checks it in the Auth model.
  * Returns all subscription documents.
* **Failure Responses:**
```json
{ "code": 401, "error": "Missing session ID" }
{ "code": 401, "error": "Invalid or expired session ID" }
{ "code": 500, "message": "Error fetching subscriptions" }
```
---
### **GET** `/:id`
* **Description:** Retrieves a subscription by its ID.
* **Protected:** ✅
* **Params:**
  * `id`: `"66b8d3f45a901a23b4c7d890"`
* **Headers:**
  * `x-session-id`: `"abc123xyz"`
* **Failure Responses:**
```json
{ "code": 401, "error": "Missing session ID" }
{ "code": 401, "error": "Invalid or expired session ID" }
{ "code": 404, "message": "Subscription not found" }
{ "code": 500, "message": "Error fetching subscription" }
```
---
### **PUT** `/:id`
* **Description:** Updates a subscription record by its ID.
* **Protected:** ✅
* **Params:**
  * `id`: `"66b8d3f45a901a23b4c7d890"`
* **Headers:**
  * `x-session-id`: `"abc123xyz"`
* **Body (Optional):**
```json
{
  "activeModules": ["Billing", "Pharmacy"],
  "startDate": "15/06/2038",
  "endDate": "15/07/2038",
  "subscriptionPackage": "30 days",
  "isActive": true
}
```
* **Logic:**
  * Updates only provided fields.
* **Failure Responses:**
```json
{ "code": 401, "error": "Missing session ID" }
{ "code": 401, "error": "Invalid or expired session ID" }
{ "code": 404, "message": "Subscription not found" }
{ "code": 500, "message": "Error updating subscription" }
```
---
### **DELETE** `/deleteAll`
* **Description:** Deletes all subscription records.
* **Protected:** ✅
* **Headers:**
  * `x-session-id`: `"abc123xyz"`
* **Logic:**
  * Performs `deleteMany()` on the `Subscription` collection.
* **Failure Responses:**
```json
{ "code": 401, "error": "Missing session ID" }
{ "code": 401, "error": "Invalid or expired session ID" }
{ "code": 500, "message": "Error deleting all subscriptions" }
```
---
### **DELETE** `/:id`
* **Description:** Deletes a subscription by its ID.
* **Protected:** ✅
* **Params:**
  * `id`: `"66b8d3f45a901a23b4c7d890"`
* **Logic:**
  * Finds the subscription by ID and removes it.
* **Failure Responses:**
```json
{ "code": 404, "message": "Subscription not found" }
{ "code": 500, "message": "Error deleting subscription" }
```
---

## 🏥 IPD (In-Patient Department) Routes
## **File:** `routes/ipdRT.js`
### `POST /addWard`
* Adds a new ward (e.g., ICU, General ward).
* **Protected:** ✅ (Requires valid JWT token)
* **Request Body:**
  ```json
  {
    "name": "ICU Block A",
    "chargesPerDay": 1500,
    "description": "Deluxe ward with attached bathroom",
    "IPaddress": "192.168.1.10"
  }
  ```
* **Validations:**
  * `name` and `chargesPerDay` are **mandatory**.
  * Ward `name` must be **unique** to avoid duplicates.
* **Auto-Generated Fields:**
  * `CreatedBy` is set from logged-in user’s identity.
  * `sessionId` is linked from the current user session.
* **Success Response:**
  ```json
  {
    "message": "Ward added successfully",
    "ward": { ...wardDocument }
  }
  ```
* **Failure Responses:**
  * If ward name exists:
    ```json
    { "message": "Ward name already exists" }
    ```
  * If validation fails:
    ```json
    { "message": "Name and chargesPerDay are required" }
    ```
---
### `GET /getWards`
* Retrieves a list of all wards.
* **Protected:** ✅
* **Response:**

  ```json
  {
    "wards": [
      {
        "_id": "wardId",
        "name": "ICU Block A",
        "chargesPerDay": 1500,
        "description": "Deluxe ward",
        "CreatedBy": "adminUser",
        "createdAt": "2023-08-10T12:00:00Z",
        ...
      },
      ...
    ]
  }
  ```
* Sorted by newest wards first (descending by `createdAt`).
---
### `PUT /updateWard/:id`
* Updates ward details by ward ID.
* **Protected:** ✅
* **Request Body:**
  ```json
  {
    "name": "Updated Ward Name",
    "chargesPerDay": 1800,
    "description": "Updated description"
  }
  ```
* **Validations:**
  * `name` and `chargesPerDay` required.
* **Success Response:**
  ```json
  {
    "message": "Ward updated successfully",
    "ward": { ...updatedWardDocument }
  }
  ```
* **Failure Responses:**
  * If ward not found:

    ```json
    { "message": "Ward not found" }
    ```
  * If validation fails:

    ```json
    { "message": "Name and chargesPerDay are required" }
    ```
---
### `DELETE /deleteWard/:id`
* Deletes a ward permanently by ID.
* **Protected:** ✅
* **Success Response:**

  ```json
  { "message": "Ward deleted successfully" }
  ```
* **Failure Response:**
  ```json
  { "message": "Ward not found" }
  ```
---
## **File:** `routes/ipdRoutes.js`
### **POST /addRoom**
**Purpose:** Add a new room to a ward.
**Model Used:** `Room`
**Request Body:**
```json
{
  "wardId": "64f1c2e48e12ab3456789012",
  "roomNumber": "101",
  "IPaddress": "192.168.1.20"
}
```
**Validations:**
* `wardId` and `roomNumber` are **required**.
* Must not already exist in the same ward (`roomNumber` is unique per ward, case-insensitive).
**Success Response:**
```json
{
  "code": 201,
  "message": "Room added successfully",
  "room": { ... }
}
```
**Failure Cases:**
* `400` â†’ Missing `wardId` or `roomNumber`.
* `409` â†’ Room already exists in this ward.
* `500` â†’ Server error.
---
### **GET /getRooms**
**Purpose:** Fetch all rooms.
**Model Used:** `Room`
**Auth:** Requires `verifyToken`.
**Success Response:**
```json
{
  "code": 200,
  "message": "Rooms fetched successfully",
  "rooms": [
    {
      "_id": "...",
      "wardId": { "_id": "...", "name": "General Ward" },
      "roomNumber": "101",
      "CreatedBy": "UserId",
      "IPaddress": "192.168.1.20"
    }
  ]
}
```
**Failure Cases:**
* `500` â†’ Failed to fetch rooms.
---
### **PUT /updateRoom**
**Purpose:** Update room details, including moving it to another ward.
**Model Used:** `Room`
**Request Body:**
```json
{
  "wardId": "64f1c2e48e12ab3456789012",
  "oldRoomNumber": "101",
  "newRoomNumber": "102",
  "newWardId": "64f1c2e48e12ab3456789999",
  "IPaddress": "192.168.1.25"
}
```
**Validations:**
* All fields (`wardId`, `oldRoomNumber`, `newRoomNumber`, `newWardId`) are **required**.
**Success Response:**
```json
{
  "code": 200,
  "message": "Room updated successfully",
  "updatedRoom": { ... }
}
```
**Failure Cases:**
* `400` â†’ Missing required fields.
* `404` â†’ Room not found.
* `500` â†’ Internal server error.
---
### **DELETE /deleteRoom**
**Purpose:** Delete a room from a ward.
**Model Used:** `Room`
**Request Body:**
```json
{
  "wardId": "64f1c2e48e12ab3456789012",
  "roomNumber": "102"
}
```
**Validations:**
* `wardId` and `roomNumber` are **required**.
**Success Response:**
```json
{
  "code": 200,
  "message": "Room deleted successfully",
  "deletedRoom": { ... }
}
```
**Failure Cases:**
* `400` â†’ Missing `wardId` or `roomNumber`.
* `404` â†’ Room not found.
* `500` â†’ Internal server error.
---
## **File:** `routes/bedRoutes.js`

### **POST /addBed**
**Purpose:** Add a new bed to a room.
**Model Used:** `Bed`
**Auth:** Requires `verifyToken`.

**Request Body:**
```json
{
  "roomId": "64f0a1d3a8c2f0e3b5c9d7a1",
  "bedNumber": "B101",
  "IPaddress": "192.168.1.10"
}
```

**Validations:**
* `roomId` and `bedNumber` are **required**.
* Must not already exist in the same room (`bedNumber` is unique per room, case-insensitive).

**Success Response:**
```json
{
  "code": 201,
  "message": "Bed added successfully",
  "bed": { ... }
}
```

**Failure Cases:**
* `400` â†’ Missing fields.
* `409` â†’ Bed already exists in this room.
* `500` â†’ Server error.

---

### **GET /getBeds**
**Purpose:** Fetch all beds.
**Model Used:** `Bed`
**Auth:** Requires `verifyToken`.

**Success Response:**
```json
{
  "code": 200,
  "beds": [
    {
      "_id": "...",
      "roomId": {
        "_id": "...",
        "wardId": { "_id": "...", "name": "General Ward" }
      },
      "bedNumber": "B101",
      "isOccupied": false
    }
  ]
}
```

**Failure Cases:**
* `500` â†’ Failed to fetch beds.

---

### **PUT /updateBed**
**Purpose:** Update bed details.
**Model Used:** `Bed`
**Auth:** Requires `verifyToken`.

**Request Body:**
```json
{
  "oldBedNumber": "B101",
  "roomId": "64f0a1d3a8c2f0e3b5c9d7a1",
  "newBedNumber": "B102",
  "newRoomId": "64f0a1d3a8c2f0e3b5c9d7b2",
  "IPaddress": "192.168.1.15"
}
```

**Validations:**
* All fields (`oldBedNumber`, `roomId`, `newBedNumber`, `newRoomId`) are **required**.

**Success Response:**
```json
{
  "code": 200,
  "message": "Bed updated successfully",
  "updatedBed": { ... }
}
```

**Failure Cases:**
* `400` â†’ Missing fields.
* `404` â†’ Bed not found.
* `500` â†’ Internal server error.

---

### **DELETE /deleteBed**
**Purpose:** Delete a bed.
**Model Used:** `Bed`
**Auth:** Requires `verifyToken`.

**Request Body:**
```json
{
  "bedNumber": "B102",
  "roomId": "64f0a1d3a8c2f0e3b5c9d7a1"
}
```

**Validations:**
* `bedNumber` and `roomId` are **required**.

**Success Response:**
```json
{
  "code": 200,
  "message": "Bed deleted successfully",
  "deletedBed": { ... }
}
```

**Failure Cases:**
* `400` â†’ Missing required fields.
* `404` â†’ Bed not found.
* `500` â†’ Internal server error.

---
### **Model:** `Bed`
```js
{
  roomId: ObjectId (ref: 'Room', required),
  bedNumber: String (required),
  isOccupied: Boolean (default: false),
  occupiedBy: ObjectId (ref: 'PatientRegistration', default: null),
  consultationId: ObjectId (ref: 'consultation', default: null),
  admissionDate: Date,
  dischargeDate: Date,
  CreatedBy: String (required),
  IPaddress: String,
  sessionId: ObjectId (ref: 'LoginSession')
}
```
---
**IPD Routes Documentation**

## **GET /ipd/ipdMarkedConsultations**
**Purpose:** Fetch all consultations marked for IPD.
**Models Used:** `Consultation`, `IpdAdmission`

**Query Params (optional):**
```json
{
  "search": "John",
  "date": "2025-08-15"
}
```

**Validations:**
- Must have `ipd: true` in consultation.
- Excludes deleted consultations (`isDeleted: true`).
- If `date` is provided, filters consultations by `createdAt`.
- If `search` is provided, filters by patient name or doctor name.

**Success Response:**
```json
{
  "consultations": [
    {
      "_id": "...",
      "patientId": { "_id": "...", "name": "John Doe" },
      "doctorId": { "_id": "...", "firstName": "Alice", "lastName": "Smith" },
      "isAdmitted": true,
      "admission": { ... }
    }
  ]
}
```

**Failure Cases:**
- `500` → Internal server error.

---

## **GET /ipd/rooms/byWard/:wardId**
**Purpose:** Fetch all rooms for a specific ward.
**Model Used:** `Room`

**Path Params:**
```json
{
  "wardId": "64f1c2e48e12ab3456789012"
}
```

**Success Response:**
```json
{
  "rooms": [
    { "_id": "...", "roomNumber": "101", "wardId": "..." }
  ]
}
```

**Failure Cases:**
- `500` → Failed to fetch rooms.

---

## **GET /ipd/beds/available/:roomId**
**Purpose:** Fetch all beds of a room, marking which are occupied.
**Models Used:** `Bed`, `IpdAdmission`

**Path Params:**
```json
{
  "roomId": "64f1c2e48e12ab3456789012"
}
```

**Success Response:**
```json
{
  "beds": [
    { "_id": "...", "bedNumber": "1", "isOccupied": true },
    { "_id": "...", "bedNumber": "2", "isOccupied": false }
  ]
}
```

**Failure Cases:**
- `500` → Failed to fetch beds.

---

## **POST /ipd/admitPatient**
**Purpose:** Admit a patient to IPD (Ward → Room → Bed).
**Model Used:** `IpdAdmission`

**Request Body:**
```json
{
  "consultationId": "64f1c2e48e12ab3456789000",
  "wardId": "64f1c2e48e12ab3456789012",
  "roomId": "64f1c2e48e12ab3456789013",
  "bedId": "64f1c2e48e12ab3456789014",
  "admissionDate": "2025-08-15",
  "expectedDischargeDate": "2025-08-20",
  "CreatedBy": "Admin",
  "IPaddress": "192.168.1.25",
  "sessionId": "64f1c2e48e12ab3456789999"
}
```

**Validations:**
- `consultationId`, `wardId`, `roomId`, `bedId`, `CreatedBy` are **required**.
- Consultation must exist.
- Patient must exist.
- Bed must not be already occupied.

**Success Response:**
```json
{
  "message": "Patient admitted successfully",
  "admission": { ... }
}
```

**Failure Cases:**
- `404` → Consultation not found.
- `404` → Patient not found.
- `400` → Bed already occupied.
- `500` → Admission failed.

---
## **GET /ipd/admissions**
**Purpose:** Fetch all active (non-discharged) IPD admissions.
**Model Used:** `IpdAdmission`

**Success Response:**
```json
{
  "admissions": [
    {
      "_id": "...",
      "patientId": { "_id": "...", "patientID": "P123", "mobile": "9876543210" },
      "doctorId": { "_id": "...", "firstName": "Alice", "lastName": "Smith", "department": "Cardiology" },
      "ward": { "_id": "...", "name": "General Ward" },
      "room": { "_id": "...", "roomNumber": "101" },
      "bed": { "_id": "...", "bedNumber": "2" },
      "doctorName": "Alice Smith",
      "departmentName": "Cardiology",
      "admissionDate": "2025-08-15"
    }
  ]
}
```
**Failure Cases:**
- `500` → Failed to fetch admissions.

-----
# **IPD Follow-Up Routes Documentation**

## **POST /addFollowUp**
**Purpose:** Add a new follow-up entry for an admitted patient.
**Model Used:** `IpdFollowUp`

**Request Body:**
```json
{
  "admissionId": "64f1c2e48e12ab3456789012",
  "bp": "120/80",
  "temperature": "98.6",
  "pulse": "72",
  "oxygen": "98%",
  "notes": "Patient stable",
  "followUpDate": "2025-08-16",
  "IPaddress": "192.168.1.25",
  "prescription": [
    {
      "tabletName": "Paracetamol",
      "days": "5",
      "dosage": { "morning": "1", "afternoon": "0", "evening": "1" },
      "amount": 10
    }
  ]
}
```

**Validations:**
- `admissionId` is **required**.
- `prescription` items must have `tabletName` and `days`.

**Success Response:**
```json
{
  "message": "Follow-up saved",
  "followUp": { ... }
}
```

**Failure Cases:**
- `500` → Error saving follow-up.

---

## **GET /getFollowUps/:admissionId**
**Purpose:** Get all follow-ups for a specific admission.
**Model Used:** `IpdFollowUp`

**Path Params:**
```json
{
  "admissionId": "64f1c2e48e12ab3456789012"
}
```

**Success Response:**
```json
{
  "followUps": [
    {
      "_id": "...",
      "bp": "120/80",
      "temperature": "98.6",
      "pulse": "72",
      "oxygen": "98%",
      "notes": "Patient stable",
      "admissionId": {
        "_id": "...",
        "patientId": { "name": "John Doe" },
        "doctorId": { "firstName": "Alice", "lastName": "Smith" },
        "ward": { "name": "General Ward" },
        "room": { "roomNumber": "101" },
        "bed": { "bedNumber": "2" }
      }
    }
  ]
}
```

**Failure Cases:**
- `500` → Error fetching follow-ups.

---

## **GET /prescriptions/pending**
**Purpose:** Fetch all pending prescriptions.
**Model Used:** `IpdFollowUp`

**Success Response:**
```json
{
  "code": 200,
  "followUps": [
    {
      "_id": "...",
      "admissionId": { ... },
      "prescription": [ ... ],
      "CreatedBy": "Admin",
      "createdAt": "2025-08-16T12:00:00Z",
      "updatedAt": "2025-08-16T12:10:00Z"
    }
  ]
}
```

**Failure Cases:**
- `500` → Error fetching pending prescriptions.

---

## **PATCH /markAsGiven/:id**
**Purpose:** Mark a prescription as given and update stock.
**Models Used:** `IpdFollowUp`, `Prescription`

**Path Params:**
```json
{
  "id": "64f1c2e48e12ab3456789999"
}
```

**Request Body:**
```json
{
  "prescription": [
    {
      "tabletName": "Paracetamol",
      "quantity": 10,
      "amount": 5
    }
  ]
}
```

**Validations:**
- Prescription must be provided.
- Each prescription item should have `tabletName` and `quantity`.

**Success Response:**
```json
{
  "code": 200,
  "message": "Marked as given and stock updated",
  "followUp": { ... }
}
```

**Failure Cases:**
- `404` → Follow-up not found.
- `500` → Error updating follow-up.

---

## **GET /ipd/prescriptions/dispensed**
**Purpose:** Get all dispensed prescriptions (non-pending).
**Model Used:** `IpdFollowUp`

**Query Params (optional):**
```json
{
  "fromDate": "2025-08-10",
  "toDate": "2025-08-16"
}
```

**Success Response:**
```json
{
  "code": 200,
  "followUps": [
    {
      "_id": "...",
      "admissionId": { ... },
      "prescription": [ ... ],
      "pending": false,
      "totalAmount": 100,
      "followUpDate": "2025-08-15"
    }
  ]
}
```

**Failure Cases:**
- `500` → Error fetching dispensed prescriptions.

---
# **IPD Follow-Up Routes Documentation**

## **POST /addFollowUp**
**Purpose:** Add a new follow-up entry for an admitted patient.
**Model Used:** `IpdFollowUp`

**Request Body:**
```json
{
  "admissionId": "64f1c2e48e12ab3456789012",
  "bp": "120/80",
  "temperature": "98.6",
  "pulse": "72",
  "oxygen": "98%",
  "notes": "Patient stable",
  "followUpDate": "2025-08-16",
  "IPaddress": "192.168.1.25",
  "prescription": [
    {
      "tabletName": "Paracetamol",
      "days": "5",
      "dosage": { "morning": "1", "afternoon": "0", "evening": "1" },
      "amount": 10
    }
  ]
}
```

**Validations:**
- `admissionId` is **required**.
- `prescription` items must have `tabletName` and `days`.

**Success Response:**
```json
{
  "message": "Follow-up saved",
  "followUp": { ... }
}
```

**Failure Cases:**
- `500` → Error saving follow-up.

---

## **GET /getFollowUps/:admissionId**
**Purpose:** Get all follow-ups for a specific admission.
**Model Used:** `IpdFollowUp`

**Path Params:**
```json
{
  "admissionId": "64f1c2e48e12ab3456789012"
}
```

**Success Response:**
```json
{
  "followUps": [
    {
      "_id": "...",
      "bp": "120/80",
      "temperature": "98.6",
      "pulse": "72",
      "oxygen": "98%",
      "notes": "Patient stable",
      "admissionId": {
        "_id": "...",
        "patientId": { "name": "John Doe" },
        "doctorId": { "firstName": "Alice", "lastName": "Smith" },
        "ward": { "name": "General Ward" },
        "room": { "roomNumber": "101" },
        "bed": { "bedNumber": "2" }
      }
    }
  ]
}
```
**Failure Cases:**
- `500` → Error fetching follow-ups.
---
## **GET /prescriptions/pending**
**Purpose:** Fetch all pending prescriptions.
**Model Used:** `IpdFollowUp`
**Success Response:**
```json
{
  "code": 200,
  "followUps": [
    {
      "_id": "...",
      "admissionId": { ... },
      "prescription": [ ... ],
      "CreatedBy": "Admin",
      "createdAt": "2025-08-16T12:00:00Z",
      "updatedAt": "2025-08-16T12:10:00Z"
    }
  ]
}
```
**Failure Cases:**
- `500` → Error fetching pending prescriptions.
---
## **PATCH /markAsGiven/:id**
**Purpose:** Mark a prescription as given and update stock.
**Models Used:** `IpdFollowUp`, `Prescription`
**Path Params:**
```json
{
  "id": "64f1c2e48e12ab3456789999"
}
```
**Request Body:**
```json
{
  "prescription": [
    {
      "tabletName": "Paracetamol",
      "quantity": 10,
      "amount": 5
    }
  ]
}
```
**Validations:**
- Prescription must be provided.
- Each prescription item should have `tabletName` and `quantity`.
**Success Response:**
```json
{
  "code": 200,
  "message": "Marked as given and stock updated",
  "followUp": { ... }
}
```
**Failure Cases:**
- `404` → Follow-up not found.
- `500` → Error updating follow-up.
---
## **GET /ipd/prescriptions/dispensed**
**Purpose:** Get all dispensed prescriptions (non-pending).
**Model Used:** `IpdFollowUp`
**Query Params (optional):**
```json
{
  "fromDate": "2025-08-10",
  "toDate": "2025-08-16"
}
```
**Success Response:**
```json
{
  "code": 200,
  "followUps": [
    {
      "_id": "...",
      "admissionId": { ... },
      "prescription": [ ... ],
      "pending": false,
      "totalAmount": 100,
      "followUpDate": "2025-08-15"
    }
  ]
}
```
**Failure Cases:**
- `500` → Error fetching dispensed prescriptions.
---
# **IPD Follow-Up Routes Documentation**
## **POST /addFollowUp**
**Purpose:** Add a new follow-up entry for an admitted patient.
**Model Used:** `IpdFollowUp`
**Request Body:**
```json
{
  "admissionId": "64f1c2e48e12ab3456789012",
  "bp": "120/80",
  "temperature": "98.6",
  "pulse": "72",
  "oxygen": "98%",
  "notes": "Patient stable",
  "followUpDate": "2025-08-16",
  "IPaddress": "192.168.1.25",
  "prescription": [
    {
      "tabletName": "Paracetamol",
      "days": "5",
      "dosage": { "morning": "1", "afternoon": "0", "evening": "1" },
      "amount": 10
    }
  ]
}
```
**Validations:**
- `admissionId` is **required**.
- `prescription` items must have `tabletName` and `days`.
**Success Response:**
```json
{
  "message": "Follow-up saved",
  "followUp": { ... }
}
```
**Failure Cases:**
- `500` → Error saving follow-up.

---
## **GET /getFollowUps/:admissionId**
**Purpose:** Get all follow-ups for a specific admission.
**Model Used:** `IpdFollowUp`

**Path Params:**
```json
{
  "admissionId": "64f1c2e48e12ab3456789012"
}
```
**Success Response:**
```json
{
  "followUps": [
    {
      "_id": "...",
      "bp": "120/80",
      "temperature": "98.6",
      "pulse": "72",
      "oxygen": "98%",
      "notes": "Patient stable",
      "admissionId": {
        "_id": "...",
        "patientId": { "name": "John Doe" },
        "doctorId": { "firstName": "Alice", "lastName": "Smith" },
        "ward": { "name": "General Ward" },
        "room": { "roomNumber": "101" },
        "bed": { "bedNumber": "2" }
      }
    }
  ]
}
```
**Failure Cases:**
- `500` → Error fetching follow-ups.

---
## **GET /prescriptions/pending**
**Purpose:** Fetch all pending prescriptions.
**Model Used:** `IpdFollowUp`
**Success Response:**
```json
{
  "code": 200,
  "followUps": [
    {
      "_id": "...",
      "admissionId": { ... },
      "prescription": [ ... ],
      "CreatedBy": "Admin",
      "createdAt": "2025-08-16T12:00:00Z",
      "updatedAt": "2025-08-16T12:10:00Z"
    }
  ]
}
```
**Failure Cases:**
- `500` → Error fetching pending prescriptions.
---
## **PATCH /markAsGiven/:id**
**Purpose:** Mark a prescription as given and update stock.
**Models Used:** `IpdFollowUp`, `Prescription`
**Path Params:**
```json
{
  "id": "64f1c2e48e12ab3456789999"
}
```
**Request Body:**
```json
{
  "prescription": [
    {
      "tabletName": "Paracetamol",
      "quantity": 10,
      "amount": 5
    }
  ]
}
```
**Validations:**
- Prescription must be provided.
- Each prescription item should have `tabletName` and `quantity`.
**Success Response:**
```json
{
  "code": 200,
  "message": "Marked as given and stock updated",
  "followUp": { ... }
}
```
**Failure Cases:**
- `404` → Follow-up not found.
- `500` → Error updating follow-up.

---
## **GET /ipd/prescriptions/dispensed**
**Purpose:** Get all dispensed prescriptions (non-pending).
**Model Used:** `IpdFollowUp`
**Query Params (optional):**
```json
{
  "fromDate": "2025-08-10",
  "toDate": "2025-08-16"
}
```
**Success Response:**
```json
{
  "code": 200,
  "followUps": [
    {
      "_id": "...",
      "admissionId": { ... },
      "prescription": [ ... ],
      "pending": false,
      "totalAmount": 100,
      "followUpDate": "2025-08-15"
    }
  ]
}
```
**Failure Cases:**
- `500` → Error fetching dispensed prescriptions.
---
# **IPD Follow-Up Routes Documentation**
## **POST /addFollowUp**
**Purpose:** Add a new follow-up entry for an admitted patient.
**Model Used:** `IpdFollowUp`
**Request Body:**
```json
{
  "admissionId": "64f1c2e48e12ab3456789012",
  "bp": "120/80",
  "temperature": "98.6",
  "pulse": "72",
  "oxygen": "98%",
  "notes": "Patient stable",
  "followUpDate": "2025-08-16",
  "IPaddress": "192.168.1.25",
  "prescription": [
    {
      "tabletName": "Paracetamol",
      "days": "5",
      "dosage": { "morning": "1", "afternoon": "0", "evening": "1" },
      "amount": 10
    }
  ]
}
```
**Validations:**
- `admissionId` is **required**.
- `prescription` items must have `tabletName` and `days`.
**Success Response:**
```json
{
  "message": "Follow-up saved",
  "followUp": { ... }
}
```
**Failure Cases:**
- `500` → Error saving follow-up.
---
## **GET /getFollowUps/:admissionId**
**Purpose:** Get all follow-ups for a specific admission.
**Model Used:** `IpdFollowUp`
**Path Params:**
```json
{
  "admissionId": "64f1c2e48e12ab3456789012"
}
```
**Success Response:**
```json
{
  "followUps": [
    {
      "_id": "...",
      "bp": "120/80",
      "temperature": "98.6",
      "pulse": "72",
      "oxygen": "98%",
      "notes": "Patient stable",
      "admissionId": {
        "_id": "...",
        "patientId": { "name": "John Doe" },
        "doctorId": { "firstName": "Alice", "lastName": "Smith" },
        "ward": { "name": "General Ward" },
        "room": { "roomNumber": "101" },
        "bed": { "bedNumber": "2" }
      }
    }
  ]
}
```
**Failure Cases:**
- `500` → Error fetching follow-ups.
---
## **GET /prescriptions/pending**
**Purpose:** Fetch all pending prescriptions.
**Model Used:** `IpdFollowUp`
**Success Response:**
```json
{
  "code": 200,
  "followUps": [
    {
      "_id": "...",
      "admissionId": { ... },
      "prescription": [ ... ],
      "CreatedBy": "Admin",
      "createdAt": "2025-08-16T12:00:00Z",
      "updatedAt": "2025-08-16T12:10:00Z"
    }
  ]
}
```
**Failure Cases:**
- `500` → Error fetching pending prescriptions.
---
## **PATCH /markAsGiven/:id**
**Purpose:** Mark a prescription as given and update stock.
**Models Used:** `IpdFollowUp`, `Prescription`
**Path Params:**
```json
{
  "id": "64f1c2e48e12ab3456789999"
}
```
**Request Body:**
```json
{
  "prescription": [
    {
      "tabletName": "Paracetamol",
      "quantity": 10,
      "amount": 5
    }
  ]
}
```
**Validations:**
- Prescription must be provided.
- Each prescription item should have `tabletName` and `quantity`.
**Success Response:**
```json
{
  "code": 200,
  "message": "Marked as given and stock updated",
  "followUp": { ... }
}
```
**Failure Cases:**
- `404` → Follow-up not found.
- `500` → Error updating follow-up.
---
## **GET /ipd/prescriptions/dispensed**
**Purpose:** Get all dispensed prescriptions (non-pending).
**Model Used:** `IpdFollowUp`
**Query Params (optional):**
```json
{
  "fromDate": "2025-08-10",
  "toDate": "2025-08-16"
}
```
**Success Response:**
```json
{
  "code": 200,
  "followUps": [
    {
      "_id": "...",
      "admissionId": { ... },
      "prescription": [ ... ],
      "pending": false,
      "totalAmount": 100,
      "followUpDate": "2025-08-15"
    }
  ]
}
```
**Failure Cases:**
- `500` → Error fetching dispensed prescriptions.
---
# **IPD Follow-Up Routes Documentation**
## **POST /addFollowUp**
**Purpose:** Add a new follow-up entry for an admitted patient.
**Model Used:** `IpdFollowUp`
**Request Body:**
```json
{
  "admissionId": "64f1c2e48e12ab3456789012",
  "bp": "120/80",
  "temperature": "98.6",
  "pulse": "72",
  "oxygen": "98%",
  "notes": "Patient stable",
  "followUpDate": "2025-08-16",
  "IPaddress": "192.168.1.25",
  "prescription": [
    {
      "tabletName": "Paracetamol",
      "days": "5",
      "dosage": { "morning": "1", "afternoon": "0", "evening": "1" },
      "amount": 10
    }
  ]
}
```
**Validations:**
- `admissionId` is **required**.
- `prescription` items must have `tabletName` and `days`.
**Success Response:**
```json
{
  "message": "Follow-up saved",
  "followUp": { ... }
}
```
**Failure Cases:**
- `500` → Error saving follow-up.
---
## **GET /getFollowUps/:admissionId**
**Purpose:** Get all follow-ups for a specific admission.
**Model Used:** `IpdFollowUp`
**Path Params:**
```json
{
  "admissionId": "64f1c2e48e12ab3456789012"
}
```
**Success Response:**
```json
{
  "followUps": [
    {
      "_id": "...",
      "bp": "120/80",
      "temperature": "98.6",
      "pulse": "72",
      "oxygen": "98%",
      "notes": "Patient stable",
      "admissionId": {
        "_id": "...",
        "patientId": { "name": "John Doe" },
        "doctorId": { "firstName": "Alice", "lastName": "Smith" },
        "ward": { "name": "General Ward" },
        "room": { "roomNumber": "101" },
        "bed": { "bedNumber": "2" }
      }
    }
  ]
}
```
**Failure Cases:**
- `500` → Error fetching follow-ups.
---
## **GET /prescriptions/pending**
**Purpose:** Fetch all pending prescriptions.
**Model Used:** `IpdFollowUp`
**Success Response:**
```json
{
  "code": 200,
  "followUps": [
    {
      "_id": "...",
      "admissionId": { ... },
      "prescription": [ ... ],
      "CreatedBy": "Admin",
      "createdAt": "2025-08-16T12:00:00Z",
      "updatedAt": "2025-08-16T12:10:00Z"
    }
  ]
}
```
**Failure Cases:**
- `500` → Error fetching pending prescriptions.
---
## **PATCH /markAsGiven/:id**
**Purpose:** Mark a prescription as given and update stock.
**Models Used:** `IpdFollowUp`, `Prescription`
**Path Params:**
```json
{
  "id": "64f1c2e48e12ab3456789999"
}
```

**Request Body:**
```json
{
  "prescription": [
    {
      "tabletName": "Paracetamol",
      "quantity": 10,
      "amount": 5
    }
  ]
}
```
**Validations:**
- Prescription must be provided.
- Each prescription item should have `tabletName` and `quantity`.
**Success Response:**
```json
{
  "code": 200,
  "message": "Marked as given and stock updated",
  "followUp": { ... }
}
```
**Failure Cases:**
- `404` → Follow-up not found.
- `500` → Error updating follow-up.
---
## **GET /ipd/prescriptions/dispensed**
**Purpose:** Get all dispensed prescriptions (non-pending).
**Model Used:** `IpdFollowUp`
**Query Params (optional):**
```json
{
  "fromDate": "2025-08-10",
  "toDate": "2025-08-16"
}
```
**Success Response:**
```json
{
  "code": 200,
  "followUps": [
    {
      "_id": "...",
      "admissionId": { ... },
      "prescription": [ ... ],
      "pending": false,
      "totalAmount": 100,
      "followUpDate": "2025-08-15"
    }
  ]
}
```
**Failure Cases:**
- `500` → Error fetching dispensed prescriptions.
# **IPD Follow-Up Routes Documentation**
## **POST /addFollowUp**
**Purpose:** Add a new follow-up entry for an admitted patient.
**Model Used:** `IpdFollowUp`
**Request Body:**
```json
{
  "admissionId": "64f1c2e48e12ab3456789012",
  "bp": "120/80",
  "temperature": "98.6",
  "pulse": "72",
  "oxygen": "98%",
  "notes": "Patient stable",
  "followUpDate": "2025-08-16",
  "IPaddress": "192.168.1.25",
  "prescription": [
    {
      "tabletName": "Paracetamol",
      "days": "5",
      "dosage": { "morning": "1", "afternoon": "0", "evening": "1" },
      "amount": 10
    }
  ]
}
```
**Validations:**
- `admissionId` is **required**.
- `prescription` items must have `tabletName` and `days`.
**Success Response:**
```json
{
  "message": "Follow-up saved",
  "followUp": { ... }
}
```
**Failure Cases:**
- `500` → Error saving follow-up.
---
## **GET /getFollowUps/:admissionId**
**Purpose:** Get all follow-ups for a specific admission.
**Model Used:** `IpdFollowUp`
**Path Params:**
```json
{
  "admissionId": "64f1c2e48e12ab3456789012"
}
```
**Success Response:**
```json
{
  "followUps": [
    {
      "_id": "...",
      "bp": "120/80",
      "temperature": "98.6",
      "pulse": "72",
      "oxygen": "98%",
      "notes": "Patient stable",
      "admissionId": {
        "_id": "...",
        "patientId": { "name": "John Doe" },
        "doctorId": { "firstName": "Alice", "lastName": "Smith" },
        "ward": { "name": "General Ward" },
        "room": { "roomNumber": "101" },
        "bed": { "bedNumber": "2" }
      }
    }
  ]
}
```
**Failure Cases:**
- `500` → Error fetching follow-ups.
---
## **GET /prescriptions/pending**
**Purpose:** Fetch all pending prescriptions.
**Model Used:** `IpdFollowUp`
**Success Response:**
```json
{
  "code": 200,
  "followUps": [
    {
      "_id": "...",
      "admissionId": { ... },
      "prescription": [ ... ],
      "CreatedBy": "Admin",
      "createdAt": "2025-08-16T12:00:00Z",
      "updatedAt": "2025-08-16T12:10:00Z"
    }
  ]
}
```
**Failure Cases:**
- `500` → Error fetching pending prescriptions.
---
## **PATCH /markAsGiven/:id**
**Purpose:** Mark a prescription as given and update stock.
**Models Used:** `IpdFollowUp`, `Prescription`
**Path Params:**
```json
{
  "id": "64f1c2e48e12ab3456789999"
}
```
**Request Body:**
```json
{
  "prescription": [
    {
      "tabletName": "Paracetamol",
      "quantity": 10,
      "amount": 5
    }
  ]
}
```
**Validations:**
- Prescription must be provided.
- Each prescription item should have `tabletName` and `quantity`.
**Success Response:**
```json
{
  "code": 200,
  "message": "Marked as given and stock updated",
  "followUp": { ... }
}
```

**Failure Cases:**
- `404` → Follow-up not found.
- `500` → Error updating follow-up.
---
## **GET /ipd/prescriptions/dispensed**
**Purpose:** Get all dispensed prescriptions (non-pending).
**Model Used:** `IpdFollowUp`
**Query Params (optional):**
```json
{
  "fromDate": "2025-08-10",
  "toDate": "2025-08-16"
}
```
**Success Response:**
```json
{
  "code": 200,
  "followUps": [
    {
      "_id": "...",
      "admissionId": { ... },
      "prescription": [ ... ],
      "pending": false,
      "totalAmount": 100,
      "followUpDate": "2025-08-15"
    }
  ]
}
```
**Failure Cases:**
- `500` → Error fetching dispensed prescriptions.
---
# **IPD Follow-Up Routes Documentation**
## **POST /addFollowUp**
**Purpose:** Add a new follow-up entry for an admitted patient.
**Model Used:** `IpdFollowUp`
**Request Body:**
```json
{
  "admissionId": "64f1c2e48e12ab3456789012",
  "bp": "120/80",
  "temperature": "98.6",
  "pulse": "72",
  "oxygen": "98%",
  "notes": "Patient stable",
  "followUpDate": "2025-08-16",
  "IPaddress": "192.168.1.25",
  "prescription": [
    {
      "tabletName": "Paracetamol",
      "days": "5",
      "dosage": { "morning": "1", "afternoon": "0", "evening": "1" },
      "amount": 10
    }
  ]
}
```
**Validations:**
- `admissionId` is **required**.
- `prescription` items must have `tabletName` and `days`.
**Success Response:**
```json
{
  "message": "Follow-up saved",
  "followUp": { ... }
}
```

**Failure Cases:**
- `500` → Error saving follow-up.
---
## **GET /getFollowUps/:admissionId**
**Purpose:** Get all follow-ups for a specific admission.
**Model Used:** `IpdFollowUp`
**Path Params:**
```json
{
  "admissionId": "64f1c2e48e12ab3456789012"
}
```
**Success Response:**
```json
{
  "followUps": [
    {
      "_id": "...",
      "bp": "120/80",
      "temperature": "98.6",
      "pulse": "72",
      "oxygen": "98%",
      "notes": "Patient stable",
      "admissionId": {
        "_id": "...",
        "patientId": { "name": "John Doe" },
        "doctorId": { "firstName": "Alice", "lastName": "Smith" },
        "ward": { "name": "General Ward" },
        "room": { "roomNumber": "101" },
        "bed": { "bedNumber": "2" }
      }
    }
  ]
}
```
**Failure Cases:**
- `500` → Error fetching follow-ups.
---
## **GET /prescriptions/pending**
**Purpose:** Fetch all pending prescriptions.
**Model Used:** `IpdFollowUp`
**Success Response:**
```json
{
  "code": 200,
  "followUps": [
    {
      "_id": "...",
      "admissionId": { ... },
      "prescription": [ ... ],
      "CreatedBy": "Admin",
      "createdAt": "2025-08-16T12:00:00Z",
      "updatedAt": "2025-08-16T12:10:00Z"
    }
  ]
}
```
**Failure Cases:**
- `500` → Error fetching pending prescriptions.
---
## **PATCH /markAsGiven/:id**
**Purpose:** Mark a prescription as given and update stock.
**Models Used:** `IpdFollowUp`, `Prescription`
**Path Params:**
```json
{
  "id": "64f1c2e48e12ab3456789999"
}
```
**Request Body:**
```json
{
  "prescription": [
    {
      "tabletName": "Paracetamol",
      "quantity": 10,
      "amount": 5
    }
  ]
}
```
**Validations:**
- Prescription must be provided.
- Each prescription item should have `tabletName` and `quantity`.

**Success Response:**
```json
{
  "code": 200,
  "message": "Marked as given and stock updated",
  "followUp": { ... }
}
```
**Failure Cases:**
- `404` → Follow-up not found.
- `500` → Error updating follow-up.
---
## **GET /ipd/prescriptions/dispensed**
**Purpose:** Get all dispensed prescriptions (non-pending).
**Model Used:** `IpdFollowUp`
**Query Params (optional):**
```json
{
  "fromDate": "2025-08-10",
  "toDate": "2025-08-16"
}
```
**Success Response:**
```json
{
  "code": 200,
  "followUps": [
    {
      "_id": "...",
      "admissionId": { ... },
      "prescription": [ ... ],
      "pending": false,
      "totalAmount": 100,
      "followUpDate": "2025-08-15"
    }
  ]
}
``
**Failure Cases:**
- `500` → Error fetching dispensed prescriptions.
---
Contact photo
From anantjoshi@shriramsoftwares.com on 2025-08-16 06:17
Details Headers
# **IPD Follow-Up Routes Documentation**

## **POST /addFollowUp**
**Purpose:** Add a new follow-up entry for an admitted patient.
**Model Used:** `IpdFollowUp`

**Request Body:**
```json
{
  "admissionId": "64f1c2e48e12ab3456789012",
  "bp": "120/80",
  "temperature": "98.6",
  "pulse": "72",
  "oxygen": "98%",
  "notes": "Patient stable",
  "followUpDate": "2025-08-16",
  "IPaddress": "192.168.1.25",
  "prescription": [
    {
      "tabletName": "Paracetamol",
      "days": "5",
      "dosage": { "morning": "1", "afternoon": "0", "evening": "1" },
      "amount": 10
    }
  ]
}
```

**Validations:**
- `admissionId` is **required**.
- `prescription` items must have `tabletName` and `days`.

**Success Response:**
```json
{
  "message": "Follow-up saved",
  "followUp": { ... }
}
```

**Failure Cases:**
- `500` → Error saving follow-up.

---

## **GET /getFollowUps/:admissionId**
**Purpose:** Get all follow-ups for a specific admission.
**Model Used:** `IpdFollowUp`

**Path Params:**
```json
{
  "admissionId": "64f1c2e48e12ab3456789012"
}
```
**Success Response:**
```json
{
  "followUps": [
    {
      "_id": "...",
      "bp": "120/80",
      "temperature": "98.6",
      "pulse": "72",
      "oxygen": "98%",
      "notes": "Patient stable",
      "admissionId": {
        "_id": "...",
        "patientId": { "name": "John Doe" },
        "doctorId": { "firstName": "Alice", "lastName": "Smith" },
        "ward": { "name": "General Ward" },
        "room": { "roomNumber": "101" },
        "bed": { "bedNumber": "2" }
      }
    }
  ]
}
``
**Failure Cases:**
- `500` → Error fetching follow-ups.
---
## **GET /prescriptions/pending**
**Purpose:** Fetch all pending prescriptions.
**Model Used:** `IpdFollowUp`

**Success Response:**
```json
{
  "code": 200,
  "followUps": [
    {
      "_id": "...",
      "admissionId": { ... },
      "prescription": [ ... ],
      "CreatedBy": "Admin",
      "createdAt": "2025-08-16T12:00:00Z",
      "updatedAt": "2025-08-16T12:10:00Z"
    }
  ]
}`

**Failure Cases:**
- `500` → Error fetching pending prescriptions.
---
## **PATCH /markAsGiven/:id**
**Purpose:** Mark a prescription as given and update stock.
**Models Used:** `IpdFollowUp`, `Prescription`
**Path Params:**
```json
{
  "id": "64f1c2e48e12ab3456789999"
}
```
**Request Body:**
```json
{
  "prescription": [
    {
      "tabletName": "Paracetamol",
      "quantity": 10,
      "amount": 5
    }
  ]
}
```
**Validations:**
- Prescription must be provided.
- Each prescription item should have `tabletName` and `quantity`.
**Success Response:**
```json
{
  "code": 200,
  "message": "Marked as given and stock updated",
  "followUp": { ... }
}
```
**Failure Cases:**
- `404` → Follow-up not found.
- `500` → Error updating follow-up.
---
## **GET /ipd/prescriptions/dispensed**
**Purpose:** Get all dispensed prescriptions (non-pending).
**Model Used:** `IpdFollowUp`
**Query Params (optional):**
```json
{
  "fromDate": "2025-08-10",
  "toDate": "2025-08-16"
}
```
**Success Response:**
```json
{
  "code": 200,
  "followUps": [
    {
      "_id": "...",
      "admissionId": { ... },
      "prescription": [ ... ],
      "pending": false,
      "totalAmount": 100,
      "followUpDate": "2025-08-15"
    }
  ]
}
```
**Failure Cases:**
- `500` → Error fetching dispensed prescriptions.

---
# IPD Discharge Routes Documentation
## **File:** `routes/ipdRoutes.js`
### **GET /ipd/admission/:id**
**Purpose:** Fetch admission details by ID, including patient, doctor, and ward information with calculated charges.
**Model Used:** `IpdAdmission`
**Auth:** None (can be secured if needed).
**Success Response:**
```json
{
  "_id": "64f1c2e48e12ab3456789012",
  "patientName": "John Doe",
  "patientId": {
    "_id": "64f1c2e48e12ab3456789001",
    "patientID": "P123",
    "name": "John",
    "mobile": "9876543210"
  },
  "ipdAdmissionId": "64f1c2e48e12ab3456789012",
  "doctorName": "Dr. Smith",
  "department": "Cardiology",
  "admissionDate": "2023-09-01T00:00:00.000Z",
  "wardChargesPerDay": 500,
  "bedCharge": 2500,
  "extraBills": [],
  "payment": 2500
}
```
**Failure Cases:**
* `404` → Admission not found.
* `500` → Server error.
---

### **POST /ipd/discharge/:admissionId**
**Purpose:** Discharge a patient and create a discharge record.
**Model Used:** `IpdAdmission`, `IpdDischarge`
**Auth:** Requires `verifyToken`.
**Request Body:**
```json
{
  "presentingComplaints": "Chest pain",
  "keyFindings": "High BP",
  "course": "Improved after treatment",
  "payment": 5000,
  "sessionId": "64f1c2e48e12ab3456789333",
  "mlcNumber": "MLC123",
  "firNumber": "FIR456"
}
```

**Success Response:**
```json
{
  "message": "Patient discharged successfully",
  "admission": { ... }
}
```
**Failure Cases:**
* `404` → Admission not found.
* `500` → Internal server error.
---
### **GET /ipd/getDischarge/:admissionId**
**Purpose:** Fetch discharge details for a given admission.
**Model Used:** `IpdDischarge`
**Auth:** Requires `verifyToken`.
**Success Response:**
```json
{
  "discharge": {
    "_id": "64f1c2e48e12ab3456789999",
    "admissionId": "64f1c2e48e12ab3456789012",
    "patientId": {
      "_id": "64f1c2e48e12ab3456789001",
      "name": "John Doe",
      "mobile": "9876543210"
    },
    "doctorId": {
      "_id": "64f1c2e48e12ab3456789002",
      "firstName": "Dr.",
      "lastName": "Smith"
    },
    "department": "Cardiology",
    "admissionDate": "2023-09-01T00:00:00.000Z",
    "dischargeDate": "2023-09-05T00:00:00.000Z",
    "presentingComplaints": "Chest pain",
    "keyFindings": "High BP",
    "course": "Improved after treatment",
    "payment": 5000,
    "mlcNumber": "MLC123",
    "firNumber": "FIR456",
    "createdAt": "2023-09-05T12:00:00.000Z",
    "updatedAt": "2023-09-05T12:00:00.000Z"
  }
}
```
**Failure Cases:**
* `404` → Discharge record not found.
* `500` → Internal server error.
---











