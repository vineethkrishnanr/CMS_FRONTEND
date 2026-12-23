# Clinic Management System (CMS) — Frontend API Reference

This document is the API contract for the Angular frontend. Use it as the primary reference when implementing frontend modules. Do not require access to the Django backend to understand which endpoints are available.

## 1. General configuration

- Backend base URL (local development): `http://127.0.0.1:8000`
- API prefix: `/api`
- Authentication: JWT using access and refresh tokens.
- Send the access token on protected requests:

```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

- Use the shared login endpoint for every role. The returned user object contains the role used for frontend routing.
- Do not store or send passwords except to login, change-password, or administrator reset-password endpoints.
- IDs shown as `{id}` are numeric resource IDs unless otherwise specified.
- Use trailing slashes exactly as shown.
- All module endpoints below are mounted under the base URL above.

## 2. Authentication and current user

| Method | Endpoint | Name / purpose |
|---|---|---|
| POST | `/api/auth/login/` | Login for all roles; obtain JWT access and refresh tokens plus user details |
| POST | `/api/auth/token/refresh/` | Obtain a new access token using the refresh token |
| GET | `/api/admin/me/` | Get the currently authenticated user's profile; available to any authenticated role |
| POST | `/api/admin/change-password/` | Change the currently authenticated user's password |

### Login request

```json
{
  "username": "staff_username",
  "password": "password"
}
```

### Login response shape

```json
{
  "refresh": "<refresh-token>",
  "access": "<access-token>",
  "user": {
    "id": 1,
    "username": "staff_username",
    "first_name": "Staff",
    "last_name": "Member",
    "email": "staff@example.com",
    "role": "RECEPTIONIST",
    "phone": "",
    "address": "",
    "is_active": true,
    "date_joined": "date-time",
    "last_login": "date-time",
    "consultation_fee": null
  }
}
```

Role values:
- `ADMINISTRATOR`
- `RECEPTIONIST`
- `DOCTOR`
- `LAB_TECHNICIAN`
- `PHARMACIST`

### Refresh request

```json
{ "refresh": "<refresh-token>" }
```

### Change password request

```json
{
  "old_password": "current-password",
  "new_password": "new-password"
}
```

## 3. Administrator module

Base path: `/api/admin/`

Access: administrator-only except `/me/` and `/change-password/`, which are available to any authenticated user.

### Staff users

| Method | Endpoint | Name / purpose |
|---|---|---|
| GET | `/api/admin/users/` | List staff users |
| POST | `/api/admin/users/` | Create staff user |
| GET | `/api/admin/users/{id}/` | Get staff user details |
| PUT | `/api/admin/users/{id}/` | Replace editable staff user fields |
| PATCH | `/api/admin/users/{id}/` | Partially update editable staff user fields |
| POST | `/api/admin/users/{id}/activate/` | Activate staff account |
| POST | `/api/admin/users/{id}/deactivate/` | Deactivate staff account |
| POST | `/api/admin/users/{id}/reset-password/` | Administrator resets a staff member's password |

Supported list query parameters:
- `role=DOCTOR` (also `RECEPTIONIST`, `LAB_TECHNICIAN`, `PHARMACIST`, `ADMINISTRATOR`)
- `is_active=true` or `is_active=false`
- `search=<text>` (username, first name, last name, or email)

Create staff request fields:
- `username` (required)
- `password` (required)
- `first_name`
- `last_name`
- `email`
- `role` (required)
- `phone`
- `address`
- `consultation_fee` (required for `DOCTOR`; not accepted for other roles)

Update fields:
- `first_name`, `last_name`, `email`, `phone`, `address`, `is_active`
- `consultation_fee` is editable only for a doctor.
- Username and role are not editable.
- There is no staff DELETE endpoint. Deactivate accounts instead.

Reset password request:

```json
{ "new_password": "new-password" }
```

### Audit logs and dashboard

| Method | Endpoint | Name / purpose |
|---|---|---|
| GET | `/api/admin/audit-logs/` | List audit log entries |
| GET | `/api/admin/audit-logs/{id}/` | Retrieve one audit log entry |
| GET | `/api/admin/dashboard/` | Get administrator dashboard summary |

Audit logs are read-only.

## 4. Receptionist module

Base path: `/api/receptionist/`

Access: receptionist role.

### Patients

| Method | Endpoint | Name / purpose |
|---|---|---|
| GET | `/api/receptionist/patients/` | List/search patients |
| POST | `/api/receptionist/patients/` | Register a patient |
| GET | `/api/receptionist/patients/{id}/` | Get patient details |
| PUT | `/api/receptionist/patients/{id}/` | Replace patient fields |
| PATCH | `/api/receptionist/patients/{id}/` | Partially update patient fields |

Query parameter: `search=<name, phone, or numeric patient ID>`

There is no patient DELETE endpoint.

### Doctors and availability

| Method | Endpoint | Name / purpose |
|---|---|---|
| GET | `/api/receptionist/doctors/` | List active doctors and consultation fees |
| GET | `/api/receptionist/doctors/{id}/availability/?date=YYYY-MM-DD` | Get doctor's working hours and appointment slots for a date |

Availability response includes doctor ID/name, consultation fee, date, weekday, working flag, working hours, slots, and available slot count. Each slot indicates whether it is available or booked.

### Appointments

| Method | Endpoint | Name / purpose |
|---|---|---|
| GET | `/api/receptionist/appointments/` | List appointments |
| POST | `/api/receptionist/appointments/` | Book appointment; creates the consultation bill |
| GET | `/api/receptionist/appointments/{id}/` | Get appointment details |
| POST | `/api/receptionist/appointments/{id}/cancel/` | Cancel appointment, subject to payment rules |
| POST | `/api/receptionist/appointments/{id}/services-bill/` | Generate bill for laboratory services and medicines after consultation is finalized |

Supported list query parameters:
- `date=YYYY-MM-DD`
- `doctor=<doctor-id>`
- `patient=<patient-id>`
- `status=<appointment-status>`

Appointment creation fields are defined by the appointment serializer. The frontend should send the selected patient, doctor, date, start time, appointment type/reason fields required by the form, and should display serializer validation errors rather than inventing defaults. Check the API response for the created appointment and its status.

### Bills and payments

| Method | Endpoint | Name / purpose |
|---|---|---|
| GET | `/api/receptionist/bills/` | List bills |
| GET | `/api/receptionist/bills/{id}/` | Get bill, bill items, and payment history |
| POST | `/api/receptionist/bills/{id}/pay/` | Record a payment against a bill |

Supported bill list query parameters:
- `status=<bill-status>`
- `bill_type=<bill-type>`
- `patient=<patient-id>`
- `appointment=<appointment-id>`

Payment request:

```json
{
  "amount": "500.00",
  "payment_method": "CASH",
  "transaction_reference": ""
}
```

`payment_method` must use a value accepted by the API's payment method choices. A transaction reference is required for card, UPI, and bank transfer payments; it is optional for cash.

Bill response includes patient information, bill type/date/total/status, `amount_paid`, `balance_due`, item list, and payment list.

## 5. Doctor module

Base path: `/api/doctor/`

Access: doctor role.

| Method | Endpoint | Name / purpose |
|---|---|---|
| GET | `/api/doctor/queue/` | Get the doctor's patient queue |
| GET | `/api/doctor/appointments/` | List the authenticated doctor's appointments |
| GET | `/api/doctor/appointments/{id}/` | Get appointment details |
| GET | `/api/doctor/patients/{patient_id}/history/` | Get a patient's clinical/visit history |
| GET | `/api/doctor/consultations/` | List consultations |
| POST | `/api/doctor/consultations/` | Start/create a consultation |
| GET | `/api/doctor/consultations/{id}/` | Get consultation details |
| PUT | `/api/doctor/consultations/{id}/` | Update consultation |
| PATCH | `/api/doctor/consultations/{id}/` | Partially update consultation |
| POST | `/api/doctor/consultations/{id}/finalize/` | Finalize/lock consultation |
| GET | `/api/doctor/prescriptions/` | List prescription items |
| POST | `/api/doctor/prescriptions/` | Add a prescription item |
| GET | `/api/doctor/prescriptions/{id}/` | Get prescription item |
| PUT | `/api/doctor/prescriptions/{id}/` | Update prescription item |
| PATCH | `/api/doctor/prescriptions/{id}/` | Partially update prescription item |
| POST | `/api/doctor/prescriptions/{id}/cancel/` | Cancel a prescribed item |
| GET | `/api/doctor/lab-orders/` | List lab orders |
| POST | `/api/doctor/lab-orders/` | Create a lab order |
| GET | `/api/doctor/lab-orders/{id}/` | Get lab order |
| PUT | `/api/doctor/lab-orders/{id}/` | Update lab order where permitted by the API |
| PATCH | `/api/doctor/lab-orders/{id}/` | Partially update lab order where permitted by the API |
| POST | `/api/doctor/lab-orders/{id}/cancel/` | Cancel a lab order |

Important workflow:
1. Receptionist books the appointment and handles the consultation bill.
2. Doctor views the queue/appointments and starts a consultation.
3. Doctor records clinical notes/diagnosis/treatment, creates prescription items and lab orders as needed.
4. Doctor finalizes the consultation using `finalize/`.
5. Finalization locks the consultation and makes prescriptions available to the pharmacy workflow.
6. Receptionist can then generate the services bill.

Use the exact request fields and status values accepted by the API. Do not assume that every consultation or order can be edited after finalization.

## 6. Lab Technician module

Base path: `/api/lab/`

Access: lab technician role.

### Lab tests

| Method | Endpoint | Name / purpose |
|---|---|---|
| GET | `/api/lab/tests/` | List lab tests |
| POST | `/api/lab/tests/` | Create lab test |
| GET | `/api/lab/tests/{id}/` | Get lab test |
| PUT | `/api/lab/tests/{id}/` | Update lab test |
| PATCH | `/api/lab/tests/{id}/` | Partially update lab test |
| DELETE | `/api/lab/tests/{id}/` | Delete lab test if allowed by model/API constraints |

### Lab orders

| Method | Endpoint | Name / purpose |
|---|---|---|
| GET | `/api/lab/orders/` | List lab orders |
| GET | `/api/lab/orders/{id}/` | Get lab order |
| POST | `/api/lab/orders/{id}/collect-sample/` | Collect/register a sample for an order |
| POST | `/api/lab/orders/{id}/result/` | Enter a lab result; result remains unverified until verified |

Lab orders are read-only through the standard resource endpoints.

### Samples

| Method | Endpoint | Name / purpose |
|---|---|---|
| GET | `/api/lab/samples/` | List samples |
| GET | `/api/lab/samples/{id}/` | Get sample details |
| POST | `/api/lab/samples/{id}/accept/` | Accept sample; order moves to processing |
| POST | `/api/lab/samples/{id}/reject/` | Reject sample; rejection reason is required and order returns to ordered state |

### Results

| Method | Endpoint | Name / purpose |
|---|---|---|
| GET | `/api/lab/results/` | List lab results |
| GET | `/api/lab/results/{id}/` | Get result details |
| POST | `/api/lab/results/{id}/verify/` | Verify and lock result; order becomes completed |
| POST | `/api/lab/results/{id}/amend/` | Amend a verified result while preserving amendment history |

Important workflow:
1. View incoming lab orders.
2. Collect sample for an order.
3. Accept or reject the sample.
4. Enter result when the order is processing.
5. Verify the result. Verification locks it and completes the order.
6. Use amend for a correction to a verified result; do not overwrite the historical record.

## 7. Pharmacist module

Base path: `/api/pharmacist/`

Access: pharmacist role.

### Medicines

| Method | Endpoint | Name / purpose |
|---|---|---|
| GET | `/api/pharmacist/medicines/` | List medicines |
| POST | `/api/pharmacist/medicines/` | Create medicine |
| GET | `/api/pharmacist/medicines/{id}/` | Get medicine |
| PUT | `/api/pharmacist/medicines/{id}/` | Update medicine |
| PATCH | `/api/pharmacist/medicines/{id}/` | Partially update medicine |
| DELETE | `/api/pharmacist/medicines/{id}/` | Delete medicine if allowed by model/API constraints |
| GET | `/api/pharmacist/medicines/low-stock/` | List active medicines at or below reorder level |

### Medicine batches

| Method | Endpoint | Name / purpose |
|---|---|---|
| GET | `/api/pharmacist/batches/` | List medicine batches |
| POST | `/api/pharmacist/batches/` | Create medicine batch |
| GET | `/api/pharmacist/batches/{id}/` | Get batch details |
| PUT | `/api/pharmacist/batches/{id}/` | Update batch |
| PATCH | `/api/pharmacist/batches/{id}/` | Partially update batch |
| DELETE | `/api/pharmacist/batches/{id}/` | Delete batch if allowed by model/API constraints |
| GET | `/api/pharmacist/batches/expiring/?days=30` | List batches with stock expiring within the requested number of days; default is 30 and already-expired batches are included |

### Prescriptions and dispensing

| Method | Endpoint | Name / purpose |
|---|---|---|
| GET | `/api/pharmacist/prescriptions/pending/` | List pending prescription items available to pharmacy |
| GET | `/api/pharmacist/dispensations/` | List dispensing records |
| POST | `/api/pharmacist/dispensations/` | Dispense medicine against a prescription item |
| GET | `/api/pharmacist/dispensations/{id}/` | Get dispensing record |

The dispense operation records the prescription item, batch, quantity dispensed, pharmacist, and unit price. The API updates the prescription item's dispensing status based on the total quantity dispensed. Use the serializer's exact field names and validation rules for the POST body.

## 8. Common frontend implementation requirements

GitHub Copilot should follow these rules when generating or modifying Angular code:

1. Create one API service per module or a clearly separated service per resource. Keep the base URL in Angular environment configuration.
2. Use Angular `HttpClient`; do not use hard-coded mock arrays when a real endpoint exists.
3. Add the JWT access token through the existing HTTP interceptor. Do not manually duplicate authorization headers in every component.
4. After login, save the access token, refresh token, and user object using the project's existing authentication approach.
5. Route users based on the exact `role` values listed above.
6. Protect routes by authentication and role guards. Never rely on hiding menu links as the only authorization mechanism.
7. Use typed interfaces/models for API request and response data.
8. Handle loading, empty, success, and error states in every data-driven page.
9. Display field-level validation errors returned by Django REST Framework.
10. Use `PUT`/`PATCH` only on endpoints that support them. Do not create DELETE buttons for resources that have no DELETE route.
11. Do not invent endpoint paths, payload fields, enum values, or response properties. If a serializer field is not documented here, inspect the existing frontend models/API service or ask for the contract rather than guessing.
12. Keep module API calls inside services; components should call services and handle presentation/state.
13. Keep business workflows consistent: appointment booking/payment, consultation finalization, lab sample/result verification, and prescription dispensing.
14. Do not change the backend or assume backend changes are permitted.

## 9. Endpoint summary by module

| Module | Base path | Main resources |
|---|---|---|
| Authentication | `/api/auth/` | Login, token refresh |
| Shared account | `/api/admin/` | Current user, change password |
| Administrator | `/api/admin/` | Staff users, audit logs, dashboard |
| Receptionist | `/api/receptionist/` | Patients, doctors, availability, appointments, bills, payments |
| Doctor | `/api/doctor/` | Queue, appointments, patient history, consultations, prescriptions, lab orders |
| Lab Technician | `/api/lab/` | Tests, orders, samples, results |
| Pharmacist | `/api/pharmacist/` | Medicines, batches, pending prescriptions, dispensations |

## 10. Important note about contract accuracy

This reference is derived from the supplied Django project's URL configuration and viewsets. Standard list/detail/create/update/delete methods are included only where the corresponding viewset/mixins support them. Some request and response field details are intentionally not guessed. For those operations, use the actual JSON returned by the API and the validation messages from the server as the source of truth.

Before implementing a form, verify its request field names against the corresponding existing frontend model/service or a real API response. Do not infer fields from display labels.
