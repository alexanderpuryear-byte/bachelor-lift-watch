# Mountain picture

1. The `mapdata` branch has a one-off workflow that downloads AWS Terrain Tiles (zoom 14) and OpenStreetMap data for the Mt. Bachelor box. Push to that branch to run it.
2. `dem.py` builds the elevation grid. `parse_osm.py` pulls out lifts, runs, forest, buildings and roads.
3. `gcc -O3 -march=native -ffast-math -o raster raster.c -lm` builds the rasterizer.
4. `python3 render.py 2400 0.42` renders the view from the north and writes `mountain.png` and `mountain.json` (lift positions, 0 to 1 across the picture).

Palette: night #16115E, indigo #3730AA, coral #FF653F, gold #FFC85C, running green #2FBF7A.
