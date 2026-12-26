# ClinicRx — Windows prescription application

ClinicRx is an Electron desktop application for preparing and printing prescriptions. It stores its working SQLite database in the current Windows user's application-data folder. The app can be used offline after dependencies are installed.

## Important clinical limitation

The **Pharmacology Book** added in this upgrade organizes the medicines already present in the project catalogue and provides a structured monograph layout. The ZIP supplied for this upgrade did **not** contain a validated, medicine-by-medicine pharmacology reference dataset, official product labels, or source dates. Therefore, unverified clinical fields are deliberately marked as requiring source verification. This build does not invent doses, contraindications, interactions, or adverse effects. It is not a validated clinical decision-support system and must not be used as the sole basis for prescribing.

Before clinical deployment, a qualified pharmacist/clinician must review each monograph and attach medicine-specific official sources for the target country. WHO, FDA, EMA and DailyMed links in the app are reference portals, not evidence that every record has been checked against them.

## Windows 10/11 installation

1. Download the repository ZIP from GitHub, or use **Code → Download ZIP**.
2. Extract the entire ZIP with Windows File Explorer or 7-Zip. Do not run the app from inside the ZIP preview.
3. Install Node.js 18 LTS or newer from https://nodejs.org/ (npm is included).
4. Open the extracted `clinic-rx-main` folder.
5. Double-click `install-windows.bat` and wait for `npm install` to finish.
6. Double-click `start-windows.bat` to launch the app.

Alternatively, open Command Prompt in the project folder and run:

```bat
npm install
npm start
```

## Build a Windows installer

From the project folder, run:

```bat
npm install
npm run dist
```

The installer is generated under `dist\`. The GitHub Actions workflow in `.github/workflows/build.yml` also builds a Windows installer and uploads it as a workflow artifact when a build succeeds.

## Pharmacology Book

- Open **Pharmacology Book** in the top navigation.
- Select a therapeutic section to see the medicines in that category.
- Use the search box to search the local medicine catalogue.
- Open a medicine to see the monograph template and current catalogue details.
- Fields that are not backed by a medicine-specific verified source are clearly marked as unverified.

The category grouping uses the medicine class values already stored in the existing catalogue. Medicines added manually without a class may appear under **Unclassified**.

## Data and backups

- Existing prescription and patient data are stored in the app's Electron user-data directory, not in this source ZIP.
- Use the in-app backup feature before upgrading or reinstalling.
- Keep backups in a secure location. They may contain sensitive patient information.
- Do not commit database files, patient data, credentials, or private signing keys to a public GitHub repository.

## Troubleshooting on Windows

### `npm` or `node` is not recognized
Install Node.js 18 LTS or newer, ensure the option to add Node to PATH is enabled, then close and reopen Command Prompt.

### `npm install` fails while building `better-sqlite3`
First retry with a supported Node.js LTS release and a current npm version. If npm reports that no prebuilt binary is available and attempts native compilation, install the Visual Studio Build Tools C++ workload, then rerun `npm install`.

### Windows says the app is from an unknown publisher
The installer is not code-signed by this project. Only install builds from a repository/release you trust. Do not bypass Windows security warnings for an unknown download.

### The application opens but the database reports an error
Close ClinicRx and keep a copy of your backups. Do not delete the database file. Record the exact error message before attempting recovery.

### The ZIP does not run when double-clicked
A source ZIP is not an installer. Extract it first, install Node.js, run `install-windows.bat`, then run `start-windows.bat`.

## Files changed in this upgrade

- `pharm-book.js` — clickable Pharmacology Book, category navigation, search and structured medicine monograph layout.
- `index.html` — responsive pharmacology library styling and navigation integration.
- `index.html` — integrates the medicine class into the renderer catalogue and adds the new navigation styles.
- `install-windows.bat` / `start-windows.bat` — guided Windows setup and launch.
- `.gitignore` — excludes dependencies, builds, local databases and environment secrets.
- `package.json` — includes the new Pharmacology Book module in the packaged application.

## Security note

The supplied original application uses Electron renderer Node integration and a generic SQL IPC interface. These are significant security limitations if untrusted content can enter the renderer. This upgrade does not claim to have completed a security redesign or a regulatory/privacy compliance assessment. Keep the application on trusted machines, restrict access to patient data, and arrange a security review before production deployment.

### Version 1.4.0 additions
- Use the **− / 100% / + / Fit screen** controls in the top bar to resize the application view.
- In **Settings**, enable any of 20 optional clinical record sections (respiratory rate, height, BMI, pain score, GCS, glucose, HbA1c, ECG, laboratory tests, imaging, diagnosis, plan, follow-up, referral and history fields).
- In the clinical record, choose a suggested result from a dropdown, review its English and Dari note, and edit the clinical text freely. Doctors can always type a custom value.
- Clinical presets are documentation aids only. Confirm measurements and interpret them using the patient's context and local clinical guidance.

### Version 1.5.0 notes
Prescription zoom affects only the white A4 prescription sheet. Print and PDF export reset the sheet to 100% A4. Clinical dropdowns insert only the selected result; editable clinical fields remain available. PDF export and printing are separate actions.
