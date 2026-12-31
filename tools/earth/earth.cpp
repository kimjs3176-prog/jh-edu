// 공룡 지구의 그림을 구워요: 땅 테두리 → 높이·색·굴곡(노멀)·바다 반짝임·구름.
// 쓰는 법은 tools/earth/bake.sh. 결과는 PPM/PGM이고 webp로 바꿔서 css/globe/에 넣어요.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <fstream>
#include <sstream>
#include <string>
#include <thread>
#include <vector>
using namespace std;

struct V3 { float x, y, z; };
static V3 operator+(V3 a, V3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
static V3 operator*(V3 a, float k) { return {a.x * k, a.y * k, a.z * k}; }
static float dot(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static V3 mix(V3 a, V3 b, float t) { t = clamp(t, 0.f, 1.f); return a * (1 - t) + b * t; }
static float smooth(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.f, 1.f); return t * t * (3 - 2 * t); }
static V3 hex(uint32_t c) { return {float(c >> 16 & 255), float(c >> 8 & 255), float(c & 255)}; }
static const float PI = 3.14159265358979f, RAD = PI / 180;

// 공 위에서 이음매가 없도록 3차원 노이즈를 써요
static uint32_t hashi(int x, int y, int z) {
  uint32_t h = uint32_t(x) * 374761393u + uint32_t(y) * 668265263u + uint32_t(z) * 2147483647u;
  h = (h ^ (h >> 13)) * 1274126177u; return h ^ (h >> 16);
}
static float rnd(int x, int y, int z) { return (hashi(x, y, z) & 0xffffff) / float(0xffffff); }
static float vnoise(V3 p) {
  int X = floor(p.x), Y = floor(p.y), Z = floor(p.z);
  float fx = p.x - X, fy = p.y - Y, fz = p.z - Z, s = 0;
  auto q = [](float t) { return t * t * t * (t * (t * 6 - 15) + 10); };
  float u = q(fx), v = q(fy), w = q(fz);
  for (int i = 0; i < 8; i++) {
    int a = i & 1, b = i >> 1 & 1, c = i >> 2;
    s += (a ? u : 1 - u) * (b ? v : 1 - v) * (c ? w : 1 - w) * rnd(X + a, Y + b, Z + c);
  }
  return s * 2 - 1;
}
static float fbm(V3 p, int oct) { float s = 0, a = .5f; while (oct--) { s += a * vnoise(p); p = p * 2.03f + V3{3.1f, 7.7f, 1.3f}; a *= .5f; } return s; }
static float ridged(V3 p, int oct) { float s = 0, a = .55f; while (oct--) { float n = 1 - fabs(vnoise(p)); s += a * n * n; p = p * 2.1f + V3{5.2f, 1.7f, 9.1f}; a *= .5f; } return s; }
// 가장 가까운 점까지의 거리: 숲의 동글동글한 나무 덩어리에 써요
static float cells(V3 p) {
  int X = floor(p.x), Y = floor(p.y), Z = floor(p.z); float best = 9;
  for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) for (int c = -1; c < 2; c++) {
    int i = X + a, j = Y + b, k = Z + c;
    V3 q = {i + rnd(i, j, k) - p.x, j + rnd(i + 71, j, k) - p.y, k + rnd(i, j + 37, k) - p.z};
    best = min(best, dot(q, q));
  }
  return sqrt(best);
}

static V3 dirOf(float lat, float lon) { float c = cos(lat * RAD); return {c * cos(lon * RAD), sin(lat * RAD), c * sin(lon * RAD)}; }
static float angTo(V3 a, V3 b) { return acos(clamp(dot(a, b), -1.f, 1.f)) / RAD; }

