# Inspección del modelo: PSX Low Poly Skeleton (Puck, CC0)

Archivos recibidos: FBX, .blend y texturas (base, variante 2, variante GBC). Licencia CC0 (comprobada en la página de itch.io del autor).

## Hallazgos
| Aspecto | Resultado |
|---|---|
| Geometría | **Una sola malla estática**: 1762 triángulos, 5286 vértices (no indexados) |
| Rig / huesos | **El FBX no tiene esqueleto ni skin**. El .blend contiene un metarig de Rigify, pero Blender no estaba disponible para exportarlo |
| Animaciones | **Ninguna** en el FBX |
| Textura | 128×128, UV por cara; se mantiene la original sin tocar. Variantes: `skeleton_base`, `skeleton_variant2`, `skeleton_gbc` |
| Escala / orientación | Altura ≈ 1.134 u tras escalar 1/400; mira a +Z; izquierda del personaje = +X |

## Qué se hizo (`tools/build-skeleton.mjs`)
1. Se lee el FBX y se separa la malla en **19 componentes conectados** (costillas, columna, pelvis, esternón, cráneo, 2 clavículas, 2 brazos, 2 antebrazos, 2 muslos, 2 espinillas, 2 pies, 2 manos). No se altera ningún vértice ni proporción.
2. Se calculan 15 articulaciones a partir de los extremos de cada hueso y se escribe un GLB (`public/assets/models/skeleton.glb`) con una jerarquía de nodos.
3. Las animaciones (idle, andar, correr, sentarse, tumbarse, etc.) son **procedurales por partes rígidas** (`src/characters/SkeletonActor.js`). No son animaciones del autor ni de un rig; se declaran así en el GDD y el README.

## Limitaciones
- Al ser partes rígidas, las articulaciones no deforman; en las uniones puede verse el corte entre piezas.
- Si se dispone de Blender, exportar el metarig con animaciones permitiría sustituir el animador procedural.
