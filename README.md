# Prescription A4 Pro

**Professional offline A4 prescription system** built for real clinic load:

- **100 patients per day**
- **5+ years of history** (~150 000 prescriptions)
- Stays fast the whole time
- Pure text only – no photos/videos, so storage stays tiny

## Capacity & Speed design

| Data | Where it lives | Why |
|------|----------------|-----|
| Current prescription | Memory | Instant typing & undo |
| Recent history (last ~80) | Memory | Fast sidebar |
| Full history (years) | **IndexedDB** | Can hold 150 000+ records without slowing the UI |
| Medicines & Templates | Memory + IndexedDB | Fully searchable, you can add hundreds |
| Undo stack | Memory (40 steps) | Lightweight |

Average prescription ≈ 1–2 KB of text.  
150 000 records ≈ 200–300 MB – IndexedDB handles this easily on any modern computer.

## Features that keep it fast

1. **Only the current page + recent list stay in RAM** – years of data never load at once.
2. **History search** runs against IndexedDB with a limit (returns max 60 matches).
3. **Templates & medicines** stay fully in memory → instant search even with hundreds of items.
4. **React.memo** on the A4 page and sidebar → minimal re-renders while typing.
5. **Undo limited to 40 steps** → stack never grows large.
6. **No images / videos** → storage and load times stay tiny forever.
7. **Fixed A4 canvas** → no layout thrashing.

## How to add many templates & medicines

- **Medicines**: open the Meds tab → you can keep adding. They are saved automatically to IndexedDB.
- **Templates**: use the store’s `addTemplate` (or we can add a simple “Save current as template” button later). Templates also live in IndexedDB and stay fully searchable.

You can comfortably keep:
- 500–2000 medicines
- 100–500 templates
- 150 000+ prescriptions

and the UI will still feel instant.

## Run

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Deploy the `dist/` folder anywhere (GitHub Pages, Netlify, etc.).

## Keyboard

- `Ctrl + S` → Save
- `Ctrl + Z` → Undo
- `Ctrl + Y` / `Ctrl + Shift + Z` → Redo

## Why this never freezes

- All heavy work (history search, save) is async and limited.
- UI never waits for the full database.
- Template load = pure state replace (old page is gone instantly).
- Header and toolbar never scroll with the page.

---

MIT License – free for clinic use.
