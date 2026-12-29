"""Writes the names that Blood may call into the two package files, from the code itself, and chooses the app
that is built: python tools/names.py [examples/hello]

The app may be in a folder of its own, anywhere. Blood wants everything it builds inside one folder, so such an app is copied
to build/app first."""
import base64, os, pathlib, plistlib, re, shutil, subprocess, sys

root = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(root / "tools/ota"))
from mark import mark
from doctor import VERSION
from style import write as write_style
source = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root / "examples/hello"
if not (source / "package.blood").is_file():
    sys.exit(f"{source} has no package.blood")
if source.is_relative_to(root):
    app = source.relative_to(root).as_posix()
else:
    app = "build/app"
    shutil.rmtree(root / app, ignore_errors=True)
    shutil.copytree(source, root / app, ignore=shutil.ignore_patterns(".*", "build"))
    # Wherever the app says bone is, from here it is two folders up.
    package = root / app / "package.blood"
    text = re.sub(r'(name: "bone", source: \.Path \{ path: ")[^"]*', r"\1../../bone", package.read_text("utf-8"))
    text = re.sub(r'(name: "sinewkit", source: \.Path \{ path: ")[^"]*', r"\1../../sinewkit", text)
    package.write_bytes(text.encode())


def write(path, text):
    # Bytes, so that Windows does not change the ends of the lines.
    (root / path).write_bytes(text.encode())


def names(folder):
    text = "\n".join(p.read_text("utf-8") for p in sorted((root / folder).glob("*.blood")) if p.name != "package.blood")
    found = re.findall(r'@objc\("([^"]+)"\)', text)
    found += re.findall(r'^\s*fn .*= "([^"]+)";', text, re.M)
    found += re.findall(r'@c_symbol\("([^"]+)"\)', text)
    found += re.findall(r'@export\("([^"]+)"\)', text)
    if "@indirect" in text:
        found.append("@indirect")
    return sorted(set(found))


def ffi(folder):
    lines = "".join(f'            "{n}"\n' for n in names(folder))
    return f"    ffi: Ffi {{\n        symbols: [\n{lines}        ]\n    }}\n"



def ota_words(info):
    """Where updates come from and whose they are, for an app that calls `v.updates`. An update can not change these, because they are in the compiled app.
    BONE_UPDATE_LOCAL=http://10.0.2.2:8377 (localhost for the simulator) builds an app that asks this computer instead, for trying it. Only such a one
    does without https. BONE_UPDATE_KEY may then name another public key."""
    url = key = name = ""
    base, local = 0, os.environ.get("BONE_UPDATE_LOCAL", "") if info is not None else ""
    if info is not None:
        url = local or info.get("BoneUpdateURL", "")
        key = "".join(((local and os.environ.get("BONE_UPDATE_KEY")) or info.get("BoneUpdateKey", "")).split())
        name, base = info.get("CFBundleIdentifier", ""), info.get("BoneUpdateNumber", 0)
        if local and not re.fullmatch(r"http://(localhost|127\.0\.0\.1|10\.0\.2\.2)(:\d+)?(/[\w./~-]*)?", local):
            sys.exit(f"BONE_UPDATE_LOCAL is for this computer, such as http://10.0.2.2:8377, and not {local}")
        if not local and not re.fullmatch(r"https://[\w.-]+(:\d+)?(/[\w./~%-]*)?", url):
            sys.exit("v.updates needs the folder of the updates in Info.plist, as BoneUpdateURL. It begins with https://")
        try:
            whole = base64.b64decode(key, validate=True)
        except ValueError:
            whole = b""
        if len(whole) != 91 or whole[:27].hex() != "3059301306072a8648ce3d020106082a8648ce3d03010703420004":
            sys.exit("v.updates needs your public key in Info.plist, as BoneUpdateKey. `bone update keys` makes one and says what to write.")
        if not re.fullmatch(r"[\w.-]+", name) or not isinstance(base, int) or not 0 <= base < 4_000_000_000:
            sys.exit("v.updates needs a CFBundleIdentifier in Info.plist, and BoneUpdateNumber is a whole number.")
    return [f'pub const OTA_URL: str = "{url}"', f'pub const OTA_KEY: str = "{key}"', f'pub const OTA_APP: str = "{name}"',
            f"pub const OTA_BASE: u32 = {base}", f"pub const OTA_LOCAL: bool = {'true' if local else 'false'}"]


