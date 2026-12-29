"""What this computer can do with Bone Native, and what it lacks, in plain words. tools/bone.py and tools/new.py ask here."""
import os, pathlib, re, shlex, shutil, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
WINDOWS, MAC = os.name == "nt", sys.platform == "darwin"
BLOOD = "0.0.26"
# Of Bone Native itself. tools/names.py writes it into the packages, and a release has the same as its tag.
VERSION = "0.1.0"


def hear(*words, cwd=None):
    """What a program says, or None when it is not there or fails."""
    try:
        done = subprocess.run([str(w) for w in words], cwd=cwd, stdin=subprocess.DEVNULL, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=60)
    except (OSError, subprocess.TimeoutExpired):
        return None
    return None if done.returncode else (done.stdout + done.stderr).strip()


def blood():
    """How Blood is called: BLOOD, or the one on the PATH."""
    call = shlex.split(os.environ.get("BLOOD", "blood"))
    found = shutil.which(call[0]) if call else None
    return [found, *call[1:]] if found else None


def bash():
    """Git's own on Windows. The one on the PATH there may be that of WSL."""
    if not WINDOWS:
        return shutil.which("bash")
    git = shutil.which("git")
    for up in pathlib.Path(git).resolve().parents if git else []:
        if (up / "bin/bash.exe").is_file():
            return str(up / "bin/bash.exe")
    return None


def newest(folder):
    """The folder in it with the highest number, or None."""
    def number(path):
        return [int(n) for n in re.findall(r"\d+", path.name)]
    found = [p for p in folder.iterdir() if p.is_dir() and number(p)] if folder and folder.is_dir() else []
    return max(found, key=number, default=None)


def sdk():
    """The Android SDK: where the settings say, or where Android Studio puts it."""
    home = pathlib.Path.home()
    usual = pathlib.Path(os.environ.get("LOCALAPPDATA", home / "AppData/Local")) / "Android/Sdk" if WINDOWS else home / "Library/Android/sdk" if MAC else home / "Android/Sdk"
    said = [pathlib.Path(os.environ[n]) for n in ("ANDROID_HOME", "ANDROID_SDK_ROOT") if os.environ.get(n)]
    return next((p for p in [*said, usual] if p.is_dir()), None)


def ndk():
    said = os.environ.get("ANDROID_NDK_HOME")
    if said and pathlib.Path(said).is_dir():
        return pathlib.Path(said)
    return newest(sdk() / "ndk") if sdk() else None


def java():
    """The folder of a Java 11 or later, and its number. An older one is only named when there is no other."""
    studio = [r"C:\Program Files\Android\Android Studio\jbr"] if WINDOWS else ["/Applications/Android Studio.app/Contents/jbr/Contents/Home"] if MAC else ["/opt/android-studio/jbr"]
    on_path = shutil.which("java")
    old = (None, 0)
    for home in [os.environ.get("JAVA_HOME"), on_path and pathlib.Path(on_path).resolve().parent.parent, *studio]:
        # Java 8 calls itself 1.8.
        found = re.search(r'version "(?:1\.)?(\d+)', hear(pathlib.Path(home) / "bin/java", "-version") or "") if home else None
        if found and int(found[1]) >= 11:
            return pathlib.Path(home), int(found[1])
        if found and not old[1]:
            old = pathlib.Path(home), int(found[1])
    return old


def code():
    """For everything: a list of what is there, and one of what is missing."""
    have, lack = [f"Python {sys.version.split()[0]}"], []
    call = blood()
    said = hear(*call, "--version", cwd=ROOT) if call else None
    number = re.search(r"\d+\.\d+\.\d+", said or "")
    if number and number[0] == BLOOD:
        have.append(f"Blood {BLOOD}")
    elif number:
        have.append(f"Blood {number[0]}. Bone Native is made with {BLOOD}, so another version may refuse it")
    else:
        lack.append(f"Blood {BLOOD}, on the PATH or named by BLOOD: https://github.com/anomalyco/blood/releases/tag/v{BLOOD}")
    # Blood makes its programs with Clang, also for a test.
    clang = os.environ.get("BLOOD_CC") or "clang"
    if hear(clang, "--version") is not None:
        have.append("Clang")
    else:
        lack.append("Clang, on the PATH or named by BLOOD_CC. " + ("On Windows: winget install LLVM.LLVM, and Visual Studio Build Tools with C++" if WINDOWS else "On a Mac: xcode-select --install" if MAC else "On Ubuntu: sudo apt install clang"))
    return have, lack


def iphone():
    if not MAC:
        return [], ["a Mac with Xcode. Apple's tools run on nothing else"]
    if hear("xcrun", "--find", "simctl") is None:
        return [], ["Xcode, opened once"]
    return [(hear("xcodebuild", "-version") or "Xcode").splitlines()[0]], []


def android():
    have, lack = [], []

    def one(there, name, missing):
        have.append(name) if there else lack.append(missing)

    home = sdk()
    one(home, f"Android SDK in {home}", "the Android SDK. Android Studio brings it, or set ANDROID_HOME to its folder")
    if home:
        tools, platform = newest(home / "build-tools"), newest(home / "platforms")
        one(tools, f"build tools {tools and tools.name}", "the SDK's build tools: sdkmanager \"build-tools;36.0.0\"")
        one(platform, f"platform {platform and platform.name}", "one platform of the SDK: sdkmanager \"platforms;android-36\"")
    one(ndk(), f"Android NDK in {ndk()}", "the Android NDK (we use 28.2): sdkmanager \"ndk;28.2.13676358\", or set ANDROID_NDK_HOME to its folder")
    where, number = java()
    one(number >= 11, f"Java {number} in {where}", "Java 11 or later, for Google's signing tool" + (f". The one in {where} is Java {number}" if number else ""))
    one(bash(), "bash", "Git for Windows: its bash runs the build" if WINDOWS else "bash")
    # On Windows the build runs in Git's bash, which looks on the same PATH.
    for name in ("python3", "zip"):
        one(shutil.which(name), name, f"{name} on the PATH")
    return have, lack


def missing():
    """What this computer lacks to show an app, by phone."""
    return {"iPhone": iphone()[1], "Android": android()[1]}


def settings():
    """The environment for the scripts, with what was found in the usual places."""
    env = dict(os.environ)
    for name, at in (("ANDROID_HOME", sdk()), ("ANDROID_NDK_HOME", ndk())):
        if at:
            env[name] = at.as_posix()
    home, number = java()
    if number >= 11:
        env["JAVA_HOME"] = str(home)
        env["PATH"] = str(home / "bin") + os.pathsep + env.get("PATH", "")
    call = blood()
    if call and len(call) == 1:
        env["PATH"] = str(pathlib.Path(call[0]).parent) + os.pathsep + env.get("PATH", "")
    return env


def tell():
    """Prints everything. True when apps can be written and tested here."""
    ready = True
    for title, (have, lack) in (("Writing and testing apps", code()), ("Building for the iPhone", iphone()), ("Building for Android", android())):
        print(f"{title}: {'ready' if not lack else 'not possible here yet'}")
        for line in have:
            print(f"  there    {line}")
        for line in lack:
            print(f"  missing  {line}")
        ready = ready and not (lack and title.startswith("Writing"))
    return ready
