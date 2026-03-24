# 📘 Frontend Component Documentation:
#*Role* : **Superadmin**
# 🔹 Component Name- AddDepartment

# 🔹 Purpose
This component allows authenticated users to:  
Add a new Department to the hospital system.  
Add a new Role to the hospital system.
# 🔹 Key Features
Tab-based form layout using Material UI  
Dynamic form inputs based on user selection  
Online/offline detection and handling  
JWT-based session validation  
SweetAlert notifications on success and failure  
Floating medical icons for UI enhancement

# 🔹 Tabs and Forms

# 🏥 Add Department (UI)
This tab is used to add a hospital department.  
User can select from a predefined department list or choose "Other (Add New)" to enter a new department.

# 👤 Add Role (UI)
This tab is used to add a hospital staff role.  
User can select from a predefined role list or choose "Other (Add New)" to enter a new role.

# 🔹 Form Fields
# 🔷 Department Form Fields
**department** — Dropdown to select a predefined department or "Other (Add New)"  
**customDepartment** — Text input shown only if "Other (Add New)" is selected

# 🔶 Role Form Fields
**role** — Dropdown to select a predefined role or "Other (Add New)"  
**customRole** — Text input shown only if "Other (Add New)" is selected
# 🔹 Axios API Calls
# ✅ Verify Session
## Method- `GET`
## Endpoint
`/api/verify-session`
## Headers
- Authorization: Bearer token  
- x-session-id: sessionId
## Purpose
Checks whether the session is valid and the token is active.
---
# 🔐 Auto Logout
## Method- `POST`
## Endpoint
`/api/logout`
## Payload
```json
{
  "sessionId": "your_session_id",
  "status": "terminated"
}
```
## Purpose
Logs the user out if unauthorized or session is invalid.

---
# Add Department
## Method
`POST`
## Endpoint
`/department/addDepartment`
## Headers
- Authorization: Bearer token  
- x-session-id: sessionId
## Payload
```json
{
  "departmentName": "value"
}
```
## Response
Shows SweetAlert on success (`201`) or failure.
---
# Add Role
## Method
`POST`
## Endpoint
`/role/addRole`
## Headers
- Authorization: Bearer token
## Payload
```json
{
  "roleName": "value"
}
```
## Response
Shows SweetAlert on success (`201`) or if role already exists.
---
# 🔧 Other Functionalities
# 🔌 Online/Offline Detection
Automatically detects network connectivity and displays a message when offline.
# 🚫 Unauthorized Access
Logs out user and redirects to login if session or token is invalid.
# 💠 Floating Icons
Shows medical icons based on selected tab — `LocalHospitalIcon` for department, `PersonAddAlt1Icon` for role.
# 🎨 Material UI Layout
Responsive layout with clean Material UI styling using components like `Paper`, `Tabs`, `TextField`, `Button`, etc.

----------------------------------
## 🔹 Component Name- **DepartmentList**
## 🔹 Purpose
This component is responsible for managing the display, search, update, and deletion of hospital departments.
## 🔹 Key Features
- Fetch and display department list from API
- Edit and update existing departments
- Delete departments with confirmation
- Search functionality for filtering departments
- Responsive design using Material UI
- Online/offline detection and UI response
- SweetAlert for user interaction feedback
## 🔹 State Variables
- `departments`: Stores the list of departments from the API
- `editDepartment`: Stores the ID of the department being edited
- `newDepartmentName`: Temporary state for the new name during editing
- `searchTerm`: Stores the search input
- `isOnline`: Tracks the online/offline status

## 🔹 API Calls
### ✅ Get Departments
#### Method
`GET`
#### Endpoint
`/department/getDepartment`
#### Headers
```json
{
  "Authorization": "Bearer <token>"
}
```
#### Purpose
Fetches the list of departments from the backend.
---
### ❌ Delete Department
#### Method- `DELETE`
#### Endpoint
`/department/deleteDepartment/:id`
#### Headers
```json
{
  "Authorization": "Bearer <token>"
}
```
#### Purpose
Deletes a department by its ID.
---
### ✏️ Edit Department
#### Method
`PUT`
#### Endpoint
`/department/editDepartment/:id`
#### Headers
```json
{
  "Authorization": "Bearer <token>"
}
```
#### Payload
```json
{
  "departmentName": "New Department Name"
}
```
#### Purpose
Updates the department name.
---
## 🔹 Other Functionalities
### 🔍 Search
Search input filters departments in real-time using the search term.
### 🔌 Online/Offline Detection
Tracks connectivity status and shows a message when the app is offline.
### 🧾 UI Components Used
- `Card`, `CardContent`, `TextField`, `Typography`, `Button`, `Divider`, `IconButton`
- Icons: `EditIcon`, `DeleteIcon`, `SearchIcon`
- Conditional rendering for update form
### 📱 Responsive Design
- Uses `useMediaQuery` to adjust layout on smaller screens
### 🚨 Alerts
- SweetAlert used for success, error, and confirmation prompts.
---
## 🔹 Component Name- `HealthManagement`
## 🔹 Purpose
This component enables authenticated users to manage **Prescriptions**, **Diagnoses**, and **Lab Tests** via a tab-based form interface. It supports real-time online/offline detection, session verification, and auto logout functionality.
---

## 🔹 Tabs and Functionalities
### 1. Prescription Tab
- Input Fields:
  - Tablet Name (required)
  - Quantity (required)
  - Dosage in mg (required)
  - Description (optional)
- Endpoint: `POST /prescriptions/addprescriptions`
### 2. Diagnosis Tab
- Input Fields:
  - Test Name (required)
  - Description (optional)
- Endpoint: `POST /diagnosis/addDiagnosis`
### 3. Lab Test Tab
- Input Fields:
  - Test Name (required)
  - Description (optional)
- Endpoint: `POST /labtests/addLabTest`
---
## 🔹 Form Features
- Material UI components used for layout and styling.
- `Tabs` for separating form types.
- Validations for required fields.
- CircularProgress indicator on submit.
- SweetAlert for success and error feedback.