struct Range { float width, height; vector<pair<float, float>> pts; };
static const vector<Range> RANGES = {
  {4.6f, .85f, {{62, -145}, {60, -135}, {52, -120}, {45, -112}, {38, -107}, {31, -105}, {22, -103}}},          // 로키
  {3.2f, 1.f, {{9, -74}, {0, -78}, {-10, -76}, {-17, -69}, {-27, -68.5}, {-38, -70.5}, {-51, -73}}},           // 안데스
  {4.6f, 1.15f, {{36, 71}, {34, 77}, {29.5, 84}, {28.5, 92}, {30, 98}}},                                        // 히말라야
  {4.2f, .6f, {{36.5, 78}, {37, 90}, {34, 98}}}, {3.2f, .7f, {{42, 74}, {43, 84}, {48, 90}, {51, 100}}},         // 티베트·톈산·알타이
  {2.4f, .7f, {{44, 6}, {46.5, 9}, {47, 13}}}, {1.6f, .45f, {{42.7, -1}, {42.5, 2}}}, {2.f, .4f, {{49, 20}, {46, 25}}},
  {2.f, .7f, {{43, 41}, {41, 47}}}, {2.8f, .6f, {{37, 44}, {32, 50}, {28, 56}}}, {2.4f, .5f, {{66, 60}, {58, 59}, {52, 58}}},
  {2.4f, .55f, {{60, 7}, {65, 14}, {68.5, 20}}}, {2.4f, .55f, {{31, -7}, {34, 0}, {35.5, 6}}},
  {2.8f, .65f, {{12, 38}, {5, 37}, {-3, 36.5}, {-10, 34.5}}}, {2.4f, .45f, {{-28, 29}, {-32, 25}}},
  {2.4f, .4f, {{46, -71}, {41, -76}, {35, -83}}}, {2.2f, .4f, {{-17, 145}, {-28, 152}, {-36, 148}}},
  {1.3f, .55f, {{41, 141}, {36, 138}, {33.5, 133}}}, {1.1f, .5f, {{41, 127.5}, {38, 128.4}, {35.6, 128}}},
  {2.6f, .5f, {{57, 160}, {62, 160}, {66, 142}, {60, 135}}}, {1.8f, .55f, {{-5, 141}, {-7, 146}}}, {1.6f, .5f, {{-42, 172}, {-45, 168}}},
  {5.f, .5f, {{72, -40}, {66, -44}}},
};
static float mountains(V3 d) {
  float best = 0;
  for (auto &r : RANGES) for (size_t i = 0; i + 1 < r.pts.size(); i++) {
    V3 a = dirOf(r.pts[i].first, r.pts[i].second), b = dirOf(r.pts[i + 1].first, r.pts[i + 1].second), ab = b + a * -1;
    float t = clamp(dot(d + a * -1, ab) / dot(ab, ab), 0.f, 1.f);
    V3 p = a + ab * t; p = p * (1 / sqrt(dot(p, p)));
    float k = angTo(d, p) / r.width;
    best = max(best, r.height * exp(-k * k));
  }
  return best;
}
struct Blob { float lat, lon, rLon, rLat; };
static const vector<Blob> FOREST = {{-5, -62, 20, 13}, {0, 21, 14, 8}, {12, 103, 13, 12}, {-2, 112, 18, 7}, {59, 95, 62, 8}, {55, -98, 42, 8}, {59, 32, 28, 7}, {36, -82, 10, 9}, {36, 128, 7, 8}, {49, 10, 14, 6}, {28, 113, 11, 8}};
static const vector<Blob> DESERT = {{23, 10, 30, 9}, {24, 46, 13, 9}, {42, 100, 17, 6}, {40, 62, 12, 5}, {-25, 132, 16, 8}, {34, -110, 9, 7}, {-23, 18, 7, 8}, {-45, -69, 4.5, 8}, {28, 67, 8, 6}, {-22, -69, 3, 7}};
static float blobs(const vector<Blob> &list, float lat, float lon) {
  float m = -9;
  for (auto &b : list) { float dx = (lon - b.lon) / b.rLon, dy = (lat - b.lat) / b.rLat; m = max(m, 1 - (dx * dx + dy * dy)); }
  return m;
}

