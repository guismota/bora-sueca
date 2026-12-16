"""Gera os ícones pixel-art do Sueca (PNG) sem dependências."""
import struct, zlib, os

NAVY = (7, 13, 43); BLUE = (22, 56, 184); BLUE2 = (42, 92, 255)
CREAM = (255, 245, 220); INK = (10, 15, 46); RED = (255, 58, 58); YEL = (255, 204, 46)

G = 24  # grade 24x24
grid = [[None] * G for _ in range(G)]

# fundo: azul com gradiente em faixas
for y in range(G):
    for x in range(G):
        d = abs(x - 11.5) + abs(y - 11.5)
        grid[y][x] = BLUE2 if d < 8 else BLUE if d < 15 else NAVY

def rect(x0, y0, x1, y1, c):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            grid[y][x] = c

# sombra, carta e borda
rect(7, 5, 17, 20, INK)        # sombra deslocada
rect(6, 3, 16, 18, INK)        # borda
rect(7, 4, 15, 17, CREAM)      # carta
# cantos arredondados
for (x, y) in [(6, 3), (16, 3), (6, 18)]:
    grid[y][x] = grid[y - 1][x]

# coração
heart = [
    ".XX.XX.",
    "XXXXXXX",
    "XXXXXXX",
    ".XXXXX.",
    "..XXX..",
    "...X...",
]
for j, row in enumerate(heart):
    for i, ch in enumerate(row):
        if ch == "X":
            grid[8 + j][8 + i] = RED
grid[9][9] = (255, 160, 160)  # brilho

# faísca amarela
for (x, y) in [(19, 3), (19, 4), (19, 2), (18, 3), (20, 3), (3, 19), (3, 20), (2, 20), (4, 20), (3, 21)]:
    grid[y][x] = YEL

def png(path, size):
    s = size / G
    raw = bytearray()
    for py in range(size):
        raw.append(0)
        gy = min(int(py / s), G - 1)
        for px in range(size):
            raw += bytes(grid[gy][min(int(px / s), G - 1)])
    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    data = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)) \
        + chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b"")
    open(path, "wb").write(data)

out = os.path.join(os.path.dirname(__file__), "..", "icons")
png(os.path.join(out, "icon-192.png"), 192)
png(os.path.join(out, "icon-512.png"), 512)
png(os.path.join(out, "apple-touch-icon.png"), 180)
print("ok")
