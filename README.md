# Flexalon Unified Extension v0.5.12 — Cocos Creator >= 3.8.2

**One extension, everything included.** The package carries all 43 runtime TypeScript files, 18 Custom Inspectors, the Guide Panel, and an offline HTML guide.

## Install (new project)

1. Extract the folder `flexalon-tools` into `<YourProject>/extensions/flexalon-tools/`. Ensure `package.json` is directly inside that folder (not nested twice).
2. In Creator, open **Extension Manager → Project**, enable/reload `flexalon-tools`, and reopen the project if needed.
3. In the **Assets** panel look for the mounted database **flexalon-tools**, with `flexalon/Core`, `flexalon/Layouts`, etc.
4. Select a Node → **Add Component → Flexalon → Flexible Layout**. `FlexalonObject` is added via `@requireComponent`.
5. Open **Extensions → Flexalon → Open Flexalon Guide** for illustrated tutorials.

**No `assets/flexalon` copy is required.** Cocos Creator loads the runtime TypeScript from the extension's read-only `asset-db` mount (`contributions.asset-db.mount`, `./assets`). This is supported by the Cocos 3.8 extension system. Example import from a project script:

```ts
import { FlexalonFlexibleLayout } from 'db://flexalon-tools/flexalon/Layouts/FlexalonFlexibleLayout';
```

If your project uses a different class path convention or your IDE cannot resolve `db://` until the editor refreshes, use the TypeScript import suggestion from Creator's Assets panel.

## Upgrading an existing v0.4.x project — important

**Back up your project first.** Do not install the same runtime scripts both in `assets/flexalon` and the mounted extension. Duplicate `@ccclass` registrations and duplicate UUIDs can cause import/build failures.

- If the project contains `assets/flexalon`, close Creator. Make a backup of that folder (including `.meta`) outside the project. Some earlier Flexalon ZIPs omitted `.meta` for certain classes, so scenes/prefabs may refer to UUIDs generated locally.
- For automatic UUID-preserving migration, run the optional script (Node 18+):

```bash
node extensions/flexalon-tools/scripts/migrate-legacy.cjs --project /path/to/YourProject
```

The script **does not delete any legacy source**: it backs up the old folder outside `assets` and renames it out of the asset database after validating collisions. Run while the editor is closed. Then start Creator, enable the extension, and verify all scenes/prefabs before deleting the backup. See `docs/MIGRATION_VI.md`.

- Fresh installation needs **no migration** and no command line.

## Install directly from Git (source build)

Clone from your Cocos project root, then install the extension's locked dependencies (Node 18+):

```bash
git clone https://github.com/PhuNope/cocos-flexalon.git extensions/flexalon-tools
npm --prefix extensions/flexalon-tools ci --include=dev
```

If Flexalon is already registered in the parent project's `.gitmodules`, restore the pinned submodule instead of cloning it as a separate repository:

```bash
git submodule update --init --recursive -- extensions/flexalon-tools
npm --prefix extensions/flexalon-tools ci --include=dev
```

Git does not execute repository-defined build scripts on an ordinary clone or submodule update. To automate setup for the whole Cocos project, add the following script to the **parent project's** package.json (merge with any existing scripts rather than replacing them):

```json
{
  "scripts": {
    "setup:flexalon": "git submodule update --init --recursive -- extensions/flexalon-tools && npm --prefix extensions/flexalon-tools ci --include=dev",
    "postinstall": "npm run setup:flexalon"
  }
}
```

Then run `npm install` (or `npm ci` if the parent has a lockfile) from the parent after cloning. The extension's postinstall builds `dist/` locally; never commit generated `dist/` or `node_modules/`. Enable/reload in Creator after the build succeeds. For manual rebuilds run `npm run build` in the extension. The compiler is isolated from ancestor project @types. Release ZIPs remain prebuilt and require no npm install.

## Maintainers

- `assets/flexalon`: runtime TypeScript (`.meta` UUIDs pinned for updates).
- `src`, `dist`: extension UI and compiled JS. Only `src` is compiled by the extension's TypeScript config; **do not compile `assets/flexalon` using Node/extension `tsc`**. Creator compiles it as engine assets.
- `src/contributions/inspector`: 18 Custom Inspector panels; `src/panels/guide`: 20 illustrated Vietnamese lessons.
- `docs/Flexalon_Guide_VI.html`: offline HTML.
- `npm run build`: rebuild inspector/editor JS (run `npm ci` first to use the pinned TypeScript version).
- `npm run verify`: validate manifest, runtime and `.meta` mappings offline.

