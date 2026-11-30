"""앱 아이콘·스플래시 이미지 생성 (python3 scripts/make-icons.py). 파란 배경 + 흰 집 + 주황 알림 점."""
from PIL import Image, ImageDraw

BLUE = (37, 99, 235, 255)
BLUE_DARK = (29, 78, 216, 255)
WHITE = (255, 255, 255, 255)
ORANGE = (247, 144, 9, 255)
OUT = 'assets/images/'
SS = 4  # 슈퍼샘플링으로 가장자리 부드럽게


def house(d, cx, cy, s, fill, door=None, dot=True):
    """중심 (cx, cy), 크기 s 인 집 모양. door 색을 주면 문을 뚫음."""
    w = s
    roof_top = cy - s * 0.50
    eave = cy - s * 0.06
    body_l, body_r = cx - w * 0.36, cx + w * 0.36
    bottom = cy + s * 0.44
    r = s * 0.06
    # 지붕 (두꺼운 처마)
    d.polygon([(cx, roof_top), (cx + w * 0.52, eave + s * 0.02), (cx - w * 0.52, eave + s * 0.02)], fill=fill)
    # 몸체
    d.rounded_rectangle([body_l, eave - s * 0.02, body_r, bottom], radius=r, fill=fill)
    if door:
        dw, dh = s * 0.17, s * 0.26
        d.rounded_rectangle([cx - dw / 2, bottom - dh, cx + dw / 2, bottom + 1], radius=s * 0.04, fill=door)
    if dot:
        rr = s * 0.13
        ox, oy = cx + w * 0.40, cy - s * 0.38
        if door:  # 배경색 테두리로 집과 분리
            d.ellipse([ox - rr * 1.35, oy - rr * 1.35, ox + rr * 1.35, oy + rr * 1.35], fill=door)
        d.ellipse([ox - rr, oy - rr, ox + rr, oy + rr], fill=ORANGE if door else fill)


def render(size, bg, house_scale, door, dot=True, fill=WHITE, rounded=False):
    big = size * SS
    im = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if bg:
        if rounded:
            d.rounded_rectangle([0, 0, big, big], radius=big * 0.22, fill=bg)
        else:
            d.rectangle([0, 0, big, big], fill=bg)
    house(d, big / 2, big / 2 + big * 0.02, big * house_scale, fill, door=door, dot=dot)
    return im.resize((size, size), Image.LANCZOS)


# iOS / 기본 아이콘: 꽉 찬 파란 배경 (모서리는 OS 가 둥글게 처리)
render(1024, BLUE, 0.56, BLUE).save(OUT + 'icon.png')
# Android 적응형 아이콘: 전경은 중앙 66% 안전영역 안에
render(512, None, 0.40, BLUE).save(OUT + 'android-icon-foreground.png')
Image.new('RGBA', (512, 512), BLUE).save(OUT + 'android-icon-background.png')
render(432, None, 0.40, (0, 0, 0, 0), dot=False).save(OUT + 'android-icon-monochrome.png')
# 스플래시: 파란 배경 위 흰 집 (배경색은 app.json)
render(512, None, 0.80, BLUE).save(OUT + 'splash-icon.png')
# 웹 파비콘
render(48, BLUE, 0.62, BLUE, rounded=True).save(OUT + 'favicon.png')
print('done')
