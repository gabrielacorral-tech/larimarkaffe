# Fusion: keeps the client's bag photo and replaces only the typo areas (seal, faulty lines)
# with the ink of the real print label (high-res), recoloured with the photo's ink colour.
from PIL import Image, ImageFilter, ImageDraw
import numpy as np

def dark_bbox(gray, win, thr):
    x0, y0, x1, y1 = win
    ys, xs = np.where(gray[y0:y1, x0:x1] < thr)
    return (x0 + xs.min(), y0 + ys.min(), x0 + xs.max() + 1, y0 + ys.max() + 1)

def fuse(name, label_box, patches, out):
    X0, Y0, X1, Y1 = label_box
    W, H = X1 - X0, Y1 - Y0
    mock = Image.open(f'assets-src/fotos/{name}-blanco.webp').convert('RGBA')
    lab = mock.crop(label_box)
    lab_rgb = np.array(lab.convert('RGB')).astype(float)
    mg = lab_rgb.mean(2)
    paper = np.median(lab_rgb.reshape(-1, 3), 0); pl = paper.mean()
    ink = lab_rgb[mg < np.percentile(mg, 1.5)].mean(0)          # photo ink colour
    real = Image.open(f'assets-src/etiquetas/{name}.png').convert('RGB')
    sx, sy = real.width / W, real.height / H
    rg = np.array(real).astype(float).mean(2)
    rpaper = np.median(rg); rink = np.percentile(rg, 0.5)
    out_lab = lab_rgb.copy()
    for mwin, rwin, pad in patches:
        mb = dark_bbox(mg, mwin, pl - 70)
        rwin_hr = tuple(int(v * s) for v, s in zip(rwin, (sx, sy, sx, sy)))
        rb = dark_bbox(rg, rwin_hr, rpaper - 60)
        piece = Image.fromarray(rg[rb[1]:rb[3], rb[0]:rb[2]].astype('uint8'))
        h = mb[3] - mb[1]; w = round(piece.width * h / piece.height)
        piece = np.array(piece.resize((w, h), Image.LANCZOS)).astype(float)
        alpha = np.clip((rpaper - piece) / (rpaper - rink) * 1.35, 0, 1)   # ink coverage, slightly bolder
        # 1) erase faulty ink: paper colour over the photo's text box (+pad), soft edges
        bx0, by0 = max(mb[0] - pad, 0), max(mb[1] - pad, 0)
        bx1, by1 = min(max(mb[2], mb[0] + w) + pad, W), min(mb[3] + pad, H)
        w = min(w, W - mb[0]); alpha = alpha[:, :w]
        m = Image.new('L', (bx1 - bx0, by1 - by0), 0)
        ImageDraw.Draw(m).rounded_rectangle((0, 0, m.width - 1, m.height - 1), radius=pad, fill=255)
        m = np.array(m.filter(ImageFilter.GaussianBlur(pad / 2))).astype(float)[..., None] / 255
        # keep the photo's subtle shading: paper tone = local blurred photo paper
        local = np.array(Image.fromarray(lab_rgb.astype('uint8')).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(6))).astype(float)
        region = out_lab[by0:by1, bx0:bx1]
        paper_local = np.clip(np.maximum(local[by0:by1, bx0:bx1], paper * 0.97), 0, 255)
        out_lab[by0:by1, bx0:bx1] = region * (1 - m) + paper_local * m
        # 2) draw real ink
        tgt = out_lab[mb[1]:mb[1] + h, mb[0]:mb[0] + w]
        out_lab[mb[1]:mb[1] + h, mb[0]:mb[0] + w] = tgt * (1 - alpha[..., None]) + ink * alpha[..., None]
    res = Image.fromarray(np.clip(out_lab, 0, 255).astype('uint8')).convert('RGBA')
    res.putalpha(lab.getchannel('A'))
    mock.paste(res, (X0, Y0))
    mock.save(out)

if __name__ == '__main__':
    fuse('castillo-karare', (237, 290, 880, 1165), [
        ((470, 20, 640, 160), (470, 20, 640, 160), 4),      # Siegel
        ((25, 676, 560, 702), (40, 668, 560, 694), 3),      # Zubereitung … Mokkakanne
        ((25, 810, 300, 834), (40, 797, 300, 820), 3),      # c/o POSTFLEX PFX-125-593
    ], 'assets-src/bolsas/castillo-karare-fusion.png')
    fuse('caturra', (266, 394, 855, 1185), [
        ((420, 10, 589, 150), (420, 10, 589, 150), 4),
    ], 'assets-src/bolsas/caturra-fusion.png')