---
## 🔹 Online/Offline Detection
- Uses `navigator.onLine` and event listeners to monitor connection status.
- Displays an Offline card UI when disconnected from the internet.
---
## 🔹 Token Verification and Auto Logout
- Verifies session using `GET /api/verify-session`
- Automatically logs out and removes credentials using `POST /api/logout` when unauthorized.
- Redirects to login with SweetAlert warning.
---
## 🔹 UI Enhancements
- Background waves and floating medical icons using SVG.
- Centered paper form with icon badge on top.
- Responsive layout for all screen sizes.
---
## 🔹 State Management
- Form state is managed per tab using the `useState` hook.
- Redux is used to access auth details (`token`, `isAuthenticated`, `role`).
---
## 🔹 Error Handling
- SweetAlert used for handling success and failure states.
- Form validations show inline error messages.
---
## 🔹 Dependencies Used
- `@mui/material`
- `@mui/icons-material`
- `axios`
- `sweetalert2`
- `react-redux`
- `react-router-dom`
------------------------------
# HealthManagementList Component Documentation

This component displays a tab-based UI to manage and list **Prescriptions**, **Diagnoses**, and **Lab Tests**. It includes functionality to **search**, **edit**, and **delete** each item, with session validation and offline detection.

---

## 🔐 Session Validation & Logout

- **Token & Session Check**: On component mount, it verifies the token and session ID stored in localStorage by making a request to `/api/verify-session`.
- **Auto Logout**: If the session is invalid, it triggers a POST request to `/api/logout` and removes session info from localStorage. A SweetAlert prompts the user to login again.

---

## 🌐 Online/Offline Detection

- Uses `navigator.onLine` to track connectivity.
- Listens to browser `online` and `offline` events and displays an offline message UI if disconnected.

---
## 🧠 State Variables
- `activeTab`: Tracks the selected tab.
- `prescriptions`, `diagnoses`, `labTests`: Stores fetched records.
- `isOnline`, `isTokenValid`, `loading`, `searchTerm`: Control logic for connectivity, session, and UI behavior.
---

## 🗃️ Data Fetching

- Uses `Promise.all()` to fetch all three sets of records (`/prescriptions`, `/diagnosis`, `/labtests`).
- Authorization handled by passing JWT token in headers.
---
## 🔍 Search Functionality
- A common search bar filters the list based on `tabletName`, `testNames`, or `testName` depending on the active tab.
---
## ❌ Delete Operation
- Displays SweetAlert confirmation before deletion.
- Sends a DELETE request to:
  - `/prescriptions/deletePrescription/:id`
  - `/diagnosis/deleteDiagnosis/:id`
  - `/labtests/deleteLabTest/:id`
- Updates the state locally after successful deletion.
---

## ✏️ Edit Operation
- Clicking the **Edit** icon navigates to the respective edit page using React Router:
  - `/editPrescription/:id`
  - `/editDiagnosis/:id`
  - `/editLabTest/:id`
---
## 🖼️ UI Design
- Responsive layout using MUI Grid, Tabs, and Cards.
- Background SVG wave used as a decorative visual layer.
- Icons: Edit and Delete icons from Material UI.
- TextField with `InputAdornment` for search.

---
## 🧩 Dependencies
- `axios`, `react-redux`, `react-router-dom`, `sweetalert2`, `react-toastify`, `@mui/material`
---
## 🔄 Tabs
- Tab 0: **Prescription List**
- Tab 1: **Diagnosis List**
- Tab 2: **Lab Test List**
---
## 🚫 Offline UI
If the app detects offline status, it renders a centered Card with a message "You're offline. Please reconnect."
---
# 🧾 CreateStaff Component Documentation

## 📁 File: CreateStaff.jsx
### 📌 Overview
The `CreateStaff` component allows authenticated admins to create a new staff member profile in the hospital management system. It includes a fully responsive form with validations, file upload (for staff photo), dynamic dropdowns (for role and department), offline detection, and session validation using token and session ID. It is built using React and Material UI components.
---

### 🔐 Authentication and Session Handling
When the component mounts, it validates the current user's session by checking both the JWT token and session ID stored in local storage. It sends a GET request to the `/api/verify-session` endpoint using headers that include the Bearer token and session ID. If the session is invalid or missing, the user is automatically logged out. This is done by calling the `/api/logout` endpoint with the session ID, clearing the localStorage values, dispatching the logout Redux action, and then redirecting the user to the login page using SweetAlert with a friendly message.

---
### 🌐 Online/Offline Detection
The component uses the `navigator.onLine` property and event listeners (`online` and `offline`) to determine the internet connection status. If the device is offline, the entire page is replaced with a centered card showing an "Offline" message, preventing any interaction with the form until the user reconnects.
---

### 📝 Form Fields and Validation
The form collects the following staff information:
- First name and last name are required text inputs.
- Mobile number must be a valid 10-digit number and is validated using a regular expression.
- Email is validated using a basic email pattern.
- Role and department are dropdowns dynamically fetched from the server.
- Date of Birth and Date of Appointment are date fields with Material UI date pickers.
- Gender and blood group are selected from dropdowns.
- Address is a multi-line text input.
- Place of Domicile is an optional text field.
- A photo upload input accepts only JPG and PNG formats, and shows a preview using an Avatar component once uploaded.

Validation is handled using a custom `validate()` function, which checks all required fields and returns an object containing error messages, which are then displayed as helper text on each field.

---

### 📤 Form Submission Logic
When the form is submitted:
1. The `validate()` function is first called. If errors exist, the user is alerted through field-wise helper text and form submission is halted.
2. A new `FormData` object is created and populated with the form values, including the uploaded file.
3. A POST request is made to the `/staff/staffCreate` endpoint with the form data and token in the headers.
4. If the response contains duplication errors related to mobile or email, those fields are highlighted, and a warning SweetAlert is shown.
5. On successful submission, a success SweetAlert is displayed, and the page reloads to reset the form.

---

### 🧪 Dynamic Dropdown Data Fetch
Two API calls are made on component mount to fetch available roles and departments:
- `/department/getDepartment`: returns active departments.
- `/role/getRole`: returns active roles.

The responses are mapped into objects with `label` and `value` keys, which are used to populate Material UI `Select` components for both dropdowns.

---

