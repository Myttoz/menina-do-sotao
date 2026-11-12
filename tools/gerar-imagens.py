#!/usr/bin/env python3
"""
Gera as imagens do site (A Menina do Sótão) via Pollinations AI.

Uso:
    python3 tools/gerar-imagens.py --listar
    python3 tools/gerar-imagens.py --apenas room-sotao
    python3 tools/gerar-imagens.py --model google/gemini-nano-banana-2.1

A chave é lida de:
    ~/.config/opencode/pollinations.key   (arquivo com a chave sk_...)
ou da variável de ambiente POLLINATIONS_API_KEY.

As imagens saem em assets/ai/ e depois são integradas no site manualmente.
"""

import argparse
import base64
import json
import mimetypes
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "assets" / "ai"
KEY_FILE = Path.home() / ".config" / "opencode" / "pollinations.key"
API = "https://gen.pollinations.ai"

REFS = ROOT / "tools" / "refs"

STYLE = (
    "Children's picture book illustration, hand-drawn with loose ink outlines and "
    "soft digital watercolor washes, visible paper grain, delicate crosshatching on "
    "shaded areas, gentle watercolor bleeding at the edges. Palette of the book: "
    "dusty rose pink, plum purple, golden yellow hair, cream background, muted teal, "
    "dusty blue window glass, plum purple and dusty rose woodwork (NOT brown), "
    "hand-tinted gouache with colored pencil outlines and soft crosshatching. "
    "Warm, cozy, magical, child-friendly. Flat wide composition. No text, no words, no letters, no watermark."
)

