# HorangHill Editor MCP - Workspace Authoring Reference

The HorangHill editor exposes its live 3D workspace over a local
MCP server. Clients can read, add, edit, and delete scene nodes while the
editor window is open.

| | |
|---|---|
| Server name | `horanghill-editor` |
| Version | `1.0.0` |
| Transport | Streamable HTTP (stateless, JSON response) |
| Endpoint | `http://127.0.0.1:3210/mcp` |
| Bind address | `127.0.0.1` only |
| Started by | Opening the editor window (`index.html`) |
| Primitives | Tools and resources only - no prompts are registered |

---

## Connecting

OpenCode / MCP client config:

```json
{
  "mcp": {
    "servers": {
      "horanghill": {
        "type": "remote",
        "url": "http://127.0.0.1:3210/mcp"
      }
    }
  }
}
```

Raw JSON-RPC (initialize, then call a tool):

```http
POST http://127.0.0.1:3210/mcp
Content-Type: application/json
Accept: application/json, text/event-stream
```

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "getWorkspace",
    "arguments": {}
  }
}
```

> Restart the client (or reconnect the MCP server) after restarting the editor,
> otherwise the client may keep a stale tool list from the previous process.

---

## Tools

### `getWorkspace`

Returns the entire scene as a JSON string.

- Arguments: none
- Result: `content[0].text` = `JSON.stringify(sceneSchematics)`
- Each entry is a full node object, including its `uuid`

### `workspaceNodesReference`

Returns the editor's node templates (`nodeTemplates`) as JSON.

- Arguments: none

### `appendNode`

Adds one node to the end of the scene.

- Argument `data` (string): JSON-stringified node object
- `uuid` is assigned automatically (`makeUniqueId`) and overwrites any value sent
- Returns `"Executed successfully"` (no created node is echoed back)
- No schema validation - send a complete, well-formed node

### `editNode`

Replaces an existing node, matched by `uuid`.

- Argument `data` (string): JSON-stringified **complete** node object including `uuid`
- The object replaces the old entry at the same list index
- Unknown/missing `uuid` is a **silent no-op** (still returns success)
- Fields omitted from the payload are lost, so read the node first, modify, then send it back

### `deleteNode`

Removes a node by UUID.

- Argument `data` (string): the raw UUID, e.g. `"693r"` (not a JSON object)
- Unknown UUID is a silent no-op
- Deleting does not clean up scene history; undo may restore the node in the editor UI

---

## Node Model

### Common fields

| Field | Type | Meaning |
|---|---|---|
| `name` | string | Label shown in the scene explorer |
| `type` | string | Node type (see below) |
| `x`, `y`, `z` | number | **Center** position in world units |
| `rotx`, `roty`, `rotz` | number | Euler rotation in **radians** |
| `sizeX`, `sizeY`, `sizeZ` | number | Full extent (scale applied to a 1-unit geometry) |
| `color` | string | `#rrggbb`; multiplies the texture if one is set |
| `tex` | `false` \| string | `false`, or an image data URL |
| `opacity` | number | `0`-`1`; anything other than `1` renders transparent |
| `initScript` | string | Page JS run on scene load (player runtime) |
| `updateScript` | string | Per-frame JS (player runtime) |
| `clickScript` | string | JS on click (player runtime) |
| `mass` | number | Physics mass (`0` = static) |
| `uuid` | string | 4+ char ID, assigned by the editor; used by edit/delete |

### Common Types

| `type` | Geometry | Notes |
|---|---|---|
| `cube` | `BoxGeometry(1,1,1)` | Main building block. `size*` = full box dimensions |
| `spherev2` | `SphereGeometry(0.5, 16, 12)` | `size*` = full diameter |
| `cylinderv2` | `CylinderGeometry(0.5, 0.5, 1, 32)` | `sizeY` = height, `sizeX`/`sizeZ` = diameter |
| `spawnnode` | Box | Player spawn marker; extra `team` field (`"none"` or team name) |
| `light` | THREE light | Extra `intensity`, `distance`; no `size*`, `tex`, or `opacity` |
| `importedGLTFModel` | GLTF | `gltfData` = data URL of the model |

---

## Geometry & Rendering Conventions

- **Y is up.** Ground objects have their top at `y = 0` by convention.
- Position is the object's **center**. A cube's base is `y - sizeY / 2`.
- Rotation is in radians (`THREE.Object3D.rotation.set`); `roty: 0.55` is ~31 degrees.
- The scene is a flat list - no parent/child hierarchy.
- A blank project contains a fixed baseplate: `32 x 1 x 32` cube at `(0, -1, 0)`, top at `y = -0.5`. It can now be removed with `deleteNode`.
- Renderer behavior in `sceneLoader.js`:
  - Nodes without a texture and with `opacity === 1` are **instanced** per type (cheap, best for massing).
  - Nodes with a texture or `opacity !== 1` become individual meshes (fine for detail, slower at scale).
  - Material is `MeshPhongMaterial`; nodes cast and receive shadows.
