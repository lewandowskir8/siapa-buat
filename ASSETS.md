# Town assets

The mesh data in `src/models.js` is adapted from two [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) sources.

- [MakeHuman hm08 base](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj) by Data Collection AB, Joel Palmius and Jonas Hauquier. Only the head and upper neck were retained. Skin shading, hair, eyes, body and clothing are supplied by the game.
- [Sheen Chair](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/SheenChair) by Eric Chadwick for Wayfair, LLC. Fabric, frame and hardware meshes only. The game supplies its own timber and fabric finishes.

Meshes were welded and decimated in Blender, then stored as little-endian 16-bit coordinates (3500 units per source unit) and triangle indices in base64. The game reconstructs smooth normals at load time. The Three.js licence is in vendor/LICENSE.
