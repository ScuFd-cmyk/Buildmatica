# Handoff: Minecraft builds for Buildmatica Plus (Bedrock)

Paste everything below the line into a new Claude Code **cloud** session on the `ScuFd-cmyk/Buildmatica` repo, then add your next build request at the end.

---

## Context

I make custom Minecraft builds and convert them for the **Buildmatica Plus** add-on in **Minecraft Bedrock**. The pipeline:

1. Build with the VibeSchem / `minecraft-schematic-lab` engine, running in this cloud container.
2. Export a `.schem` file.
3. I convert it myself to a `.mcaddon` with the VoxenMC Buildmatica Plus Generator.
4. I import it in Bedrock and put my builds pack **above** Buildmatica Plus in both Resource Packs and Behavior Packs.

Installing it locally on my Windows PC didn't work, so **everything runs in the cloud session**. Please don't send me back to a local install.

## Previous build (for reference)

`exports/town-center-plaza/` on branch `claude/dazzling-fermat-dc58p9`: a 31×31×12 medieval town plaza with a gazebo fountain, 8 travel pedestals, a rest shelter, gardens and benches. It contains:
- `generate_spec.py`: a Python script that writes the BuildSpec JSON. **Reuse this pattern**: Python builds the spec, and JS `script` ops handle the procedural parts.
- `buildspec.json`, `town_center_plaza.schem` (Sponge v2), `town_center_plaza_v3.schem`, `materials.csv`, plus preview PNGs.

## Setup that worked (run first)

```bash
mkdir -p /home/user/vibeschem-src && cd /home/user/vibeschem-src
git clone --depth 1 https://github.com/SimoneRecchia/minecraft-schematic-lab.git
cd minecraft-schematic-lab
corepack enable pnpm && corepack prepare pnpm@11.6.0 --activate
pnpm install && pnpm build
NODE_USE_ENV_PROXY=1 MSL_NO_BROWSER=1 PORT=8765 nohup pnpm --dir apps/server start > /home/user/vibeschem-src/server.log 2>&1 &
curl -s http://127.0.0.1:8765/api/health   # expect {"ok":true,...}
```

- `NODE_USE_ENV_PROXY=1` is required. Without it, Node's `fetch` bypasses the proxy and the texture download fails with "fetch failed".
- To restart the server, stop it with `pkill -f "src/index.ts"` (`pkill -f "tsx src/index.ts"` misses it), or an old server keeps port 8765. Check that textures are ready with `curl -s http://127.0.0.1:8765/api/assets/1.21.4/status` (wait for `"state":"ready"`).
- **Don't run `scripts/setup.sh`.** It registers an MCP connector that won't load mid-session. Drive the engine over the **HTTP API** instead.
- Guides: `apps/server/guides/` (`spec.md`, `workflow.md`, `scripts.md`, `roofs.md`, `details.md`, `palettes.md`, `styles.md`). Read `spec.md` and `workflow.md` before writing a spec.

## HTTP API used

- Build: `curl -s -X POST http://127.0.0.1:8765/api/build -H 'content-type: application/json' --data @spec.json` (body is `{"spec": {...}}`). Errors come back as HTTP 422 with a list.
- Edit: `POST /api/build/edit` with `{"edits":[...]}`.
- Inspect a block: `GET /api/build/inspect?x=&y=&z=`
- Renders: `GET /api/render.png?views=iso,iso_nw,top&size=900` (add `&cutY=4` for a cutaway). These **need the viewer open**, so keep a headless Playwright page on `http://127.0.0.1:8765/` running in the background (`require('playwright')`, `chromium.launch()`).
- Export: `GET /api/export/schem` (Sponge v2, the default to send), `/api/export/schem3`, `/api/export/materials` (CSV).

## Known limitations

- Use the **"Buildmatica"** cloud environment. It allows `piston-meta.mojang.com` and `piston-data.mojang.com`, so the viewer gets real Minecraft textures. On the Default environment those hosts are blocked and renders show flat colours.
- The live viewer at 127.0.0.1:8765 runs inside the container and **can't be opened from my browser**. Show me PNG renders instead.
- `.schem` is a Java format. Build with `"minecraftVersion": "1.21.4"` and use only blocks that exist in Bedrock too. Avoid Java-only blocks.
- Sign text and flowing water may not survive the Bedrock conversion.

## How I want each build delivered

1. Respect my size limits exactly (check the `size` in the build response).
2. Use only the materials I list. Name any extra filler blocks the roof op adds (e.g. planks or slabs).
3. Give every operation an `id`, and use palette keys so tweaks are one-liners.
4. Render, critique and fix before showing me. Send the previews and the `.schem` files with SendUserFile.
5. Save everything under `exports/<build-name>/` (spec generator, spec JSON, `.schem` v2 + v3, `materials.csv`, previews), commit and push it to the session branch.
6. End with a short recap and the Bedrock import / pack-order reminder.

## Next build request

<!-- Describe the structure, exact size (W x D, max height), style, materials, and any reference images. -->
