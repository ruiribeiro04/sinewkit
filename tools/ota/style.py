"""Writes bone/ota_style.blood from bone/style.blood: how a style travels between an update and the app. So a new field of `Style` cannot be
forgotten there. tools/names.py calls it."""
import pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent.parent


def write():
    text = (root / "bone/style.blood").read_text("utf-8")
    enums = {m[1]: [v.strip() for v in m[2].split(",")] for m in re.finditer(r"^pub enum (\w+) \{ (.*) \}", text, re.M)}
    body = re.search(r"^pub struct Style \{\n(.*?)^\}", text, re.M | re.S)[1]
    fields = re.findall(r"^    pub (\w+): (\w+) = (.+)$", body, re.M)
    assert len(fields) == len(re.findall(r"^    pub ", body, re.M))
    out = ["/// How a `Style` travels between an update and the app: a bit for each field that is set, then the values. Written by tools/ota/style.py.",
           "namespace bone", ""]
    used = [e for e in enums if any(t == e for _, t, _ in fields) and e != "Font"]
    for e in used:
        out += [f"priv fn ota_{e.lower()}_word(x: {e}) -> u32 {{", "    match x {"]
        out += [f"        .{v} => {n}" for n, v in enumerate(enums[e])] + ["    }", "}", ""]
        out += [f"priv fn OtaReader.{e.lower()}(mut r: OtaReader, w: Vec<u32>) -> {e} {{", "    let n = r.word(w)"]
        out += [f"    if n == {n} {{ return .{v} }}" for n, v in enumerate(enums[e])] + ["    r.bad = true", f"    .{enums[e][0]}", "}", ""]
    # Paint and Light have no OTA encoding yet. Keep them out of the flat field list.
    fields = [f for f in fields if f[1] not in ("Paint", "Light")]
    groups = [fields[i:i + 32] for i in range(0, len(fields), 32)]
    out += ["pub fn ota_put_style(mut w: Wire, s: Style) {"]
    for g in groups:
        out += ["    {", "        let at = w.reserve_count()", "        let m: u32 = 0"]
        for bit, (name, kind, start) in enumerate(g):
            if kind == "f32":
                test, put = f"s.{name} != {start}", f"w.num(s.{name})"
            elif kind == "Color":
                assert start == "Color { argb: 0 }"
                test, put = f"s.{name}.argb != 0", f"w.word(s.{name}.argb)"
            elif kind == "bool":
                assert start == "false"
                test, put = f"s.{name}", ""
            elif kind == "Font":
                test, put = f"!(s.{name} is {start})", f"w.word(ota_font_word(s.{name}))"
            else:
                test, put = f"!(s.{name} is {start})", f"w.word(ota_{kind.lower()}_word(s.{name}))"
            out += [f"        if {test} {{", f"            m |= {1 << bit}"] + ([f"            {put}"] if put else []) + ["        }"]
        out += ["        w.words[at] = m", "    }"]
    out += ["}", "", "pub fn OtaReader.style(mut r: OtaReader, w: Vec<u32>) -> Style {", "    let s = Style {}"]
    for g in groups:
        out += ["    {", "        let m = r.word(w)"]
        for bit, (name, kind, start) in enumerate(g):
            get = {"f32": "r.num(w)", "Color": "Color { argb: r.word(w) }", "bool": "true"}.get(kind, f"r.{kind.lower()}(w)")
            out.append(f"        if m & {1 << bit} != 0 {{ s.{name} = {get} }}")
        if len(g) < 32:
            out.append(f"        if m >> {len(g)} != 0 {{ r.bad = true }}")
        out.append("    }")
    out += ["    s", "}"]
    path = root / "bone/ota_style.blood"
    new = ("\n".join(out) + "\n").encode()
    if not path.is_file() or path.read_bytes() != new:
        path.write_bytes(new)


if __name__ == "__main__":
    write()
