"""Remove o fundo de uma foto, recorta no carro e centraliza numa tela
transparente do tamanho padrão dos cards. Uso:

  python tools/make_images.py <entrada.jpg> <saida.webp> <largura> <altura>
"""
import sys
from PIL import Image
from rembg import remove


def main():
    src, dst, w, h = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])

    cut = remove(Image.open(src).convert("RGBA"))
    bbox = cut.getbbox()
    if bbox:
        cut = cut.crop(bbox)

    # Escala o carro p/ caber na tela com margem (92% largura / 86% altura)
    max_w, max_h = int(w * 0.92), int(h * 0.86)
    ratio = min(max_w / cut.width, max_h / cut.height)
    new_size = (max(1, round(cut.width * ratio)), max(1, round(cut.height * ratio)))
    cut = cut.resize(new_size, Image.LANCZOS)

    canvas = Image.new("RGBA", (w, h), (255, 255, 255, 0))
    x = (w - cut.width) // 2
    y = (h - cut.height) // 2
    canvas.paste(cut, (x, y), cut)

    canvas.save(dst, "WEBP", quality=90, method=6)
    print(f"{dst}  ({w}x{h})  carro {new_size[0]}x{new_size[1]}")


if __name__ == "__main__":
    main()
