#!/usr/bin/env python3
"""
Zero-dependency Python 3 validator (23-rule parity) for Mehan Showcase BYOAI capsules.
Designed for ChatGPT Code Interpreter, Claude Code Execution & Gemini Python sandboxes:

    python3 validate-capsule.py <capsule-file...> [--state REGISTRY-STATE.json]
"""
import json
import os
import re
import sys

KNOWN_COLLECTIONS = {
    "forms", "work", "insights", "lifestyle", "creative",
    "home", "commerce", "travel", "play", "dev",
}
COMMON_COMPONENTS = {"card", "button", "badge", "text", "heading", "icon-button"}
SHARED_GALLERY_CLASSES = {
    "mh-demo", "mh-demo-center", "mh-demo-sheet", "mh-demo-row",
    "mh-demo-between", "mh-demo-stack", "mh-demo-stack-tight",
    "mh-demo-art", "mh-demo-layer", "mh-demo-panel", "mh-demo-night",
}
COMPOSITOR_KEYS = {"transform", "opacity", "offset", "easing", "composite"}
TAG_ALIASES = {
    "card": ["DemoCard", "Card"],
    "empty-scene": ["EmptyScene", "MehanEmptyState"],
}
TITLE_TAG = '<Heading level={2} accessibilityLevel={3} weight="bold">'

# Constructed from fragments so source scans stay strictly US-spelled.
UK_PARTS = [
    "col" + "our",
    "fav" + "ourite",
    "neighb" + "our",
    "behavi" + "our",
    r"\bcent" + "re",
    r"\bcent" + r"red\b",
    r"\bper " + r"cent\b",
    r"\b(organ|custom|synthes|optim|recogn|normal|summar|visual|initial|minim|maxim|prioriti|emphas|categor|apolog|memor|stabil)" + r"is(e|ed|es|ing|ation)\b",
    r"\blicen" + r"ce\b",
    r"\bgr" + r"ey\b",
    r"\bcatalog" + r"ue\b",
    r"\btravell" + r"(ed|ing)\b",
    r"\blabell" + r"(ed|ing)\b",
    r"\bmodell" + r"(ed|ing)\b",
]
BRITISH_RE = re.compile("|".join(UK_PARTS), re.IGNORECASE)
BRANDS_RE = re.compile(
    r"\b(PLN|Pertamina|Gojek|Grab|Tokopedia|Shopee|Garuda|Telkomsel|Spotify|Netflix|Google|Apple|Microsoft|Tesla|IKEA|Starbucks|Airbnb|Uber)\b"
)

PLACEHOLDER_PATTERNS = [
    ("TODO/FIXME marker", re.compile(r"\b(?:TODO|FIXME)\b")),
    ("comment ellipsis or omitted stub", re.compile(r"//\s*(?:\.\.\.|same as above|unchanged|omitted|elided)", re.IGNORECASE)),
    ("block comment ellipsis or omitted stub", re.compile(r"/\*\s*(?:\.\.\.|remaining|omitted|unchanged)", re.IGNORECASE)),
    ("JSX comment omitted stub", re.compile(r"\{\s*/\*\s*(?:remaining|omitted|unchanged)", re.IGNORECASE)),
    ("truncated rest-of-code note", re.compile(r"\brest of (?:the )?(?:code|file|implementation)\b", re.IGNORECASE)),
    ("placeholder-for-remaining stub", re.compile(r"\bplaceholder\s+for\s+remaining\b", re.IGNORECASE)),
]

STOP_WORDS = set(
    "a an and the of to on in at by for with from into onto its it is are as or one two three each per this that than then their them only small tiny little".split()
)


def to_camel(kebab: str) -> str:
    return re.sub(r"-([a-z0-9])", lambda m: m.group(1).upper(), kebab)


def to_pascal(kebab: str) -> str:
    return re.sub(r"(^|-)([a-z0-9])", lambda m: m.group(2).upper(), kebab)


def concept_tokens(text: str) -> set:
    out = set()
    for raw in re.split(r"[^a-z0-9]+", text.lower()):
        if len(raw) < 3 or raw in STOP_WORDS:
            continue
        if len(raw) > 4 and raw.endswith("s") and not raw.endswith("ss"):
            out.add(raw[:-1])
        else:
            out.add(raw)
    return out


def jaccard(a: set, b: set) -> float:
    if not a and not b:
        return 0.0
    inter = len(a & b)
    return inter / (len(a) + len(b) - inter)


