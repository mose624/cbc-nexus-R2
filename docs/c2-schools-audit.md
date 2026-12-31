# C2 Schools directory: read-only audit

Run from the repository root:

```bash
node scripts/audit-c2-schools.js
```

The script reads the C2 page, its JavaScript directory and the secondary JSON file. It writes a JSON summary and CSV findings under `audit-output/` (ignored from version control if the repository's ignore rules exclude generated output; otherwise review before committing).

## Safety and interpretation

- This is a read-only audit of source files. It does not change school records or page metadata.
- The secondary JSON file may be a partial or differently sourced dataset. A match or disagreement is a review lead, not proof that either value is correct.
- County, UIC, KNEC, gender and accommodation corrections must be checked against current authoritative Ministry records before publication.
- The report does not establish that every record is current, nor does it test live HTTP status, indexing, redirects, structured data or mobile rendering.
- Search Console impressions and CTR should be used separately to prioritise page improvements; this script does not estimate ranking or traffic outcomes.

## Current audit baseline

The initial comparison found 692 records in `c2-directory.js` and 80 in `data/c2-schools-0.json`. The files share 80 KNEC-code matches, with county disagreements among some matched rows. The secondary file must therefore not be bulk-copied into the main directory.

The page's metadata and visible citation marker are also reported for review. This tool intentionally does not rewrite them.
