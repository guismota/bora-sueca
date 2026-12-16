"""Gera as telas de abertura do iPhone (apple-touch-startup-image): azul com o ícone no meio."""
import os, runpy, struct, zlib

HERE = os.path.dirname(os.path.abspath(__file__))
grid = runpy.run_path(os.path.join(HERE, "make_icons.py"))["grid"]  # mesmo desenho do ícone
G = len(grid)
BG = (0x16, 0x38, 0xB8)
# fundo do ícone vira transparente: só a cartinha, o coração e as faíscas aparecem
SKIP = {(7, 13, 43), (22, 56, 184), (42, 92, 255)}

# (largura pt, altura pt, escala)
SIZES = [(375, 667, 2), (414, 896, 2), (375, 812, 3), (414, 896, 3), (390, 844, 3), (428, 926, 3),
         (393, 852, 3), (430, 932, 3), (402, 874, 3), (440, 956, 3)]

def png(path, w, h, icon_px, radius):
    x0, y0 = (w - icon_px) // 2, (h - icon_px) // 2
    bg_row = bytes(BG) * w
    cell = icon_px / G
    raw = bytearray()
    for y in range(h):
        raw.append(0)
        if y < y0 or y >= y0 + icon_px:
            raw += bg_row; continue
        iy = y - y0
        row = bytearray(bg_row)
        gy = min(int(iy / cell), G - 1)
        for ix in range(icon_px):
            # cantos arredondados
            c = grid[gy][min(int(ix / cell), G - 1)]
            if tuple(c) in SKIP: continue
            p = (x0 + ix) * 3
            row[p:p + 3] = bytes(c)
        raw += row
    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    data = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) \
        + chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b"")
    open(path, "wb").write(data)

def mark(path, size):  # marca transparente (RGBA) pra tela de carregamento do app
    cell = size / G; raw = bytearray()
    for y in range(size):
        raw.append(0)
        for x in range(size):
            c = grid[min(int(y / cell), G - 1)][min(int(x / cell), G - 1)]
            raw += bytes(c) + (b"\x00" if tuple(c) in SKIP else b"\xff")
    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    open(path, "wb").write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b""))

mark(os.path.join(HERE, "..", "icons", "mark.png"), 240)
out = os.path.join(HERE, "..", "icons", "splash")
os.makedirs(out, exist_ok=True)
links = []
for (w, h, s) in SIZES:
    W, H = w * s, h * s
    name = f"splash-{W}x{H}.png"
    png(os.path.join(out, name), W, H, 120 * s, 0)
    links.append(f'<link rel="apple-touch-startup-image" media="(device-width: {w}px) and (device-height: {h}px) and (-webkit-device-pixel-ratio: {s}) and (orientation: portrait)" href="icons/splash/{name}">')
print("\n".join(links))