def extract_bilingual(tsx: str, field: str):
    m = re.search(rf"{field}\s*:\s*\{{([\s\S]*?)\}}\s*,", tsx)
    if not m:
        return None
    block = m.group(1)
    id_m = re.search(r"""\bid\s*:\s*(['"`])([\s\S]*?)\1""", block)
    en_m = re.search(r"""\ben\s*:\s*(['"`])([\s\S]*?)\1""", block)
    return {"id": id_m.group(2) if id_m else "", "en": en_m.group(2) if en_m else ""}


def parse_capsules(text: str, label: str):
    trimmed = text.strip()
    if (trimmed.startswith("{") or trimmed.startswith("[")) and "@mehan-capsule" not in trimmed:
        parsed = json.loads(trimmed)
        items = parsed if isinstance(parsed, list) else parsed.get("capsules", [parsed])
        return [it for it in items if isinstance(it, dict) and it.get("id") and it.get("tsx")]

    headers = list(re.finditer(r"//\s*@mehan-capsule\s+(\{[^\r\n]+\})", text))
    out = []
    for idx, match in enumerate(headers):
        meta = json.loads(match.group(1))
        end = headers[idx + 1].start() if idx + 1 < len(headers) else len(text)
        chunk = text[match.start():end]
        css_m = re.search(
            r"//\s*===\s*MEHAN_DEMO_CSS_START\s*===\s*([\s\S]*?)//\s*===\s*MEHAN_DEMO_CSS_END\s*===",
            chunk,
        )
        tsx_m = re.search(
            r"//\s*===\s*MEHAN_DEMO_TSX_START\s*===\s*([\s\S]*?)//\s*===\s*MEHAN_DEMO_TSX_END\s*===",
            chunk,
        )
        if not tsx_m:
            raise ValueError(f"{label} ({meta.get('id')}): missing MEHAN_DEMO_TSX_START/END markers")
        css_raw = css_m.group(1).strip() if css_m else str(meta.get("css", ""))
        tpl = re.search(r"`([\s\S]*)`\s*;?\s*$", css_raw)
        meta["css"] = tpl.group(1).strip() if tpl else css_raw
        meta["tsx"] = tsx_m.group(1).strip()
        out.append(meta)
    return out