- Avoid coplanar faces (z-fighting) between separate nodes; offset by at least `0.01`.

---

## Textures

`tex` accepts a self-contained data URL:

- SVG: `data:image/svg+xml;charset=utf-8,<encodeURIComponent(svg)>`
- Raster: any base64 image data URL (e.g. from a file input)

The editor's file picker produces the same format (`FileReader.readAsDataURL`).

Rules of thumb:

- Set `color` to `"#ffffff"` (or a light tint) when you want the texture's own colors.
- Box UVs show the full image **once per face** - there is no repeat setting. Use a tall canvas (e.g. `32 x 64`) for a facade, or split a tower into stacked nodes.
- Texture caching is keyed by `uuid`. **Changing `tex` via `editNode` will show the old cached texture** until the editor restarts. To retexture, delete the node and append a new one (new UUID), or edit the texture through the UI.

Minimal SVG facade generator:

```js
function windowTexture(bg, glass, lit, cols, rows, seed) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="64">`;
  s += `<rect width="32" height="64" fill="${bg}"/>`;
  const cw = 32 / cols, rh = 64 / rows;
  let x = seed;
  const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647;
  for (let ry = 0; ry < rows; ry++)
    for (let cx = 0; cx < cols; cx++)
      s += `<rect x="${(cx * cw + 0.8).toFixed(1)}" y="${(ry * rh + 1).toFixed(1)}" `
         + `width="${(cw - 1.6).toFixed(1)}" height="${(rh - 2).toFixed(1)}" `
         + `fill="${rnd() < 0.15 ? lit : glass}"/>`;
  s += `</svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
}
```

---

## Recipes

### Read and inspect

```js
const ws = JSON.parse(await getWorkspace());
const byType = {};
for (const n of ws) byType[n.type] = (byType[n.type] || 0) + 1;
```

### Add a building with a facade

```js
const tex = windowTexture("#8b8478", "#2b343d", "#f4cb83", 5, 5, 12345);
await appendNode(JSON.stringify({
  name: "bld-01", type: "cube",
  x: 10, y: 8, z: -6,
  rotx: 0, roty: 0, rotz: 0,
  sizeX: 6, sizeY: 16, sizeZ: 6,
  color: "#ffffff", tex, opacity: 1,
  initScript: "", updateScript: "", clickScript: "", mass: 0
}));
```

### Make water translucent (read-modify-write)

```js
const ws = JSON.parse(await getWorkspace());
const water = ws.find(n => n.name === "seine");
water.opacity = 0.42;
await editNode(JSON.stringify(water));
```

### Move a node

```js
const ws = JSON.parse(await getWorkspace());
const n = ws.find(n => n.name === "tower");
n.x += 5; n.y = 12;
await editNode(JSON.stringify(n));
```

### Delete the default baseplate

```js
const ws = JSON.parse(await getWorkspace());
const base = ws.find(n => n.type === "cube" && n.sizeX === 32 && n.sizeY === 1 && n.sizeZ === 32);
if (base) await deleteNode(base.uuid);
```

### Build in batches

There is no batch tool. Append one node per call, sequentially:

```js
for (const node of nodes) {
  await appendNode(JSON.stringify(node));
}
```

---

## Gotchas & Troubleshooting

| Symptom | Cause / fix |
|---|---|
| `Unknown tool 'deleteNode'` / `editNode` | Client tool list is stale after an editor restart. Restart the MCP client connection, or call `tools/call` directly. |
| `Already connected to a transport` | Parallel requests against one server instance. Serialize all tool calls. |
| `editNode` returns success but nothing changes | UUID not found - the update is a silent no-op. Re-read `getWorkspace` and match `uuid` exactly. |
| Node fields disappeared after `editNode` | Whole-node replacement. Send the complete object, not a patch. |
| Texture does not update after `editNode` | Texture cache is keyed by UUID. Delete + re-append, or restart the editor. |
| Materials look flat / tinted | `color` multiplies `tex`; use `#ffffff` for true texture colors. |
| Two surfaces flicker | Coplanar faces. Offset one node by 0.01 or more. |
| Large scene is slow | Every textured/translucent node renders individually. Prefer `tex: false`, `opacity: 1` for massing; texture only prominent buildings. |
| Baseplate in a "blank" scene | It is the default `32 x 1 x 32` cube at `y = -1`. Delete it by UUID, or cover it. |

### Notes on the server implementation

- `appendNode` evaluates `mcpAddNode(<data>)` inside the renderer, so `data` must be valid JSON/JS.
- `editNode` evaluates `mcpUpdate(<data>)`; `deleteNode` evaluates `mcpDelete("<uuid>")`.
- Every mutation calls `listSchematic()`, which reloads the 3D scene (`loadScene`) and rebuilds the sidebar - no manual refresh is required.
- `addObject()` only records editor undo history; it is not a scene reload.
- IDs are 4 characters from `A-Za-z0-9`, extended only on collision.