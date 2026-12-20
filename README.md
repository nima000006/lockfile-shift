# Lockfile Shift
Offline npm lockfile comparison. Node 24+, no dependencies, no network requests.
 
```powershell
node cli.ts before.json after.json
node cli.ts old-package-lock.json new-package-lock.json > changes.md
node --test core.test.ts
```

Open Lockfile-Shift.html to compare local files or load the synthetic Parcel-style example, with no server. Versions in the fixture demonstrate a transitively installed Lezer swap; this tool does not diagnose the Parcel issue or test the packages. One installed location is reported independently of other copies. Requesters are inferred by ancestor lookup, for dependencies, optional dependencies, and root dev dependencies. No peer edge, npm workspace/link traversal, platform/install filtering, or actual module-runtime resolution is asserted. An absent inferred requester is not proof no requester exists. No dependency upgrade recommendations. Resolved URL values are never reported; a change is signaled without exposing private registry details. Only npm npm-lock v2/v3 packages tables are supported.
