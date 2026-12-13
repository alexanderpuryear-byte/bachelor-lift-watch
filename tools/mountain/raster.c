// Rasterizes a heightmap as a 3D surface seen from the north (camera looking south, tilted down).
// For every screen pixel it writes the grid coordinates (col, row) of the nearest visible surface point.
// Usage: raster heights.f32 W H mpp ve tilt_deg scale col0 Y0 outW outH out.f32
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <float.h>

int main(int argc, char **argv) {
  if (argc != 13) { fprintf(stderr, "bad args\n"); return 1; }
  const char *in = argv[1];
  int W = atoi(argv[2]), H = atoi(argv[3]);
  float mpp = atof(argv[4]), ve = atof(argv[5]), tilt = atof(argv[6]) * (float)M_PI / 180.f;
  float scale = atof(argv[7]), col0 = atof(argv[8]), Y0 = atof(argv[9]);
  int OW = atoi(argv[10]), OH = atoi(argv[11]);
  const char *out = argv[12];
  float *h = malloc(sizeof(float) * W * H);
  FILE *f = fopen(in, "rb"); if (!f || fread(h, sizeof(float), W * H, f) != (size_t)(W * H)) { fprintf(stderr, "read\n"); return 1; } fclose(f);
  float sn = sinf(tilt), cs = cosf(tilt);
  // Projected screen x, y and depth for every grid vertex.
  float *SX = malloc(sizeof(float) * W * H), *SY = malloc(sizeof(float) * W * H), *D = malloc(sizeof(float) * W * H);
  for (int r = 0; r < H; r++) for (int c = 0; c < W; c++) {
    int i = r * W + c; float z = h[i] * ve;
    SX[i] = (col0 - c) * mpp * scale;               // west is to the right when looking south
    SY[i] = Y0 - (r * mpp * sn + z * cs) * scale;    // farther south and higher appear higher up
    D[i] = r * mpp * cs - z * sn;                    // larger is farther from the camera
  }
  float *zb = malloc(sizeof(float) * OW * OH), *mx = malloc(sizeof(float) * OW * OH), *my = malloc(sizeof(float) * OW * OH);
  for (int i = 0; i < OW * OH; i++) { zb[i] = FLT_MAX; mx[i] = -1.f; my[i] = -1.f; }
  for (int r = 0; r < H - 1; r++) for (int c = 0; c < W - 1; c++) {
    int v[4] = { r * W + c, r * W + c + 1, (r + 1) * W + c, (r + 1) * W + c + 1 };
    float vc[4] = { c, c + 1, c, c + 1 }, vr[4] = { r, r, r + 1, r + 1 };
    int tris[2][3] = { {0, 1, 2}, {1, 3, 2} };
    for (int t = 0; t < 2; t++) {
      int a = tris[t][0], b = tris[t][1], d = tris[t][2];
      float ax = SX[v[a]], ay = SY[v[a]], bx = SX[v[b]], by = SY[v[b]], dx = SX[v[d]], dy = SY[v[d]];
      float area = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax);
      if (fabsf(area) < 1e-9f) continue;
      int x0 = (int)floorf(fminf(ax, fminf(bx, dx))), x1 = (int)ceilf(fmaxf(ax, fmaxf(bx, dx)));
      int y0 = (int)floorf(fminf(ay, fminf(by, dy))), y1 = (int)ceilf(fmaxf(ay, fmaxf(by, dy)));
      if (x1 < 0 || y1 < 0 || x0 >= OW || y0 >= OH) continue;
      if (x0 < 0) x0 = 0; if (y0 < 0) y0 = 0; if (x1 >= OW) x1 = OW - 1; if (y1 >= OH) y1 = OH - 1;
      for (int py = y0; py <= y1; py++) for (int px = x0; px <= x1; px++) {
        float qx = px + 0.5f, qy = py + 0.5f;
        float w0 = ((bx - qx) * (dy - qy) - (by - qy) * (dx - qx)) / area;
        float w1 = ((dx - qx) * (ay - qy) - (dy - qy) * (ax - qx)) / area;
        float w2 = 1.f - w0 - w1;
        if (w0 < -1e-4f || w1 < -1e-4f || w2 < -1e-4f) continue;
        float depth = w0 * D[v[a]] + w1 * D[v[b]] + w2 * D[v[d]];
        int o = py * OW + px;
        if (depth < zb[o]) {
          zb[o] = depth;
          mx[o] = w0 * vc[a] + w1 * vc[b] + w2 * vc[d];
          my[o] = w0 * vr[a] + w1 * vr[b] + w2 * vr[d];
        }
      }
    }
  }
  FILE *g = fopen(out, "wb");
  fwrite(mx, sizeof(float), OW * OH, g); fwrite(my, sizeof(float), OW * OH, g); fwrite(zb, sizeof(float), OW * OH, g);
  fclose(g);
  return 0;
}
