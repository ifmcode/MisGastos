# V1 order: My Finance migration and legal publication before the redesign

> Date: 02/12/2026
> Status: decided; roadmap and ticket metadata updated. No app code changed.
> Related: `roadmap.md` Phase 8, TICKET-013, TICKET-053, TICKET-083, TICKET-074,
> TICKET-040 and TICKET-081.

> **Format superseded later on 02/12/2026:** the order below still holds, but the
> export contract is no longer a JSON snapshot. TICKET-013 now emits an XLSX
> workbook (plus a PDF only if the spike passes) and TICKET-053 reads that layout;
> TICKET-054 keeps a separate internal lossless snapshot. See
> [`2026-12-02-xlsx-export-and-internal-backup.md`](2026-12-02-xlsx-export-and-internal-backup.md)
> and `data-formats.md`. The "canonical TICKET-013 snapshot" sentence in this note
> is the superseded part.

## Decision

The V1 Phase 8 order is now:

```text
TICKET-081 (done) → TICKET-013 → TICKET-053 → TICKET-083 → TICKET-074 → TICKET-040
```

- **TICKET-013** closes the canonical export/migration contract. It is no longer
  post-V1.
- **TICKET-053** imports the owner's historical data from **My Finance**
  (`ru.innim.my_finance`). The owner will supply that app's export format when the
  ticket starts; TICKET-053 adds a source adapter and must not guess the file shape.
  The canonical TICKET-013 snapshot remains the internal contract.
- **TICKET-083** (legal publication, owner data, counsel review and Play declarations)
  is now V1/Phase 8, not post-V1, and runs before the redesign.
- **TICKET-074** is the penultimate V1 ticket and **TICKET-040** the last; V1 ships when
  TICKET-040 closes.

## Consequences

- **Current Focus** moves from TICKET-074 to TICKET-013.
- TICKET-013 and TICKET-053 move from Phase 9/post-V1 into Phase 8; TICKET-083 moves from
  the post-V1 backlog into Phase 8.
- TICKET-054 (Google Drive backup) stays post-V1; TICKET-082 (web cookies/consent)
  stays post-V1 and consumes the published pages from TICKET-083.
- The My Finance format, column mapping and idempotency strategy are deliberately
  deferred until the owner provides a real export file.

## Verification

Docs only: the roadmap, tickets, README and project memory were reordered; no
application source, tests, rules or dependencies changed.
