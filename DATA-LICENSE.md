# Data sources and licenses

Pondr's company lists (`app/data/companies.json`, `app/data/city.json` and `data-pipeline/city/city-companies-enriched.csv`) are built from two open sources. Pondr added AI tags (who a company serves, clinical area or subcategory, AI-based, hardware or software) and team corrections on top of them.

## techmap

- Source: [github.com/mluggy/techmap](https://github.com/mluggy/techmap), created by **Michael Lugassy**.
- License: [Open Database License (ODbL) v1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- Used for: all 1,367 healthtech companies and 389 of the Smart City, Energy & Infrastructure companies (names, descriptions, websites, LinkedIn pages, cities, size bands and registration numbers).
- As ODbL requires, the Pondr company lists derived from techmap are shared here under the same license, **ODbL v1.0**.

## startup-db

- Source: [github.com/tensorspace-ai/startup-db](https://github.com/tensorspace-ai/startup-db) (snapshot of 2026-10-22).
- License: [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0). See that project's NOTICE file.
- Used for: 99 of the Smart City, Energy & Infrastructure companies (names, descriptions, websites, cities and size bands). These have no Israeli registration number yet, so they use temporary IDs `uc1`…`uc99`.

## The rest of this repository

The app code, SQL, scripts and docs are © Roza Elmaleh. All rights reserved unless a license file says otherwise.