### 🎨 UI Design and Responsiveness

The UI is built using Material UI's `Box`, `Card`, `Grid`, `Typography`, and `Button` components. Each field is rendered one per row using a vertical grid layout, optimized for responsiveness across devices. The page includes:

- A header and sidebar layout for consistency across the app.
- A decorative SVG background using layered gradient waves, scattered white medical-themed icons (crosses, bubbles, pills, ECG lines, etc.), which enhance the visual appeal of the form page.
- A floating blue circular icon with a `PersonAddIcon` at the top center of the card to symbolize staff creation.

---

### ⚠️ Error Handling and SweetAlerts

The form includes rich error handling using both inline field validation and SweetAlert popups:
- SweetAlerts are triggered on success, warning (for duplicate fields), and failure (for API errors).
- A special SweetAlert is used when the token or session is invalid to notify the user and force re-login.

---

### 🧑‍💻 Redux and State Management

This component uses Redux to access authentication data:
- The `token`, `sessionId`, `role`, and `isAuthenticated` values are fetched from the `auth` slice of Redux state.
- The `logout` action is dispatched in case of session invalidation or unauthorized access.

State is also managed locally via `useState` for form data, dropdown options, preview images, errors, and online/offline status.

---

### 📦 API Endpoints Used

- `GET /api/verify-session` – Verifies token and session ID.
- `POST /api/logout` – Ends user session on auto-logout.
- `GET /department/getDepartment` – Fetches department list.
- `GET /role/getRole` – Fetches role list.
- `POST /staff/staffCreate` – Submits staff form with uploaded photo.

---

### ✅ Additional Notes

- The component uses a `CircularProgress` loader inside the submit button to indicate form submission in progress.
- Uses modern HTML5 input types like `date`, and `file`.
- Uses `accept="image/jpeg,image/png"` to restrict file types.
- The entire form reloads on successful creation to reset all fields and state.
- Handles real-world edge cases like duplicate email/mobile and offline users.

---
# 👥 StaffList Component Documentation

## 📁 File: StaffList.jsx

### 📌 Overview

The `StaffList` component is responsible for displaying a searchable and actionable list of all hospital staff members. It is part of the HMS (Hospital Management System) admin panel and includes features such as session validation, role-based authorization, search functionality, delete/edit options, email sending, and viewing detailed staff cards. The UI is built with Material UI and includes a responsive layout with modern visuals and background SVG waves.

---

### 🔐 Authentication and Session Management

When the component mounts, it validates the user’s session using a JWT token and a session ID stored in `localStorage`. It sends a `GET` request to `/api/verify-session` with the `Authorization` and `x-session-id` headers. If the token or session is invalid, the component triggers auto-logout, clears localStorage, dispatches the Redux logout action, and redirects the user to the login page using SweetAlert with a warning message.

---

### 🌐 Online/Offline Detection

The component listens to `online` and `offline` browser events to detect internet connectivity status. If the user is offline, the main UI is replaced with a centered card message indicating that the user is disconnected. This prevents the user from interacting with the page while offline.

---

### 🔍 Staff List Fetching and Display
Upon mounting and once the session is validated, the component fetches the staff list using a `GET` request to the `/staff/list` endpoint. The response is stored in two states: `staffList` (original list) and `filteredStaff` (used for search filtering). Each staff member's details such as name, contact, email, role, department, gender, and photo are displayed in a custom HTML table.

Photos are shown using Material UI’s `Avatar` component. If no photo is present, “N/A” is displayed instead.

---

### 🔎 Search Functionality
The search bar filters staff records based on three fields: first name, mobile number, and email. The `handleSearch` function listens to changes in the input and filters the `staffList`, storing the result in `filteredStaff`.

---

### ✏️ Actions for Each Staff Record
Each staff record has an actions menu, represented by a `MoreVertIcon`. When clicked, it opens a contextual `Menu` with the following options:
- **Edit**: Navigates to the `/editStaff/:id` route using React Router.
- **Delete**: Prompts a SweetAlert confirmation, then sends a `DELETE` request to `/staff/delete/:id`. On success, it removes the record from both lists.
- **Send Email**: Sends a `POST` request to `/staff/sendEmail` with the staff data. Displays a success or error SweetAlert based on the response.
- **View Card**: Navigates to a detailed view of the staff member using `/staffCard/:id`.
---

### 🎨 UI and Layout
The UI includes:
- A floating circular icon at the top of the card with a badge icon, styled in blue.
- A card layout containing the title “Staff List”, search bar, and responsive table.
- A dynamic SVG background with layered wave gradients (`wave1`, `wave2`, `wave3`) and scattered white icons representing medical elements like pills, ECG lines, crosses, stethoscopes, and thermometers.
- The design is fully responsive across devices, with paddings and spacings adjusted for mobile and desktop.
---

### ⚙️ Redux and Role-Based Checks

The component accesses Redux state to retrieve the user’s authentication status, token, role, and session ID. It also uses the `logout` action to handle unauthorized access. Role-based access is enforced by verifying `userRole` from the Redux store and invalidating the session if it is missing or incorrect.
---

### ⚠️ Error Handling

SweetAlert2 is used for all confirmation dialogs and error messages. This includes:
- Unauthorized access alerts
- Delete confirmations
- Fetch failures
- Email send errors
- Fallback alerts when a staff record is not found

---
### 📦 API Endpoints Used

- `GET /api/verify-session` – Verifies session and token.
- `POST /api/logout` – Terminates the current session.
- `GET /staff/list` – Fetches all staff members.
- `DELETE /staff/delete/:id` – Deletes a staff record.
- `POST /staff/sendEmail` – Sends an email to a staff member.
---

### ✅ Additional Features
- Responsive SVG wave background for visual aesthetics.
- Full offline detection and visual fallback.
- Search bar with real-time filtering.
- Role and department information shown in plain text.
- Avatar preview for uploaded photos.
- Neatly structured layout with consistent spacing and theme.

---
**

# 🔹 Component Name - AppointmentList

## 🔹 Purpose
The `AppointmentList` component manages the **display**, **search**, **assignment**, **closure**, and **PDF generation** of hospital appointments.  
It includes online/offline detection, JWT-based session validation, and user-friendly alerts using SweetAlert.

