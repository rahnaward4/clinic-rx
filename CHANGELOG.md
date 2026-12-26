# Changelog

## 1.3.0 — Pharmacology Book and Windows setup

- Added a dedicated Pharmacology Book section to the existing ClinicRx interface.
- Added category browsing, local medicine search, medicine detail pages, and a structured 27-section monograph template.
- Added explicit clinical-verification warnings so missing medicine facts are not fabricated.
- Added links to WHO, WHO ATC/DDD, FDA, DailyMed, and EMA reference portals.
- Added Windows setup and launch scripts.
- Added installation, backup, troubleshooting, and clinical-safety documentation.
- Added `.gitignore` rules for dependencies, local databases, build outputs, and secrets.
- Updated the Electron package manifest to include the new pharmacology module.

## 1.4.0
- Refreshed the application interface with a cleaner, responsive visual style.
- Added screen zoom controls (zoom out, reset, zoom in) and Fit screen.
- Added editable clinical-result dropdowns with concise English and Dari explanations for blood pressure, pulse, temperature, oxygen saturation, weight, complaints, examination and advice.
- Added 20 optional clinical record sections that can be enabled in Settings and edited by the doctor.
- Added a clinical reference notice: presets support documentation and do not replace clinical assessment or local guidelines.

## 1.5.0
- Prescription-only zoom; navigation and application titles remain at normal size.
- A4 white prescription page with automatic content pagination and print zoom reset.
- Result-only clinical dropdowns with 25+ selectable examples for common observations and vital signs; doctors can still type/edit values.
- Simplified patient header to Name, Gender, Age, Address, Date and RX Code.
- Separate Print and Save PDF actions; PDF export uses a native save dialog and A4 output.
- Added a close-page control that returns to the Prescription workspace.
