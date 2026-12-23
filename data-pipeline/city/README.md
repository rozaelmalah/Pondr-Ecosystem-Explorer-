# Smart City, Energy & Infrastructure data

How `app/data/city.json` was built (2026-11-26).

1. **Company list:** a reviewed list of 488 companies (Group and Subcategory per company), cleaned by hand from keyword matches in techmap plus companies from startup-db. `sheet_map.txt` holds the techmap rows (registration number + subcategory code); `sheet_sdb.txt` the startup-db rows (name + code).
2. **Details:** `build_city.py` pulls descriptions, links, city and size from techmap (by registration number) and startup-db (by name). Sizes for startup-db rows come from the reviewed list (`sdb_size.txt`).
3. **AI tags:** `ai_tags.py` (AI-based, 63 companies) and `apply_serves.py` (who it serves, and hardware or software). Each company was tagged by reading its description.
4. **Result:** `city-companies-enriched.csv` and `app/data/city.json`.

IDs: techmap companies use their Israeli registration number; startup-db companies use temporary IDs `uc1`…`uc99` until a registration number is found. A data refresh must skip them when matching against techmap and never overwrite or remove them.

Data licenses: see [DATA-LICENSE.md](../../DATA-LICENSE.md).