## 🔹 Key Features
- Fetch and display today's appointments (with optional date filtering)
- Assign appointments to doctors
- Close or permanently delete appointments
- Download single or all appointment PDFs
- SweetAlert for confirmation, success, and error feedback
- Online/offline detection and offline fallback UI
- JWT token and session ID validation on mount
- Responsive Material UI design

---

## 🔹 State Management
- `appointments` – Stores the fetched appointment list  
- `filteredAppointments` – Stores the list filtered via search  
- `searchTerm` – Holds user input for search filtering  
- `startDate` / `endDate` – Date filters for appointment fetching  
- `closeReason` – Stores the input reason for appointment closure  
- `currentPage` – Controls pagination  
- `anchorEl` / `selectedAppt` – Manage dropdown menu actions  
- `loadingPDF` – Controls loading spinner during PDF download  
- `isTokenValid`, `isAuthenticated`, `isOnline`, `userRole` – Auth and connectivity logic

---

## 🔹 Online/Offline Detection
- Listens to browser events `online` and `offline`
- Displays a centered card with "🚫 Offline" message if no internet connection is detected
- Prevents interaction while offline

---

## 🔐 Authentication and Session Validation
- On component mount, validates the session via:
  - **GET** `/api/verify-session`  
  - Uses headers: `Authorization: Bearer <token>`, `x-session-id`
- If session is invalid:
  - Sends **POST** `/api/logout` with payload `{ sessionId, status: "terminated" }`
  - Dispatches `logout()` Redux action
  - Displays SweetAlert and redirects to login page

---

## 🔹 Search Functionality
- Real-time search filters appointments based on:
  - Patient name
  - Department
  - Doctor name

---

## 🔹 Actions & Functionality

### ✅ Fetch Appointments
- **GET** `/appointments/getTodayAppointments`  
- Accepts optional query parameters: `startDate`, `endDate`  
- Stores results in `appointments` and `filteredAppointments` state

---

### 📥 Download All Today’s Appointments PDF
- **GET** `/appointments/generateTodayAppointmentsPdf`  
- ResponseType: `blob`  
- Downloads the file as `Today_Appointments.pdf`

---

### 📥 Download Single Appointment PDF
- **GET** `/consultations/generateConsultationPdf/:appointmentID`  
- ResponseType: `blob`  
- Downloads as `Consultation_<appointmentID>.pdf`

---

### 👨‍⚕️ Assign to Doctor
- **PUT** `/appointments/assignToDoctor/:id`  
- Marks the appointment status as `consult`

---

### 🚫 Close Appointment (with reason)
- **PUT** `/appointments/closeAppointment/:id`  
- Payload: `{ reason: "<reason text>" }`  
- Updates appointment status to `closed` and stores `closedReason`

---

### ❌ Permanently Delete Appointment
- **DELETE** `/appointments/permanentDelete/:id`  
- Removes appointment from database

---

## 🔹 Menu Actions (Dropdown per Row)
Each appointment has a three-dot (`MoreVertIcon`) menu with the following options:
- **Assign** → Assign to Doctor  
- **Close** → Opens dialog to input reason and close  
- **Delete** → Permanently delete the appointment  
- **Download** → Download consultation PDF

---

## 🔹 Pagination
- Uses Material UI `Pagination` component
- Displays 10 appointments per page
- Updates filtered list based on current page and search term

---

## 🔹 UI Design and Responsiveness
- Built with Material UI components (`Card`, `Typography`, `Grid`, `Table`, `Dialog`, etc.)
- Uses conditional rendering for loading states and offline view
- SweetAlert used for all alerts and confirmations
- Fully responsive and clean layout

---

## 🔹 Error Handling
- All API failures show SweetAlert error prompts
- PDF errors, unauthorized access, and invalid form inputs are handled gracefully

---

## 📦 Dependencies Used
- `@mui/material`  
- `@mui/icons-material`  
- `axios`  
- `sweetalert2`  
- `react-redux`  
- `react-router-dom`

---

## ✅ Additional Notes
- Tokens and session ID are stored in `localStorage`
- Redux state is used for auth validation (`token`, `isAuthenticated`, `role`)
- All user actions are logged to the console for debugging
- All state updates re-render the filtered list accordingly
-----------

# 🔹 Component Name - WalkInAppointment
## 🔹 Purpose
The `WalkInAppointment` component enables authorized users to **book walk-in appointments** for patients.  
It supports **patient search by mobile**, **auto-fill existing patient details**, **doctor/department assignment**, **fee entry**, and **appointment slip PDF generation**.

---
## 🔹 Key Features
- Patient search by 10-digit mobile number
- Auto-fill patient data if found
- Appointment creation for walk-in patients
- Consultation fee and optional vitals input
- PDF generation for appointment slip
- JWT-based session validation
- SweetAlert and ConfirmAlert interactions
- Online/offline detection with fallback UI
- Fully responsive Material UI design

---

## 🔹 Form Fields

- **Mobile** – 10-digit input; used to search patient
- **Name** – Text input (auto-filled if patient found)
- **Age** – Numeric input (auto-filled if patient found)
- **Gender** – Dropdown using `react-select`
- **Blood Group** – Optional dropdown
- **Appointment Date** – Date picker (future date required)
- **Department** – Dropdown; loads dynamically
- **Doctor** – Dropdown; filters based on selected department
- **Consultation Fee** – Numeric input (required)
- **Refer By** – Optional text field
- **Reason** – Optional text field
- **BP Level / Oxygen Level** – Optional inputs
- **Register Patient** – Checkbox (auto-unchecked if existing patient)
- **Appointment Type** – Pre-set to `"WalkIn"`

---

## 🔹 State Management

- `formData`: Main form fields  
- `searchQuery`: Stores mobile input  
- `doctors`, `departments`: Lists fetched from API  
- `errors`: Tracks form validation errors  
- `loading`: Boolean for submit loader  
- `loadingSlip`: Boolean for PDF loader  
- `patientFound`: Flag indicating if patient was auto-filled  
- `isTokenValid`, `isOnline`: Connectivity and auth tracking

