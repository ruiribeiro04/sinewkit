namespace bone

// Private web build only. Fixtures never contain control characters.
priv fn Mirror.emit_node(m: Mirror, i: u64, mut out: str) {
    out.push(m.shots[i].view)
    for p in m.shots[i].props {
        out.push("\t")
        out.push(p.0)
        out.push("=")
        out.push(p.1)
    }
    out.push("\n")
    for child in m.shots[i].kids { m.emit_node(child, mut out) }
    out.push("/\n")
}

pub fn Test.web_tree<S: std.Storable, Msg: std.Clone + std.Storable>(t: Test<S, Msg>) -> str {
    let out = ""
    t.screen.emit_node(t.screen.root, mut out)
    out
}