JOBS = [
    # --- Jogo 3: cômodos da casa da confiança -------------------------------
    dict(
        name="room-porta",
        size="1024x576",
        seed=42,
        refs=[REFS / "livro-casa-cabelo.png"],
        prompt=(
            "The outside of a small cosy house seen from the front: steep rose pink roof, "
            "white plaster wall, a plum purple front door with a golden doorknob, one window "
            "with blue glass panes in a brown wooden frame, a small doormat and one flower "
            "pot by the door. Long flowing golden hair strands sweep across the bottom of the "
            "picture like the ground. Sky is cream."
        ),
    ),
    dict(
        name="room-sala",
        size="1024x576",
        seed=42,
        refs=[REFS / "livro-casa-cabelo.png"],
        prompt=(
            "A cosy living room inside the house: soft teal green sofa with round cushions, "
            "a golden picture frame on the wall holding a pink heart, a window with blue "
            "panes in a brown wooden frame, a round pink rug on the floor, a few tiny sparkles "
            "in the air. Long flowing golden hair strands sweep across the bottom of the "
            "picture."
        ),
    ),
    dict(
        name="room-quarto",
        size="1024x576",
        seed=42,
        refs=[REFS / "livro-casa-cabelo.png"],
        prompt=(
            "A cosy bedroom inside the house: a bed with a plum purple blanket decorated with "
            "small pink hearts and a white pillow, a cute brown teddy bear sitting on the floor, "
            "a night window with deep purple sky, a golden crescent moon and stars, a string of "
            "colourful little bunting flags above the bed. Long flowing golden hair strands "
            "sweep across the bottom of the picture."
        ),
    ),
    dict(
        name="room-sotao",
        size="1024x576",
        seed=42,
        refs=[REFS / "livro-sotao.png", REFS / "livro-casa-cabelo.png"],
        prompt=(
            "The interior of an attic under a steep roof: a round wooden window with blue "
            "panes, a golden toy chest with a red ball beside it, a cute brown teddy bear, a "
            "small rainbow arc, a few floating music notes, a pink butterfly, and long strands "
            "of golden hair entering through the roof opening. Magical and safe."
        ),
    ),
    # --- Jogo 6: dragões de três tamanhos ----------------------------------
    dict(
        name="dragon-grande",
        size="768x768",
        refs=[ROOT / "assets" / "dragon-green.webp"],
        prompt=(
            "A big friendly green dragon, same character and drawing style as the reference, "
            "seen from the side, calm and a little imposing because of its size, small wings, "
            "round belly, gentle eyes."
        ),
    ),
    dict(
        name="dragon-medio",
        size="768x768",
        refs=[ROOT / "assets" / "dragon-green.webp"],
        prompt=(
            "A medium sized friendly green dragon, same character and drawing style as the "
            "reference, seen from the side, neutral curious expression, small wings, round belly."
        ),
    ),
    dict(
        name="dragon-pequeno",
        size="768x768",
        refs=[ROOT / "assets" / "dragon-green.webp"],
        prompt=(
            "A tiny baby green dragon, same character and drawing style as the reference, seen "
            "from the side, looking shy and a bit fragile, very small wings, round little belly."
        ),
    ),
    # --- Jogo 2: vinhetas do resultado do quiz ------------------------------
    dict(
        name="quiz-vinculo",
        size="1024x1024",
        refs=[],
        prompt=(
            "A warm illustration of connection: two open hands almost touching, a soft golden "
            "glow between them, a small pink heart floating above. Simple, tender, no faces, "
            "no people."
        ),
    ),
    dict(
        name="quiz-autonomia",
        size="1024x1024",
        refs=[],
        prompt=(
            "A warm illustration of freedom: a small bird flying over an open winding path "
            "with a fence opening, blue sky with soft clouds, a few sparkles. Simple, light, "
            "no people."
        ),
    ),
    dict(
        name="quiz-limites",
        size="1024x1024",
        refs=[],
        prompt=(
            "A warm illustration of clear limits: a neat garden fence with a wooden gate, "
            "straight paths, tidy rows of small flowers, a little signpost. Calm, orderly, "
            "no people, no text on the sign."
        ),
    ),
    dict(
        name="quiz-emocoes",
        size="1024x1024",
        refs=[],
        prompt=(
            "A warm illustration of big feelings: one big pink heart standing alone on a "
            "cream background, colourful teardrops of many colours spilling out of it and "
            "turning into tiny flowers and sparkles, small green leaves at the base. "
            "Tender and expressive. No girl, no child, no face, no person, only the heart "
            "and the flowers."
        ),
    ),
    dict(
        name="quiz-lazer",
        size="1024x1024",
        refs=[],
        prompt=(
            "A warm illustration of play and rest: a bright striped beach ball, a diamond kite "
            "flying on a string, a pink cup of cocoa with steam on a round rug, a few small "
            "sparkles around. Light and joyful. No girl, no child, no face, no person, only "
            "objects."
        ),
    ),
    # --- Jogo 7: cartas do tabuleiro ----------------------------------------
    dict(
        name="carta-identificando",
        size="1024x1024",
        refs=[ROOT / "assets" / "knights-army.webp"],
        prompt=(
            "A book card illustration: a round magnifying glass lying over an open blank book, "
            "and inside the lens a single small three-toed dragon footprint print drawn as a "
            "simple shape. Warm light, wood desk. Simple icon-like object scene, centred, no "
            "animals, no characters, no hands, no people, no text."
        ),
    ),
    dict(
        name="carta-derrotando",
        size="1024x1024",
        refs=[ROOT / "assets" / "knights-army.webp", ROOT / "assets" / "dragon-green.webp"],
        prompt=(
            "A book card illustration: a shining silver shield with a gentle green dragon "
            "silhouette on it and a small heart, golden sparkles around. Simple icon-like "
            "object scene, centred, no characters, no people, no text."
        ),
    ),
    dict(
        name="carta-desafio",
        size="1024x1024",
        refs=[ROOT / "assets" / "knights-army.webp"],
        prompt=(
            "A book card illustration: a small fairytale castle with a winding path leading "
            "to the door and a cloud shaped like a question mark above it, sparkles around. "
            "Simple icon-like object scene, centred, no characters, no people, no text."
        ),
    ),
    # --- Jogo 4: itens da caixinha do sótão -------------------------------
    dict(
        name="item-musica",
        size="1024x1024",
        refs=[],
        prompt=(
            "A warm children's book illustration: a few colourful music notes and a small "
            "tin drum floating in the air with tiny sparkles, on a cream background. "
            "Watercolour gouache with visible paper grain and crosshatching, palette of dusty "
            "rose, plum purple, golden yellow and muted teal. Simple centred object, no people."
        ),
    ),
    dict(
        name="item-livros",
        size="1024x1024",
        refs=[],
        prompt=(
            "A warm children's book illustration: a small stack of three closed books with "
            "plum, teal and golden covers, slightly open, with a bookmark ribbon and tiny "
            "sparkles, on a cream background. Watercolour gouache with visible paper grain and "
            "crosshatching, palette of dusty rose, plum purple, golden yellow and muted teal. "
            "Simple centred object, no people, no readable text on the covers."
        ),
    ),
    dict(
        name="item-risadas",
        size="1024x1024",
        refs=[],
        prompt=(
            "A warm children's book illustration: a happy clown-free swirl of laughter, shown "
            "as round pink and golden bubbles and playful sparkles bouncing in the air, with "
            "two tiny balloons, on a cream background. Watercolour gouache with visible paper "
            "grain and crosshatching, palette of dusty rose, plum purple, golden yellow and "
            "muted teal. Simple centred object, no people, no faces."
        ),
    ),
    dict(
        name="item-cores",
        size="1024x1024",
        refs=[],
        prompt=(
            "A warm children's book illustration: colourful paint splashes of pink, plum, "
            "golden yellow, teal and blue, with a small round paintbrush resting beside them, "
            "on a cream background. Watercolour gouache with visible paper grain and "
            "crosshatching, palette of dusty rose, plum purple, golden yellow and muted teal. "
            "Simple centred object, no people, no text."
        ),
    ),
    dict(
        name="item-lembrancas",
        size="1024x1024",
        refs=[],
        prompt=(
            "A warm children's book illustration: a small wooden picture frame with a golden "
            "ribbon bow, showing inside it a tiny heart and a small star, on a cream "
            "background. Watercolour gouache with visible paper grain and crosshatching, "
            "palette of dusty rose, plum purple, golden yellow and muted teal. Simple centred "
            "object, no people, no readable text."
        ),
    ),
    dict(
        name="item-brinquedos",
        size="1024x1024",
        refs=[],
        prompt=(
            "A warm children's book illustration: a small wooden toy chest open with a soft toy "
            "bear peeking out and a bright ball beside it, on a cream background. Watercolour "
            "gouache with visible paper grain and crosshatching, palette of dusty rose, plum "
            "purple, golden yellow and muted teal. Simple centred object, no people, no text."
        ),
    ),
    dict(
        name="item-desenhos",
        size="1024x1024",
        refs=[],
        prompt=(
            "A warm children's book illustration: a fan of coloured pencils in pink, plum, "
            "golden yellow, teal and blue, with a folded sheet of paper showing a simple "
            "heart doodle, on a cream background. Watercolour gouache with visible paper grain "
            "and crosshatching. Simple centred object, no people, no readable text."
        ),
    ),
    dict(
        name="item-natureza",
        size="1024x1024",
        refs=[],
        prompt=(
            "A warm children's book illustration: a single flower with plum pink petals and "
            "golden heart centre, a green leaf and a small pine cone, on a cream background. "
            "Watercolour gouache with visible paper grain and crosshatching, palette of dusty "
            "rose, plum purple, golden yellow and muted teal. Simple centred object, no people."
        ),
    ),
    dict(
        name="item-silencio",
        size="1024x1024",
        refs=[],
        prompt=(
            "A warm children's book illustration: a small lit candle with a soft golden glow "
            "and a thin curl of smoke, with tiny stars around, on a deep plum night background. "
            "Watercolour gouache with visible paper grain and crosshatching, palette of dusty "
            "rose, plum purple, golden yellow and muted teal. Simple centred object, no people."
        ),
    ),
    dict(
        name="item-companhia",
        size="1024x1024",
        refs=[],
        prompt=(
            "A warm children's book illustration: two mittens or two simple sleeves-free "
            "soft shapes side by side holding a small pink heart between them, with tiny "
            "sparkles, on a cream background. Watercolour gouache with visible paper grain and "
            "crosshatching, palette of dusty rose, plum purple, golden yellow and muted teal. "
            "Simple centred object, no people, no faces."
        ),
    ),

    # --- Jogo 5: recadinhos do coracao --------------------------------------
    dict(
        name="recadinho-carinho",
        size="1024x1024",
        refs=[],
        prompt=(
            "A warm children's book illustration: a plump pink heart with a small golden "
            "ribbon bow on top and tiny sparkles around it, on a cream background. "
            "Watercolour gouache with visible paper grain and crosshatching, palette of dusty "
            "rose, plum purple, golden yellow and muted teal. Simple centred object, no people."
        ),
    ),
    dict(
        name="recadinho-admiracao",
        size="1024x1024",
        refs=[],
        prompt=(
            "A warm children's book illustration: a big open eye shape like a starry window "
            "inside a soft pink heart, with golden sparkles and a small crown of leaves above, "
            "on a cream background. Watercolour gouache with visible paper grain and "
            "crosshatching, palette of dusty rose, plum purple, golden yellow and muted teal. "
            "Simple centred object, no people, no faces."
        ),
    ),
    dict(
        name="recadinho-agradecimento",
        size="1024x1024",
        refs=[],
        prompt=(
            "A warm children's book illustration: a pink heart standing next to a small "
            "bouquet of flowers and a golden star, with tiny hearts floating around, on a "
            "cream background. Watercolour gouache with visible paper grain and crosshatching, "
            "palette of dusty rose, plum purple, golden yellow and muted teal. Simple centred "
            "object, no people."
        ),
    ),

    # --- Jogo 8: poses do dragão respirando ---------------------------------
    dict(
        name="dragao-boca-fechada",
        size="1024x1024",
        refs=[ROOT / "assets" / "dragon-green.webp"],
        prompt=(
            "The green dragon of the reference, head close up, mouth closed, calm peaceful "
            "expression, in the same hand drawn book style."
        ),
    ),
    dict(
        name="dragao-boca-aberta",
        size="1024x1024",
        refs=[ROOT / "assets" / "dragon-green.webp"],
        prompt=(
            "The green dragon of the reference, head close up, mouth gently open as if "
            "breathing in, calm peaceful expression, in the same hand drawn book style."
        ),
    ),
]