---

## 🔐 Authentication and Session Validation

- On mount, session is verified using:
  - **GET** `/api/verify-session`  
  - Headers: `Authorization: Bearer <token>`, `x-session-id`
- If session is invalid:
  - Logs out user via **POST** `/api/logout`
  - Clears localStorage and Redux store
  - Redirects to login with SweetAlert

---

## 🔌 Online/Offline Detection

- Uses `navigator.onLine` with `online` and `offline` listeners  
- If offline, renders a centered card with a warning message  
- Disables full UI while offline

---

## 🔍 Patient Search

- On entering a 10-digit mobile number:
  - **GET** `/patients/searchPatient?mobile=xxxxxxxxxx`
  - If found, auto-fills form with patient data  
  - If not found, leaves fields empty

---

## 📥 Fetch Doctors & Departments

- **GET** `/staff/DoctorList`  
- Filters `doctors` by department  
- Generates unique department list from doctor data

---

## 📋 Form Validation

- Mobile: Must be 10 digits  
- Name: Alphabetic only  
- Age: Positive integer  
- Appointment Date: Cannot be in the past  
- Department: Required  
- Consultation Fee: Required and numeric

---

## 📝 Appointment Submission

- **POST** `/appointments/createAppointment`  
- Payload: All `formData` fields  
- On success:
  - SweetAlert confirms success
  - Opens ConfirmAlert asking to generate appointment slip
  - Resets form fields

---
## 📄 Appointment Slip PDF
- If user confirms:
  - **GET** `/appointments/generateAppointmentPdf/:appointmentId`
  - PDF is opened in a new tab using `blob` response

---
## 🔧 Other Functionalities
- **Controlled Inputs**: Form fields validated with regex  
- **Conditional Doctor Dropdown**: Based on selected department  
- **React-Select** used for gender, blood group, doctor, department  
- **Custom select styles** applied for consistency  
- **ConfirmAlert** used for slip generation prompt  
- **SweetAlert** used for success, error, and warnings
---

## 🧪 Input Restrictions
- Name, ReferBy: Alphabetic, underscores, hyphens only  
- Mobile: Max 10 digits  
- Age: Max 3 digits  
- Fee: Max 5 digits  
- All inputs restricted via `onChange` regex checks
---

## 🎨 UI and Layout
- Built using Material UI components (`Card`, `Grid`, `TextField`, `Typography`, `Button`)  
- EventNoteIcon used as a floating icon (can be centered if needed)  
- Centered layout with padding and spacing  
- Responsive design for all screen sizes

---
## ⚙️ Redux Integration
- Uses Redux to fetch:
  - `token`, `role`, `isAuthenticated`
- Dispatches `logout` action on unauthorized access

---
## 📦 API Endpoints Used
- `GET /api/verify-session` – Validates token & session  
- `POST /api/logout` – Ends session  
- `GET /patients/searchPatient` – Finds existing patient by mobile  
- `GET /staff/DoctorList` – Fetches available doctors  
- `POST /appointments/createAppointment` – Creates new appointment  
- `GET /appointments/generateAppointmentPdf/:id` – Generates PDF slip

---
## ✅ Additional Notes
- Form resets after successful submission  
- Offline UI prevents user interaction until connection restored  
- Real-time mobile validation and patient search  
- Clean alert UX using SweetAlert and ConfirmAlert  
- Full support for both new and existing patients
------------

**📄 Filename:** `IPDAdmissions.jsx`  

## 📌 Description:
This component manages In-Patient Department (IPD) admissions, discharges, follow-ups, and generates discharge & follow-up PDFs. It also fetches available beds, wards, rooms, and handles patient admission workflows.
---
## ✅ Features:
- Fetches consultations eligible for IPD admission
- Admit patient to ward-room-bed with date selection
- Discharge patient with summary, follow-up, and payment
- Generate and download discharge PDF
- Add and fetch follow-up vitals with prescription
- Download follow-up PDF summary
- Validates fields before submission
- Uses React, Axios, Redux, SweetAlert2, jsPDF, Material UI
----------
## 📡 API Endpoints Used:
- `/ipd/ipdMarkedConsultations (GET) - Fetch consultations marked for IPD`
- `/ipd/admitPatient (POST) - Admit patient to IPD`
- `/ipd/admission/:id (GET) - Fetch admission details`
- `/ipd/discharge/:id (POST) - Submit discharge info`
- `/ipd/getDischarge/:id (GET) - Download discharge details`
- `/ipd/addFollowUp (POST) - Add follow-up record`
- `/ipd/getFollowUps/:id (GET) - Fetch all follow-ups`
- `/prescriptions/mediciensQuantity (GET) - Fetch available tablets`
- `/profile/getprofile (GET) - Get hospital profile`
---
## 🧠 Key State Variables:
- `consultations, search, date, wards, rooms, beds, wardId, roomId, bedId`
- `admissionDate, expectedDischargeDate, selectedConsultation`
- `vitals (bp, temp, pulse, o2, notes), prescription, hospitalProfile`
- `followUps, selectedAdmissionForFollowUp, open, openFollowUpDialog`
- `openDischargeDialog, dischargeData`

---
## 📦 External Libraries Used:
- axios, sweetalert2, react-redux, jspdf, jspdf-autotable, react-select
- @mui/material, @mui/icons-material
---



## 📄 File: `AddWardAndRoom.jsx`

This component enables the **admin** to manage:
- Hospital Wards
- Rooms inside wards
- Beds inside rooms
---
## ✅ Features Covered
- Add new ward with charges per day
- Add new room under selected ward
- Add new bed under selected room
- Online/Offline Detection
- Token/Session ID validation and auto logout on session expiry
- SweetAlert-based user notifications

---
## 🔐 Authentication & Role Protection
- Verifies user token and session on load
- If invalid, auto-logs out and redirects to login
---