def validate(cap: dict, state: dict | None, seen_sigs: dict) -> list[str]:
    errs: list[str] = []
    cid = str(cap.get("id", "")).strip()
    col = str(cap.get("collection", "")).strip()
    frame = str(cap.get("frame", "")).strip()
    tsx = str(cap.get("tsx", ""))
    css = str(cap.get("css", ""))

    # 1 & 2. ID, collection, frame
    if not re.match(r"^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$", cid):
        errs.append(f'Rule 1: invalid kebab-case id "{cid}".')
    if col not in KNOWN_COLLECTIONS:
        errs.append(f'Rule 1: unknown collection "{col}".')
    if frame not in ("plate", "full"):
        errs.append(f'Rule 2: frame must be "plate" or "full" (got "{frame}").')

    # 3. Concept matching or 101+ expansion concept validation
    if state:
        existing = next((c for c in state.get("concepts", []) if c["id"] == cid), None)
        if existing:
            if existing["collection"] != col:
                errs.append(f'Rule 3: "{cid}" belongs to "{existing["collection"]}", not "{col}".')
        else:
            c = cap.get("concept")
            if not isinstance(c, dict):
                errs.append(f'Rule 3: new 101+ id "{cid}" requires a "concept" object in @mehan-capsule.')
            else:
                for k in ("title", "verb", "subject", "motif", "preview", "interaction", "loop"):
                    if not str(c.get(k, "")).strip():
                        errs.append(f"Rule 3: concept.{k} is required.")
                if not re.match(r"^[a-z]+(?:-[a-z]+)?$", str(c.get("verb", ""))):
                    errs.append(f'Rule 3: concept.verb "{c.get("verb")}" must be a single lowercase verb.')
                if c.get("lead") not in ("art", "ui"):
                    errs.append('Rule 3: concept.lead must be "art" or "ui".')
                if c.get("tone") not in ("light", "night"):
                    errs.append('Rule 3: concept.tone must be "light" or "night".')
                hue = c.get("hue")
                if not isinstance(hue, (int, float)) or isinstance(hue, bool) or hue < -180 or hue > 180:
                    errs.append("Rule 3: concept.hue must be a number in [-180, 180].")
                own_toks = concept_tokens(f"{c.get('title','')} {c.get('subject','')} {c.get('motif','')} {c.get('preview','')}")
                fp = f"{str(c.get('verb','')).lower()}:{str(c.get('subject','')).lower()}"
                for other in state.get("concepts", []):
                    if other["id"] == cid:
                        continue
                    if other["title"].lower() == str(c.get("title", "")).lower():
                        errs.append(f'Rule 3: duplicate title with "{other["id"]}".')
                    if f"{other['verb']}:{other['subject']}".lower() == fp:
                        errs.append(f'Rule 3: duplicate verb+subject with "{other["id"]}".')
                    if other["motif"].lower() == str(c.get("motif", "")).lower():
                        errs.append(f'Rule 3: duplicate motif with "{other["id"]}".')
                    other_toks = concept_tokens(f"{other['title']} {other['subject']} {other['motif']} {other['preview']}")
                    sim = jaccard(own_toks, other_toks)
                    if sim >= 0.30:
                        errs.append(f'Rule 3: Jaccard similarity {sim:.2f} >= 0.30 with "{other["id"]}".')

    # 4 & 5. Bilingual steps & export name
    steps = cap.get("steps")
    if not isinstance(steps, list) or not steps:
        errs.append('Rule 4: "steps" must be a non-empty list of {"id": "...", "en": "..."}.')
    else:
        for idx, s in enumerate(steps):
            if isinstance(s, dict) and (not str(s.get("id", "")).strip() or not str(s.get("en", "")).strip()):
                errs.append(f'Rule 4: steps[{idx}] must provide both non-empty "id" and "en" labels.')

    export_var = to_camel(cid)
    if not re.search(rf"\bconst\s+{re.escape(export_var)}\b", tsx):
        errs.append(f'Rule 5: TSX must define "export const {export_var}".')
    if not re.search(rf"""\bid\s*:\s*['"]{re.escape(cid)}['"]""", tsx):
        errs.append(f'Rule 5: definition id must equal "{cid}".')
    if not re.search(rf"""\bcollection\s*:\s*['"]{re.escape(col)}['"]""", tsx):
        errs.append(f'Rule 5: definition collection must equal "{col}".')

    # 6 & 7. Bilingual title/subtitle/idea & prompt-safe idea
    for field in ("title", "subtitle", "idea"):
        val = extract_bilingual(tsx, field)
        if not val or not val["id"].strip() or not val["en"].strip():
            errs.append(f'Rule 6: "{field}" must provide non-empty {{id, en}} string literals.')
    idea_val = extract_bilingual(tsx, "idea")
    if idea_val:
        for lang in ("id", "en"):
            if re.search(r"[()`\r\n]", idea_val[lang]):
                errs.append(f"Rule 7: idea.{lang} must be one plain sentence with no parentheses () or backticks.")

    # 8, 9, 10. Components, unique signature, honest rendering
    comp_m = re.search(r"components\s*:\s*\[([^\]]*)\]", tsx)
    comps = re.findall(r"['\"]([a-z0-9-]+)['\"]", comp_m.group(1)) if comp_m else []
    if len(comps) < 3:
        errs.append(f"Rule 8: components must list at least 3 specimen IDs (found {len(comps)}).")
    if len(set(comps)) != len(comps):
        errs.append("Rule 8: duplicate specimen IDs in components.")
    if state and "catalogSpecimens" in state:
        cat = set(state["catalogSpecimens"])
        for c_id in comps:
            if c_id not in cat:
                errs.append(f'Rule 8: "{c_id}" is not a valid catalog specimen ID.')

    non_common = sorted(c_id for c_id in comps if c_id not in COMMON_COMPONENTS)
    if not non_common:
        errs.append("Rule 8: include at least 1 component beyond basic [card, button, badge, text, heading, icon-button].")
    sig = "+".join(non_common)
    if state and sig in state.get("claimedSignatures", {}) and state["claimedSignatures"][sig] != cid:
        errs.append(f'Rule 9: recipe "{sig}" already claimed by "{state["claimedSignatures"][sig]}".')
    if sig in seen_sigs and seen_sigs[sig] != cid:
        errs.append(f'Rule 9: recipe "{sig}" collides with "{seen_sigs[sig]}" in this batch.')
    if sig:
        seen_sigs[sig] = cid

    for c_id in comps:
        tags = TAG_ALIASES.get(c_id, [to_pascal(c_id)])
        if not any(re.search(rf"<{tag}[\s/>]", tsx) for tag in tags):
            errs.append(f'Rule 10: lists "{c_id}" but never renders <{" or <".join(tags)}>.')
    if re.search(r"<DemoCard[\s>]", tsx) and "card" not in comps:
        errs.append('Rule 10: renders <DemoCard> so components must include "card".')
    if not re.search(r"<(?:DemoCard|Card)[\s>]", tsx) and "card" in comps:
        errs.append('Rule 10: lists "card" without rendering <DemoCard> or <Card>.')

    # 11 & 12. Heading & Slider
    for m in re.finditer(r"<Heading\b[^>]*>", tsx):
        if m.group(0) != TITLE_TAG:
            errs.append(f'Rule 11 (R3): Heading must be exact {TITLE_TAG} (got {m.group(0)}).')
    if re.search(r'valueDisplay\s*=\s*["\']none["\']', tsx):
        errs.append('Rule 12 (R4): Slider valueDisplay="none" is forbidden.')

    # 13 & 14. Art safety & dynamic SVG IDs
    if re.search(r'\sid="[^"]*"', tsx):
        errs.append('Rule 14: static id="..." is forbidden; use useId().')
    for bad, pat in [
        ("script", r"<script\b"),
        ("foreignObject", r"foreignObject"),
        ("remote url", r'(?:(?:xlink:)?href\s*=\s*\{?\s*["\x27`]\s*(?:https?:)?//|url\(\s*["\x27]?\s*(?:https?:)?//)'),
        ("CSS @import", r"@import\b"),
        ("embedded image", r"<image\b|data:image/"),
        ("inline event attribute", r'\son[a-z]+\s*=\s*["\x27]'),
        ("network call", r"\b(?:fetch\s*\(|XMLHttpRequest|WebSocket\s*\(|EventSource\s*\(|sendBeacon\s*\()"),
        ("injected HTML", r"dangerouslySetInnerHTML|innerHTML\s*=|insertAdjacentHTML"),
    ]:
        if re.search(pat, tsx, re.IGNORECASE) or re.search(pat, css, re.IGNORECASE):
            errs.append(f"Rule 13: forbidden {bad} detected.")

    # 15. R8 Compositor loops on HTML elements only
    for target in re.findall(r"target\s*:\s*['\"]([a-z0-9-]+)['\"]", tsx):
        if not re.search(rf"""data-gallery-loop\s*=\s*['"]{re.escape(target)}['"]""", tsx):
            errs.append(f'Rule 15 (R8): loop target "{target}" has no matching data-gallery-loop="{target}".')
        if re.search(
            rf"""<(?:svg|g|path|circle|rect|ellipse|line|polyline|polygon)\b[^>]*data-gallery-loop\s*=\s*['"]{re.escape(target)}['"]""",
            tsx,
        ):
            errs.append(f'Rule 15 (R8): data-gallery-loop="{target}" must be on an HTML element, not SVG.')
    loops_m = re.search(r"loops\s*:\s*\[([\s\S]*?)\]\s*,", tsx)
    if loops_m:
        for kf in re.finditer(r"keyframes\s*:\s*\[([\s\S]*?)\]", loops_m.group(1)):
            for key in re.findall(r"([a-zA-Z]+)\s*:", kf.group(1)):
                if key not in COMPOSITOR_KEYS:
                    errs.append(f'Rule 15 (R8): loop keyframe property "{key}" is forbidden (transform/opacity only).')

    # 16 & 17. State & zero raw HTML controls
    if "useDemoState" not in tsx:
        errs.append("Rule 16: must use useDemoState() for Reset demo parity.")
    for tag in ("select", "input", "textarea", "details", "dialog", "progress", "meter", "table"):
        if re.search(rf"<{tag}[\s>]", tsx):
            errs.append(f"Rule 17: raw <{tag}> is forbidden; use kit components.")
    for btn_m in re.finditer(r"<button\b[^>]*>", tsx):
        tag_str = btn_m.group(0)
        if not re.search(r"data-mehan-custom\s*=", tag_str):
            errs.append("Rule 17: raw <button> without data-mehan-custom is forbidden; use <Button> or <IconButton>.")
            break
        if not re.search(r'type\s*=\s*["\'](?:button|submit)["\']', tag_str):
            errs.append('Rule 17: <button data-mehan-custom> must declare type="button" or type="submit".')
            break

    # 18 & 19. US English spelling & fictional brands only
    combined = f"{tsx}\n{css}\n{json.dumps(cap.get('concept', {}))}"
    uk_hit = BRITISH_RE.search(combined)
    if uk_hit:
        errs.append(f'Rule 18 (R10): British spelling "{uk_hit.group(0)}" found; use US English.')
    brand_hit = BRANDS_RE.search(combined)
    if brand_hit:
        errs.append(f'Rule 19 (R11): real brand "{brand_hit.group(0)}" found; use fictional names only.')

    # 20. Locale number/money/time parity
    for m in re.finditer(r"""isId\s*\?\s*(['"`])([^'"`$]*?)\1\s*:\s*(['"`])([^'"`$]*?)\3""", tsx):
        id_copy, en_copy = m.group(2), m.group(4)
        if re.search(r"\$\s?\d|\b\d{1,2}:\d{2}\b|\d\.\d(?!\d)(?!\d*\s?(?:jt|M|rb))", id_copy):
            errs.append(f'Rule 20 (R12): Indonesian copy "{id_copy}" uses $, colon time, or dot decimal.')
        if re.search(r"\bRp\b|\d,\d(?!\d{2})", en_copy):
            errs.append(f'Rule 20 (R12): English copy "{en_copy}" uses Rp or comma decimal.')

    # 21. Scoped CSS parity + cross-demo collision
    css_classes = set(re.findall(r"\.(mh-(?:demo|gallery)-[\w-]+)", css))
    dyn_prefixes = re.findall(r"(mh-(?:demo|gallery)-[\w-]*)\$\{", tsx)
    claimed_css = state.get("claimedCssClasses", {}) if state else {}
    shared_css = set(state.get("sharedCssClasses", [])) if state else set()
    for cls in css_classes:
        if cls in SHARED_GALLERY_CLASSES:
            continue
        if not re.search(rf"{re.escape(cls)}(?![\w-])", tsx) and not any(cls.startswith(p) for p in dyn_prefixes):
            errs.append(f'Rule 21 (R2): unused CSS class ".{cls}".')
        if cls in claimed_css and claimed_css[cls] != cid:
            errs.append(f'Rule 21 (CSS collision): ".{cls}" already claimed by "{claimed_css[cls]}".')
    for cls in set(re.findall(r"\b(mh-demo-[a-z0-9-]+)\b", tsx)):
        if cls not in SHARED_GALLERY_CLASSES and cls not in shared_css and cls not in css_classes:
            errs.append(f'Rule 21: undefined CSS class "{cls}" used in TSX.')

    # 22. Selector placement="below" check
    for sel_m in re.finditer(r"<Selector\b[^>]*>", tsx):
        if not re.search(r'placement\s*=\s*["\']below["\']', sel_m.group(0)):
            errs.append('Rule 22: pass placement="below" on <Selector> for clean Studio anchoring.')
            break

    # 23. Anti-Placeholder / Truncation Gate
    for label, pat in PLACEHOLDER_PATTERNS:
        if pat.search(tsx) or pat.search(css):
            errs.append(f"Rule 23 (Anti-placeholder): found {label}; write complete production TSX and CSS.")
            break

    return errs