def parts():
    """Which of the larger parts the app uses: those of which it calls something, or that its Info.plist asks for. The others stay out."""
    keys = {"pick": ["BoneCamera"], "frame": ["BoneVideo", "BoneWeb", "BoneMaps"], "person": ["BoneLocation", "BoneFace", "BoneDomain", "CFBundleURLTypes"],
            "shop": ["BoneShop", "BonePush"], "sock": []}
    info = plistlib.loads((source / "Info.plist").read_bytes()) if (source / "Info.plist").is_file() else {}
    # The app's own code, and that of packages beside it which it names.
    folders, code = [source], ""
    for folder in folders:
        for file in sorted(folder.rglob("*.blood")):
            text = file.read_text("utf-8")
            code += text + "\n"
            if file.name == "package.blood":
                folders += [f for p in re.findall(r'\.Path \{ path: "([^"]+)"', text) if (f := (file.parent / p).resolve()) != root / "bone" and f.is_dir() and f not in folders]
    out = ["/// Which of the larger parts this app uses. Written by tools/names.py.", "namespace bone", ""]
    for part, wants in keys.items():
        offers = "\n".join(p.read_text("utf-8") for p in [root / f"bone/{part}.blood"])
        calls = re.findall(r"^pub fn (?:View|Cmds)\.(\w+)", offers, re.M)
        others = re.findall(r"^pub (?:fn|struct|enum) (\w+)\b(?!\.)", offers, re.M)
        used = any(info.get(k) for k in wants) or re.search(r"\.(?:" + "|".join(calls) + r")\b", code) or re.search(r"\bbone\.(?:" + "|".join(others) + r")\b", code)
        out.append(f"pub const HAS_{part.upper()}: bool = {'true' if used else 'false'}")
    # Updates without a store bring their own calls of the internet.
    ota = bool(re.search(r"\.updates\(", code))
    # Asking the internet is a call of "http" or a picture's address. Looks of texts are fields of a style, and small sounds a single call.
    for name, sign in (("NET", r"\.fetch\(|\.(?:image|art|warm)\(|\.updates\(|\bpicture(?:_on)?:|\"http\""), ("LOOKS", r"\b(?:color_to|outline|glow):"), ("BLIP", r"\.blip\("), ("KEEP", r"\.keep_state\("),
                       ("RTL", r"\.(?:rtl|is_rtl)\b|\b(?:padding|margin)_(?:start|end):")):
        out.append(f"pub const HAS_{name}: bool = " + ("true" if re.search(sign, code) else "false"))
    # Every picture, also those of the app's assets and files, goes through the picture pipeline now.
    sign = r'\.(?:image|art|warm)\(|\bpicture(?:_on)?:'
    out.append("pub const HAS_PIC: bool = " + ("true" if re.search(sign, code) else "false"))
    out.append(f"pub const HAS_OTA: bool = {'true' if ota else 'false'}")
    out.append(f"pub const DEV_HTTP: bool = {'true' if os.environ.get('BONE_DEV_HTTP') == '1' else 'false'}")
    out += ota_words(info if ota else None)
    # What an update must have been made for. tools/ota_module.py makes the inside of an update, of a copy.
    has = [line for line in out if line.startswith("pub const HAS_")]
    out.append(f'pub const OTA_MARK: str = "{mark(root, source, has, info) if ota else ""}"')
    out.append(f"pub const OTA_INSIDE: bool = {'true' if inside else 'false'}")
    write("bone/parts.blood", "\n".join(out) + "\n")
    return ota


# The inside of an update needs no interpreter. All other apps with updates have it as one more package behind their front doors, see ota/ota.blood.
inside = os.environ.get("BONE_OTA_INSIDE") == "1"
write_style()
engine = parts() and not inside
if engine:
    subprocess.run([sys.executable, root / "tools/ota/fetch.py"], check=True)
more = '        Dep { name: "ota", source: .Path { path: "../ota" }, allow_ffi: true }\n' if engine else ""
write("bone/package.blood",
    'Package {\n    name: "bone"\n    version: "' + VERSION + '"\n' + ffi("bone") + "}\n")
first = '"ota", ' if engine else ""
# The compiler pin matches the version in tools/get-blood.sh.
write("workspace.blood", f'Workspace {{ members: ["bone", "sinewkit", {first}"entry", "droid", "{app}"], toolchain: "0.0.26" }}\n')
# One front door for each phone.
for door in ("entry", "droid"):
    write(f"{door}/package.blood",
        'Package {\n    name: "' + door + '"\n    version: "' + VERSION + '"\n    deps: [\n'
        '        Dep { name: "bone", source: .Path { path: "../bone" }, allow_ffi: true }\n'
        '        Dep { name: "app", source: .Path { path: "../' + app + '" }, allow_ffi: true, caps: [.Fs] }\n' + more + '    ]\n' + ffi(door) + "}\n")
print(len(names("bone")), "names for bone")