## 🌐 Online/Offline Detection
```js
useEffect(() => {
  const handleOnline = () => setIsOnline(true);
  const handleOffline = () => setIsOnline(false);
  ...
}, []);
```
Displays full-page offline message if the user loses internet.
---
## 🛏️ Add Ward Logic
- Fields: Ward Name, Charges Per Day
- Validates name, uniqueness, and charges
- Posts data to `/ipd/addWard` with token and session headers
---
## 🚪 Add Room Logic
- Fields: Room Number, Ward Selection
- Validates duplication in ward
- Posts data to `/ipd/addRoom`
---
## 🛌 Add Bed Logic
- Fields: Bed Number, Room Selection
- Validates duplication in room
- Posts data to `/ipd/addBed`
---
## 🌍 API Calls Used
- `GET /ipd/getWards` – To populate existing wards
- `GET /ipd/getRooms` – To populate existing rooms
- `GET /ipd/getBeds` – To populate existing beds
- `POST /ipd/addWard` – To add a ward
- `POST /ipd/addRoom` – To add a room
- `POST /ipd/addBed` – To add a bed
---
## 🧠 State Management
- `useState` for form fields and lists (wards, rooms, beds)
- `useSelector` to fetch `token`, `sessionId`, `userRole` from Redux
- `useDispatch` to dispatch logout on session failure
---
## 📌 UI Components
- Uses Material UI components: `Box`, `Card`, `Tabs`, `TextField`, etc.
- Displays alert messages using SweetAlert2
---
## ❗ Errors Handled
- Duplicate ward/room/bed check
- Invalid or missing inputs
- Backend errors (with SweetAlert)
---
## 🔐 Security
- Token and session ID validated using:  
  `GET /api/verify-session`
- Auto logout with:  
  `POST /api/logout`
---
## 🧼 Reset Logic After Success
- Clears form fields
- Reloads data (wards, rooms, beds)
- Shows success SweetAlert
---

# 🏥 WardAndRoomList.jsx Documentation

## 📄 Overview
This component handles the listing, editing, and deletion of wards, rooms, and beds in a hospital management system.
---
## 🧩 Features
- List all existing wards, rooms, and beds.
- Filter rooms by number or ward name.
- Update and delete wards, rooms, and beds.
- Online/offline detection with a custom UI message.
- Token/session validation and auto-logout handling.
- SweetAlert prompts for confirmations and messages.
---
## 🔐 Authentication & Authorization
- Uses token and session ID from Redux store.
- Verifies session token with backend (`/api/verify-session`).
- Auto logout with SweetAlert if session is invalid.

---
## 🧠 State Variables
| State Variable     | Purpose |
|--------------------|---------|
| `wards`, `rooms`, `beds` | Store fetched ward, room, and bed data |
| `editWard`, `editRoom`, `editBed` | Track item being edited |
| `newWardName`, `newCharges`, `newRoomNumber`, `newBedNumber` | Store updated values for editing |
| `searchQuery` | Filter room listing |
| `isOnline` | Detects user's connectivity |
| `isTokenValid` | Validates user's session |
| `menuRoomId`, `menuAnchorEl` | Used for dropdown actions on rooms |

---
## 🔁 API Integration
- `GET /ipd/getWards`, `getRooms`, `getBeds` – Fetch data
- `PUT /ipd/updateWard`, `updateRoom`, `updateBed` – Update actions
- `DELETE /ipd/deleteWard`, `deleteRoom`, `deleteBed` – Delete actions
- `POST /api/logout` – For session termination on unauthorized access
---
## 🚨 Alerts & Validation
- SweetAlert2 used for:
  - Confirmations (Delete)
  - Success/Failure messages
  - Unauthorized access redirection
---
## ✅ Update Workflow
For wards, rooms, and beds:
1. Click edit.
2. Populate form fields with existing data.
3. On submit, send PUT request.
4. On success, update UI and show success alert.
---
## 🧼 Clean Code Practices
- Descriptive state names.
- Error handling with optional chaining.
- Validation before API calls.
- Menu actions for edit/delete.
---
## 🚀 Tips
- Ensure backend returns `_id` and relational references (`wardId`, `roomId`) properly.
- Use loading indicators for better UX on updates.
---
## 🧩 Component Dependencies
- MUI components: Box, Card, Typography, Tabs, List, Menu, Icons
- Redux: `useSelector`, `useDispatch`
- React Router: `useNavigate`
- Axios: API calls
- SweetAlert2: Modals
---

# 📝 PatientReg Component Documentation

## 📁 File: PatientReg.jsx

### 📌 Overview

The `PatientReg` component provides a comprehensive patient registration form for the hospital management system. It includes automatic age calculation from date of birth, form validation, session authentication, offline detection, and responsive UI with medical-themed background visuals.

---

### 🔐 Authentication & Session Validation

Upon component load, the system verifies the session using the stored JWT token and session ID via the `/api/verify-session` endpoint. If the token or session is invalid, the user is automatically logged out. The logout includes calling `/api/logout`, clearing local storage, dispatching a Redux `logout()` action, and showing a SweetAlert warning before redirecting to the login screen.

---

### 🌐 Online/Offline Detection

The component listens to browser events for `online` and `offline` status. If the user goes offline, a dedicated offline UI is rendered with a centered card message "You are currently offline. Please check your internet connection." This prevents form submission until connection is restored.

---

### 📝 Patient Registration Form

The registration form includes the following fields:
- **Patient Name**: Required text field
- **Mobile Number**: Required 10-digit validation
- **Date of Birth**: Date picker with automatic age calculation
- **Age**: Auto-populated from DOB, can be manually edited
- **Gender**: Required dropdown (Male/Female/Other)
- **Address**: Optional text area
- **Registration Date**: Required date field, cannot be in the past
- **Email**: Optional field with email format validation

---

### 🧮 Automatic Age Calculation

When the user selects a date of birth, the component automatically calculates the patient's age by comparing the DOB with the current date. The calculation accounts for months and days to provide accurate age in years. The calculated age is immediately populated in the age field.

---

### ✅ Form Validation

The component implements comprehensive client-side validation:
- **Required Fields**: Name, age, gender, mobile, and registration date
- **Mobile Validation**: Must be exactly 10 digits
- **Email Validation**: Must follow valid email format (optional)
- **Date Validation**: Registration date cannot be in the past
- **Error Display**: Validation errors appear below respective fields
- **Auto-scroll**: Automatically scrolls to the first field with validation errors

---