def get_key() -> str:
    key = os.environ.get("POLLINATIONS_API_KEY", "").strip()
    if not key and KEY_FILE.exists():
        key = KEY_FILE.read_text(encoding="utf-8").strip()
    if not key:
        sys.exit(
            "Chave não encontrada. Crie uma em https://enter.pollinations.ai/keys e salve em:\n"
            f"  {KEY_FILE}\n"
            "ou defina POLLINATIONS_API_KEY no ambiente."
        )
    return key


def data_uri(path: Path) -> str:
    mime = mimetypes.guess_type(path.name)[0] or "image/png"
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode()


def request_json(url: str, payload: dict, key: str, timeout: int = 300) -> dict:
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {key}"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        body = resp.read().decode()
        return json.loads(body) if body.strip() else {}


def save_from_response(data: dict, out: Path) -> bool:
    items = data.get("data") or []
    if not items:
        return False
    item = items[0]
    if item.get("b64_json"):
        out.write_bytes(base64.b64decode(item["b64_json"]))
        return True
    url = item.get("url")
    if url:
        with urllib.request.urlopen(url, timeout=300) as resp:
            out.write_bytes(resp.read())
        return True
    return False


def generate(job: dict, model: str, key: str, dry: bool = False) -> bool:
    prompt = f"{job['prompt']} {STYLE}"
    out = OUT_DIR / f"{job['name']}.png"
    refs = [r for r in job.get("refs", []) if r and Path(r).exists()]

    if dry:
        print(f"[dry] {job['name']} <- refs: {[Path(r).name for r in refs]}")
        print(f"       {prompt[:120]}...")
        return True

    # 1) Responses API com imagens de referencia (data URI)
    if refs:
        content = [{"type": "input_text", "text": prompt}]
        for ref in refs:
            content.append({"type": "input_image", "image_url": data_uri(Path(ref))})
        payload = {
            "model": model,
            "input": [{"role": "user", "content": content}],
        }
        try:
            data = request_json(f"{API}/v1/responses", payload, key)
            text = json.dumps(data)
            # a resposta traz link markdown ou campo url
            if "b64_json" in text:
                (OUT_DIR / "_raw.json").write_text(text)
            import re
            links = re.findall(r"https://[^\s\"')]+?\.(?:png|jpg|jpeg|webp)", text)
            if links:
                with urllib.request.urlopen(links[0], timeout=300) as resp:
                    out.write_bytes(resp.read())
                print(f"[ok] {job['name']} -> {out.name}")
                return True
            print(f"[aviso] resposta sem link direto em {job['name']}")
        except urllib.error.HTTPError as exc:
            print(f"[aviso] responses falhou em {job['name']}: {exc.code} {exc.read()[:200]!r}")
        except Exception as exc:  # noqa: BLE001
            print(f"[aviso] responses falhou em {job['name']}: {exc}")

    # 2) /v1/images/generations (sem referencia)
    payload = {"model": model, "prompt": prompt, "size": job["size"], "n": 1}
    if job.get("seed") is not None:
        payload["seed"] = job["seed"]
    try:
        data = request_json(f"{API}/v1/images/generations", payload, key)
        if save_from_response(data, out):
            print(f"[ok] {job['name']} -> {out.name}")
            return True
    except urllib.error.HTTPError as exc:
        print(f"[erro] {job['name']}: {exc.code} {exc.read()[:300]!r}")
    except Exception as exc:  # noqa: BLE001
        print(f"[erro] {job['name']}: {exc}")
    return False


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--listar", action="store_true", help="lista os jobs e sai")
    ap.add_argument("--apenas", help="gera apenas este job (nome)")
    ap.add_argument("--model", default="black-forest-labs/flux.1-schnell")
    ap.add_argument("--dry", action="store_true")
    args = ap.parse_args()

    if args.listar:
        for job in JOBS:
            refs = ", ".join(Path(r).name for r in job.get("refs", []) if r and Path(r).exists())
            print(f"{job['name']:26} {job['size']:10} refs: {refs or '-'}")
        return

    key = get_key()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    jobs = [j for j in JOBS if not args.apenas or j["name"] == args.apenas]
    if not jobs:
        sys.exit("job não encontrado")
    for job in jobs:
        generate(job, args.model, key, dry=args.dry)
        time.sleep(2)


if __name__ == "__main__":
    main()