Testing: extension build and mocked runtime/inspector tests only, not live Cocos Creator 3.8.2/3.8.8 Editor or device builds. Verify read-only DB mount, scene serialization, preview and build in your actual project.

## Building a GitHub Release ZIP

Keep the **contents** of this `flexalon-tools` folder at your GitHub repository root so GitHub can find `.github/workflows/release.yml`.

```bash
npm ci
npm run release
npm run release:check
```

Produces `release/flexalon-tools-v0.5.12.zip` with one top-level `flexalon-tools/` folder. **Minimal installer allowlist**: only runtime `.ts/.meta`, compiled JS/HTML/CSS needed by Editor/Inspector/Guide, `package.json`, panel icon, `README_VI.md`, and optional legacy migrator plus its migration instructions. Source `src/`, TypeScript build dependencies, lockfile, tsconfig, workflow, tests, offline HTML and screenshot previews are excluded. The illustrated Guide Panel stays fully functional. Run `npm run release:files` to inspect every included path; edit `scripts/release-manifest.cjs` to change the allowlist. `npm run release` rebuilds and checks the package, creates ZIP, and verifies its CRC/decompression against disk files. `release:check` can be run again separately.

Pushing the matching tag (`git tag v0.5.12 && git push origin v0.5.12`) triggers the workflow. It runs `npm ci`, `npm run release`, verifies the ZIP, and creates/updates the corresponding GitHub Release using `GITHUB_TOKEN`. Use GitHub Actions manual dispatch to publish an **existing** tag. Tag version must equal `v` + package version.


**Note:** Pushing a new package version to `main` runs the release workflow, which verifies the ZIP, creates the matching tag if needed and publishes the GitHub Release. Pushes to `dev` produce QA artifacts only. Matching tag pushes and manual dispatch with an existing tag are also supported. Generated `dist/` is ignored by Git and built from `src/` by npm postinstall or the packaging workflow.

## Cocos-Gizmos v3 — Scene visualization

Install [PhuNope/Cocos-Gizmos](https://github.com/PhuNope/Cocos-Gizmos) v3.0.3 or a newer v3 build separately (Cocos Creator >=3.8.2).
Flexalon uses only structural TypeScript types and `globalThis.Gizmos2D` at runtime.
It does NOT import, bundle, register or redeclare Gizmos, so other extensions reuse the same Gizmos runtime.
Without Cocos-Gizmos enabled, Flexalon keeps working without visuals. The adapter is editor-only (not Preview/game), uses the v3 frame lifecycle and clamps grid labels to 11–22 Scene screen pixels.

Select a Node and enable **Show Gizmos** (optionally **Show Child Bounds**). Cyan: bounds;
green: padding; yellow: margin/drop zone; pink: circle/curve/shape guides. Circle
XZ/ZY and draggable handles are not implemented yet. Temporary Gizmos nodes are
excluded from layout measurement. The v3 migration is included in v0.5.11.


## Stable v0.5.5: Flexalon Auto Updater

Flexalon checks stable GitHub Releases in the Cocos Creator Editor when a project opens. Open **Extensions → Flexalon → Check for Updates**, or **Open Flexalon Guide → Check Update**, to compare versions manually. A popup can offer to open the updater when a stable newer release is available.

After user confirmation, the updater shows download progress in the Guide, downloads the official ZIP over HTTPS, verifies the archive and installer manifest, and uses an independent helper copied into `<project>/.flexalon-updater/` to back up and replace the extension. The helper requests normal Cocos Editor shutdown. **Only after the Editor process exits** does it remove regenerable project caches `temp/` and `library/`; an external cleanup process then removes the complete `.flexalon-updater/` workspace (including the temporary backup). Failed installations roll back and retain diagnostics.

Save open scenes and back up the project before updating. The first project startup after cleaning caches may take longer. Never delete `assets/`, `settings/`, `local/`, or `build/`. Editor shutdown and file replacement must also be tested on the target Windows Cocos Creator installation.

## Nested layout ownership (development)

A Flexalon layout is arranged by its direct parent only when that parent's last enabled layout includes the node in its layout items. A plain UI node or an excluded item (Skip Layout, dragging, Ignore Parent Layout) breaks that chain: an active layout beneath it can update its own children independently. Auto Update controls autonomous updates; manual Refresh Layouts and Flexalon manager ForceUpdate also refresh manual layouts. Parent-assigned nested sizes are preserved. The event-driven dirty scheduler stops at plain nodes and targets the active owner.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for the stable v0.5.6 improvements (event-driven Dirty Layout and Interactable drag/drop fixes). Release notes: [docs/releases/v0.5.6.md](docs/releases/v0.5.6.md).