### 📤 Patient Registration API

Registration data is submitted via POST request to `/patients/registerPatient` with proper authorization headers. The API processes the patient information and returns success or error responses that trigger appropriate user notifications.

---

### 🎨 User Interface & Design

The UI uses Material-UI components with medical-themed styling:
- **Responsive Form Layout**: Adapts to different screen sizes
- **Floating Icon**: Circular `PersonAddIcon` at the top center
- **Custom SVG Background**: Layered waves with medical icons (crosses, stethoscope, pills, ECG lines)
- **Input Styling**: Rounded input fields with proper spacing
- **Loading States**: Submit button shows loading indicator during registration

The background provides a professional medical aesthetic while remaining lightweight and performance-friendly.

---

### ⚙️ State & Redux Integration

- `token`, `isAuthenticated`, and `role` accessed from Redux using `useSelector`
- `logout` action dispatched during session invalidation
- Local state manages form data, validation errors, loading states, and session validation
- Form data is cleared after successful registration

---

### 🔐 Protected API Usage

All API requests include proper authorization headers:
- `/api/verify-session` – validates session/token
- `/api/logout` – invalidates sessions on unauthorized access
- `/patients/registerPatient` – submits patient registration data

---

### ⚠️ Error Handling & Alerts

SweetAlert is used consistently for:
- **Success Messages**: Successful patient registration
- **Error Notifications**: Network errors, validation failures, server errors
- **Form Reset**: Clears form after successful registration
- **Forced Logout**: Unauthorized access with redirect to login

---

### 📱 Responsive Features
- **Mobile-First Design**: Form adapts seamlessly to small screens
- **Flexible Layout**: Input fields stack appropriately on mobile
- **Touch-Friendly**: Appropriate button sizes and spacing for mobile interaction
- **Keyboard Support**: Proper tab navigation through form fields

---

### ✅ Features Summary

- Token/session-based authentication with auto-logout
- Comprehensive patient registration form
- Automatic age calculation from date of birth
- Client-side form validation with error highlighting
- Real-time field validation
- Mobile number and email format validation
- Past date prevention for registration date
- Online/offline detection with appropriate UI
- Dynamic SVG medical background
- Responsive Material-UI design
- SweetAlert notifications for user feedback
- Form reset after successful registration

---
# 👥 PatientList Component Documentation

## 📁 File: PatientList.jsx

### 📌 Overview

The `PatientList` component displays a comprehensive, searchable table of all registered patients in the hospital management system. It includes features like session validation, search functionality, offline detection, responsive UI, dynamic background visuals, and menu-based actions for editing and deleting patient records.

---

### 🔐 Authentication & Session Validation

Upon component load, the system verifies the session using the stored JWT token and session ID via the `/api/verify-session` endpoint. If the token or session is invalid, the user is automatically logged out. The logout includes calling `/api/logout`, clearing local storage, dispatching a Redux `logout()` action, and showing a SweetAlert warning before redirecting to the login screen.

---

### 🌐 Online/Offline Detection

The component listens to browser events for `online` and `offline` status. If the user goes offline, a dedicated offline UI is rendered, preventing any further interaction with the page until the connection is restored. This improves UX and avoids broken API calls.

---

### 🧾 Patient Fetching and Display

The patient list is fetched via a `GET` request to `/patients/getPatients`, using authorization headers. The results are stored in the `patients` state variable. Each patient entry includes the following fields:
- Patient Name
- Mobile Number  
- Age
- Gender
- Email (if provided)
- Registration Date
- Address

The list is displayed in a Material-UI table with responsive design, hover effects, and loading states during data fetching.

---

### 🔍 Search Functionality

The component includes a search bar that allows users to filter the patient list by name or mobile number. The search is case-insensitive and performs real-time filtering, updating the displayed results as the user types in the search field.

---

### 🧰 Actions Per Patient

Each patient row has an action icon (`MoreVertIcon`) that opens a dropdown menu with the following options:
- **Edit**: Navigates to `/editPatient/:id` for updating patient information
- **Delete**: Prompts a SweetAlert confirmation dialog. Upon confirmation, sends a `DELETE` request to `/patients/deletePatient/:id`, updates the local state, and shows a success notification

---

### 🎨 User Interface & Design

The UI uses Material-UI components with medical-themed styling:
- **Floating Icon**: Circular `PeopleIcon` at the top center of the card
- **Search Bar**: TextField with search icon adornment for easy patient lookup
- **Responsive Table**: Adapts to different screen sizes with proper spacing
- **Loading States**: Circular progress indicator while fetching data
- **Custom SVG Background**: Layered waves with medical icons (crosses, stethoscope, pills, ECG lines, thermometer)

The background provides a professional medical aesthetic while remaining lightweight and performance-friendly.

---

### ⚙️ State & Redux Integration

- `token`, `isAuthenticated`, and `role` accessed from Redux using `useSelector`
- `logout` action dispatched during session invalidation  
- Local state manages patient data, loading states, search terms, menu positioning, and session validation
- Efficient state updates prevent unnecessary re-renders

---

### 🔐 Protected API Usage

All API requests include proper authorization headers:
- `/api/verify-session` – validates session/token
- `/api/logout` – invalidates sessions on unauthorized access
- `/patients/getPatients` – fetches the complete list of registered patients
- `/patients/deletePatient/:id` – permanently deletes a patient record
---

### ⚠️ Error Handling & Alerts
SweetAlert is used consistently for:
- **Confirmations**: Delete patient operations
- **Success Messages**: Successful patient deletion
- **Error Notifications**: API failures, network errors, session invalidation
- **Loading States**: Data fetching with appropriate feedback
- **Forced Logout**: Unauthorized access with redirect to login
---

### 📱 Responsive Features

- **Mobile-First Design**: Table and search components adapt to small screens
- **Touch-Friendly**: Appropriate button sizes and spacing for mobile interaction
- **Flexible Layout**: Header, sidebar, and main content adjust to screen size
- **Scrollable Content**: Table scrolls horizontally on narrow screens when needed
---