def main():
    args = sys.argv[1:]
    state_path = None
    if "--state" in args:
        i = args.index("--state")
        state_path = args[i + 1]
        del args[i : i + 2]
    else:
        for candidate in ("REGISTRY-STATE.json", os.path.join("_OFFLOAD", "REGISTRY-STATE.json")):
            if os.path.exists(candidate):
                state_path = candidate
                break
    if not args:
        print("Usage: python3 validate-capsule.py <capsule-file...> [--state REGISTRY-STATE.json]", file=sys.stderr)
        sys.exit(1)
    state = json.load(open(state_path, encoding="utf-8")) if state_path and os.path.exists(state_path) else None
    seen_sigs = {}
    total = 0
    failed = 0
    for path in args:
        caps = parse_capsules(open(path, encoding="utf-8").read(), os.path.basename(path))
        if not caps:
            print(f"FAIL {path}: no @mehan-capsule block or JSON found.", file=sys.stderr)
            failed += 1
            continue
        for cap in caps:
            total += 1
            errs = validate(cap, state, seen_sigs)
            if not errs:
                print(f"PASS {cap.get('id')} ({cap.get('collection')}, {cap.get('frame')})")
            else:
                failed += 1
                print(f"FAIL {cap.get('id', path)}:", file=sys.stderr)
                for e in errs:
                    print(f"  - {e}", file=sys.stderr)
    print(f"\nValidated {total} capsule(s): {total - failed} passed, {failed} failed.")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