template <class F> static void rows(int H, F f) {
  int n = max(1u, thread::hardware_concurrency()); vector<thread> t;
  for (int k = 0; k < n; k++) t.emplace_back([=] { for (int y = k; y < H; y += n) f(y); });
  for (auto &x : t) x.join();
}
static void save(const string &path, int W, int H, int ch, const vector<uint8_t> &d) {
  ofstream o(path, ios::binary); o << (ch == 3 ? "P6\n" : "P5\n") << W << ' ' << H << "\n255\n"; o.write((const char *)d.data(), d.size());
}
static uint8_t u8(float v) { return uint8_t(clamp(v + .5f, 0.f, 255.f)); }

int main(int argc, char **argv) {
  if (argc < 4) { fprintf(stderr, "earth <land.txt> <out dir> <width>\n"); return 1; }
  const int W = atoi(argv[3]), H = W / 2; const string out = string(argv[2]) + "/";
  // 1) 땅 테두리 → 땅이 덮은 비율 (한 칸을 4줄×가로 정확히)
  vector<vector<pair<float, float>>> rings; { ifstream in(argv[1]); string line; while (getline(in, line)) { istringstream s(line); vector<pair<float, float>> r; float a, b; float low = 90, prev = 1e9; while (s >> a >> b) { low = min(low, b); r.push_back({a, b}); }
    // 날짜 변경선을 넘는 땅은 이어 붙여요(남극은 원래 끝에서 끝까지 이어진 그림)
    for (auto &p : r) { if (low > -85 && prev < 1e8) { while (p.first - prev > 180) p.first -= 360; while (prev - p.first > 180) p.first += 360; } prev = p.first; }
    for (auto &p : r) p = {(p.first + 180) / 360 * W, (90 - p.second) / 180 * H};
    if (r.size() > 2) rings.push_back(r); } }
  vector<float> cover(W * H, 0.f);
  const int SS = 4;
  rows(H, [&](int y) {
    vector<float> xs;
    for (int s = 0; s < SS; s++) {
      float yy = y + (s + .5f) / SS;
      for (auto &r : rings) {
      xs.clear();
      for (size_t i = 0, j = r.size() - 1; i < r.size(); j = i++)
        if ((r[i].second > yy) != (r[j].second > yy)) xs.push_back(r[j].first + (yy - r[j].second) / (r[i].second - r[j].second) * (r[i].first - r[j].first));
      sort(xs.begin(), xs.end());
      for (size_t i = 0; i + 1 < xs.size(); i += 2) for (int x = floor(xs[i]); x < xs[i + 1]; x++) {
        float &c = cover[y * W + ((x % W) + W) % W];
        c = min(1.f, c + max(0.f, min(xs[i + 1], x + 1.f) - max(xs[i], float(x))) / SS);
      }
      }
    }
  });
  // 2) 바닷가까지의 거리(도). 땅은 +, 바다는 -. 가로로 한 번, 세로로 한 번.
  const float deg = 180.f / H, LIM = 14; const int R = LIM / deg;
  auto coast = [&](bool land) {
    vector<float> g(W * H), d(W * H);
    rows(H, [&](int y) {
      float c = max(.02f, cosf((90 - (y + .5f) * deg) * RAD)) * deg, run = LIM * 2;
      for (int k = 0; k < 2 * W; k++) { int x = k % W; run = (cover[y * W + x] > .5f) != land ? 0 : min(LIM * 2, run + c); g[y * W + x] = run; }
      run = LIM * 2; for (int k = 2 * W - 1; k >= 0; k--) { int x = k % W; run = (cover[y * W + x] > .5f) != land ? 0 : min(LIM * 2, run + c); g[y * W + x] = min(g[y * W + x], run); }
    });
    rows(H, [&](int y) { for (int x = 0; x < W; x++) { float b = LIM * LIM; for (int o = 0; o <= R; o++) { float dy = o * deg; if (dy * dy >= b) break; for (int k : {y - o, y + o}) if (k >= 0 && k < H) { float gx = g[k * W + x]; b = min(b, dy * dy + gx * gx); } } d[y * W + x] = sqrt(b); } });
    return d;
  };
  vector<float> dl = coast(true), dw = coast(false), h(W * H), snow(W * H), forest(W * H), desert(W * H);
  // 3) 높이
  rows(H, [&](int y) {
    float lat = 90 - (y + .5f) * deg;
    for (int x = 0; x < W; x++) {
      int i = y * W + x; float lon = (x + .5f) * deg - 180; V3 d = dirOf(lat, lon);
      if (cover[i] < .02f) { h[i] = 0; continue; }
      float warpA = fbm(d * 5 + V3{9, 2, 4}, 4) * 9, warpB = fbm(d * 5 + V3{1, 8, 6}, 4) * 7;
      float ice = max(smooth(63, 71, lat + warpB * .6f), smooth(-61, -65, lat));
      float fo = smooth(-.12f, .3f, blobs(FOREST, lat + warpB, lon + warpA)), de = smooth(-.15f, .35f, blobs(DESERT, lat + warpB * .7f, lon + warpA));
      float mt = mountains(d); float rg = ridged(d * 17, 4);
      float shore = smooth(0, 2.2f, dl[i]);
      float hh = .10f * smooth(0, .8f, dl[i]) + shore * (.07f + .09f * fbm(d * 9, 4));
      hh += shore * mt * (.18f + .95f * rg);
      fo *= (1 - ice) * (1 - smooth(.42f, .75f, mt)); de *= (1 - fo) * (1 - ice);
      hh += shore * fo * .085f * (1 - smooth(.15f, .75f, cells(d * 62)));      // 나무 덩어리
      hh += shore * de * .028f * sinf((lat * 1.9f + lon * .5f + warpA * 1.3f) * 2.2f);  // 모래 언덕
      hh += ice * .06f * smooth(0, 1.4f, dl[i]);
      h[i] = max(0.f, hh) * min(1.f, cover[i] * 1.2f); forest[i] = fo; desert[i] = de;
      snow[i] = max(ice, smooth(.80f, .96f, hh + .05f * fbm(d * 60, 2)) * smooth(.3f, .5f, mt));
    }
  });
  // 4) 넓게 흐린 높이와 견주어 골짜기는 어둡게, 봉우리는 밝게
  vector<float> blur = h, tmp(W * H); const int B = W / 340;
  for (int pass = 0; pass < 2; pass++) {
    rows(H, [&](int y) { for (int x = 0; x < W; x++) { float s = 0; for (int k = -B; k <= B; k++) s += blur[y * W + (x + k + W) % W]; tmp[y * W + x] = s / (2 * B + 1); } });
    rows(H, [&](int y) { for (int x = 0; x < W; x++) { float s = 0; for (int k = -B; k <= B; k++) s += tmp[clamp(y + k, 0, H - 1) * W + x]; blur[y * W + x] = s / (2 * B + 1); } });
  }
  // 5) 색 + 노멀 + 반짝임
  vector<uint8_t> col(W * H * 3), nor(W * H * 3), spec(W * H), hgt(W * H), clo(W * H), shade(W * H);
  rows(H, [&](int y) {
    float lat = 90 - (y + .5f) * deg, cl = max(.15f, cosf(lat * RAD));
    for (int x = 0; x < W; x++) {
      int i = y * W + x; float lon = (x + .5f) * deg - 180; V3 d = dirOf(lat, lon);
      float n1 = fbm(d * 7, 4), n2 = fbm(d * 34, 3), dep = dw[i] + n1 * 1.6f * smooth(.3f, 2, dw[i]);
      V3 sea = mix(hex(0x8FE6E0), hex(0x4CC4E2), smooth(.1f, 1.3f, dep));
      sea = mix(sea, hex(0x2C97DA), smooth(1.f, 4.6f, dep)); sea = mix(sea, hex(0x1F74C4), smooth(4.f, 12.f, dep + n1 * 3));
      sea = sea * (1 + .05f * n2);
      float floe = max(smooth(74, 80, lat + n1 * 6), smooth(-68, -74, lat));
      sea = mix(sea, hex(0xEAF8FF), floe);
      V3 land = mix(hex(0x8FD05E), hex(0x6FBF57), smooth(-.25f, .3f, n1));
      land = mix(land, hex(0xBFD96B), smooth(.1f, .45f, fbm(d * 11 + V3{4, 4, 4}, 3)) * .7f);
      land = mix(land, mix(hex(0xF2D388), hex(0xE7B566), smooth(-.2f, .35f, n1 + n2 * .4f)), desert[i]);
      land = mix(land, mix(hex(0x2F8F4E), hex(0x57B45A), 1 - smooth(.15f, .7f, cells(d * 62))), forest[i] * .92f);
      float mt = smooth(.30f, .56f, h[i]);
      land = mix(land, mix(hex(0xB98F6C), hex(0x9C7B6B), .5f + n2), mt * .85f);
      land = mix(land, hex(0xF9E3A6), (1 - smooth(.12f, .55f, dl[i] + n2 * .15f)) * (1 - snow[i]));
      land = land * (1 + clamp((h[i] - blur[i]) * 1.5f, -.24f, .16f));
      land = mix(land, hex(0xF8FCFF) * (1 + clamp((h[i] - blur[i]) * .7f, -.13f, 0.f)), snow[i]);
      float c = clamp(cover[i], 0.f, 1.f); V3 f = mix(sea, land, c);
      col[i * 3] = u8(f.x); col[i * 3 + 1] = u8(f.y); col[i * 3 + 2] = u8(f.z);
      auto at = [&](int xx, int yy) { return h[clamp(yy, 0, H - 1) * W + (xx + W) % W]; };
      float k = W / 2048.f * 5.2f, dx = (at(x + 1, y) - at(x - 1, y)) * k / cl, dy = (at(x, y - 1) - at(x, y + 1)) * k;
      float wave = (1 - c) * (1 - floe); dx += wave * .10f * vnoise(d * 70); dy += wave * .10f * vnoise(d * 70 + V3{50, 9, 3});
      dx *= smooth(.15f, .3f, cl); float len = sqrt(dx * dx + dy * dy + 1);
      nor[i * 3] = u8((-dx / len * .5f + .5f) * 255); nor[i * 3 + 1] = u8((-dy / len * .5f + .5f) * 255); nor[i * 3 + 2] = u8((1 / len * .5f + .5f) * 255);
      spec[i] = u8(255 * max(wave, .22f * snow[i] * c)); hgt[i] = u8(255 * min(1.f, blur[i] * .5f + h[i] * .5f));
      // 구름: 큰 덩어리 안에 몽실몽실한 덩어리
      V3 q = d + V3{fbm(d * 3 + V3{7, 7, 1}, 3), fbm(d * 3 + V3{2, 9, 5}, 3), fbm(d * 3, 3)} * .10f; q.y *= 1.2f;
      float big = fbm(q * 3.1f + V3{11, 3, 8}, 3), puff = 1 - cells(q * 15), puff2 = 1 - cells(q * 33);
      float den = big * 1.75f + puff * .72f + puff2 * .26f - .80f;
      den *= smooth(84, 70, fabs(lat)); clo[i] = u8(255 * smooth(0, .13f, den) * .94f); shade[i] = u8(205 + 50 * smooth(.02f, .34f, den));
    }
  });
  save(out + "color.ppm", W, H, 3, col); save(out + "normal.ppm", W, H, 3, nor); save(out + "spec.pgm", W, H, 1, spec);
  save(out + "height.pgm", W, H, 1, hgt); save(out + "cloud-a.pgm", W, H, 1, clo); save(out + "cloud-s.pgm", W, H, 1, shade);
}