### ✅ Features Summary
- Token/session-based authentication with auto-logout
- Comprehensive patient list display
- Real-time search by name or mobile number
- Context menu actions for edit and delete operations
- Confirmation dialogs for destructive actions
- Online/offline detection with appropriate UI
- Loading states during data operations
- Dynamic SVG medical background
- Responsive Material-UI design
- Comprehensive error handling and user feedback
- Protected API endpoints with proper authorization

---
# 💰 AddExpenses Component Documentation
## 📁 File: AddExpenses.jsx

### 📌 Overview
The `AddExpenses` component provides a comprehensive expense submission form for the hospital management system. It includes expense type selection, file upload with validation, form validation, session authentication, offline detection, and responsive UI with medical-themed background visuals.

---

### 🔐 Authentication & Session Validation
Upon component load, the system verifies the session using the stored JWT token and session ID via the `/api/verify-session` endpoint. If the token or session is invalid, the user is automatically logged out. The logout includes calling `/api/logout`, clearing local storage, dispatching a Redux `logout()` action, and showing a SweetAlert warning before redirecting to the login screen.

---
### 🌐 Online/Offline Detection
The component listens to browser events for `online` and `offline` status. If the user goes offline, a dedicated offline UI is rendered, preventing form submission until connection is restored. This ensures data integrity and provides clear feedback to users about connectivity issues.

---
### 📝 Expense Submission Form
The expense form includes the following fields:
- **Expense Type**: Dropdown selection with predefined categories
- **Custom Expense**: Text field for miscellaneous expense names (appears when "Miscellaneous" is selected)
- **Date**: Required date picker for expense date
- **Amount**: Required numeric field for expense amount
- **Description**: Optional text area for additional details
- **File Upload**: Optional file attachment with preview functionality

---

### 📎 File Upload & Validation
The component supports file uploads with comprehensive validation:
- **Allowed Formats**: JPG, PNG, and PDF files only
- **File Preview**: Image files display thumbnail preview
- **PDF Handling**: PDF files show file name with download link
- **Validation**: Invalid file types trigger error alerts
- **File Management**: Users can remove and replace uploaded files

---
### ✅ Form Validation
The component implements comprehensive client-side validation:
- **Required Fields**: Expense type, date, and amount are mandatory
- **Conditional Validation**: Custom expense field required when "Miscellaneous" is selected
- **Real-time Validation**: Errors display immediately and clear when corrected
- **File Validation**: Ensures only supported file formats are uploaded
- **Submit Prevention**: Form cannot be submitted with validation errors
---

### 📤 Expense Submission API
Expense data is submitted via POST request to `/expenses/add` using multipart/form-data format to support file uploads. The API processes the expense information along with any attached files and returns success or error responses that trigger appropriate user notifications.

---
### 🎨 User Interface & Design
The UI uses Material-UI components with medical-themed styling:
- **Responsive Form Layout**: Adapts to different screen sizes
- **Floating Icon**: Circular `UploadFileIcon` at the top center
- **File Preview Area**: Shows uploaded images or PDF file information
- **Custom SVG Background**: Layered waves with medical icons (crosses, stethoscope, pills, ECG lines)
- **Loading States**: Submit button shows loading indicator during submission
- **Error Display**: Validation errors appear below respective fields

The background provides a professional medical aesthetic while remaining lightweight and performance-friendly.
---

### ⚙️ State & Redux Integration
- `token`, `isAuthenticated`, and `role` accessed from Redux using `useSelector`
- `logout` action dispatched during session invalidation
- Local state manages form data, file uploads, validation errors, loading states, and session validation
- Form data is cleared after successful submission

---

### 🔐 Protected API Usage
All API requests include proper authorization headers:
- `/api/verify-session` – validates session/token
- `/api/logout` – invalidates sessions on unauthorized access
- `/expenses/add` – submits expense data with multipart/form-data support
---

### ⚠️ Error Handling & Alerts
SweetAlert is used consistently for:
- **Success Messages**: Successful expense submission
- **Validation Errors**: Form validation failures with specific guidance
- **File Errors**: Invalid file type notifications
- **Network Errors**: API failures and connectivity issues
- **Form Reset**: Clears all fields after successful submission
- **Forced Logout**: Unauthorized access with redirect to login

---
### 📱 Responsive Features
- **Mobile-First Design**: Form adapts seamlessly to small screens
- **Flexible Layout**: Form fields stack appropriately on mobile devices
- **Touch-Friendly**: File upload and form controls optimized for mobile interaction
- **Keyboard Support**: Proper tab navigation through form fields
---

### ✅ Features Summary
- Token/session-based authentication with auto-logout
- Comprehensive expense submission form
- File upload with image preview and PDF support
- Client-side form validation with real-time feedback
- Expense type categorization with custom options
- File type validation (JPG, PNG, PDF only)
- Multipart form data submission for file handling
- Online/offline detection with appropriate UI
- Dynamic SVG medical background
- Responsive Material-UI design
- SweetAlert notifications for user feedback
- Form reset after successful submission
- Loading states during submission process

---
# ExpensesList Component
**File:** ExpensesList.js  
**Type:** React Component  

## Overview
Hospital expenses management component with authentication and reporting features.
## Main Features
- Display expenses list in table format
- Delete expenses with confirmation
- Filter expenses by date range
- Generate PDF reports
- Online/offline status handling
- User authentication and session management

## Key Functions
- `fetchExpenses()` - Load all expenses from API
- `handleDelete()` - Delete expense with confirmation
- `filterByDate()` - Filter expenses by selected date range
- `generatePDF()` - Create and download PDF report
## Dependencies
- React hooks (useState, useEffect)
- Material-UI components
- Axios for API calls
- Redux for state management
- SweetAlert2 for notifications
- jsPDF for report generation

## State Variables
- `expenses` - Current expenses list
- `totalAmount` - Sum of all expense amounts
- `loading` - Loading indicator
- `isOnline` - Network connectivity status
- `fromDate`, `toDate` - Date filter values

## API Endpoints
- GET `/expenses/all` - Fetch expenses
- DELETE `/expenses/delete/:id` - Delete expense
- GET `/api/verify-session` - Verify user session

## Authentication
- Token-based authentication
- Session validation on load
- Auto-logout on invalid session
- Redirect to login if unauthorized