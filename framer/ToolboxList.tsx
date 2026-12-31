// Framer: Assets > Code > New component, paste this, then drop it on the AI Experiments page.
import { useEffect, useState } from "react"
import { addPropertyControls, ControlType } from "framer"

const dark = (c: string) => {
    const n = parseInt(c.slice(1), 16)
    return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 <= 150
}

/** @framerSupportedLayoutWidth any-prefer-fixed @framerSupportedLayoutHeight auto */
export default function ToolboxList({ shop = "https://space.mubasil.me" }) {
    const [tools, setTools] = useState<any[]>([])
    const [failed, setFailed] = useState(false)
    useEffect(() => {
        fetch(shop + "/api/tools").then((r) => r.json()).then(setTools).catch(() => setFailed(true))
    }, [shop])
    if (failed) return <a href={shop}>See all my tools</a>
    return (
        <div style={{ width: "100%", display: "grid", gap: 0, gridTemplateColumns: "repeat(auto-fill, minmax(min(280px, 100%), 1fr))", fontFamily: "DM Sans, sans-serif", color: "#1d1d1d" }}>
            {tools.map((t) => (
                <a key={t.slug} href={`${shop}/#${t.slug}`} style={{ background: t.color, color: dark(t.color) ? "#fff" : "#1d1d1d", textDecoration: "none" }}>
                    <div style={{ aspectRatio: "16/9", display: "grid", placeItems: "center", fontSize: 44, fontWeight: 600 }}>
                        {t.icon ? <img src={`${shop}/${t.icon.replace(/^\//, "")}`} alt="" style={{ width: 96, height: 96, borderRadius: 23, objectFit: "cover" }} /> : t.name[0]}
                    </div>
                    <div style={{ padding: 20 }}>
                        <div style={{ fontSize: 15 }}>{t.type}</div>
                        <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: "-0.03em", margin: "2px 0 8px" }}>{t.name}</div>
                        <div style={{ fontSize: 16, lineHeight: 1.5 }}>{t.line}</div>
                    </div>
                </a>
            ))}
        </div>
    )
}
addPropertyControls(ToolboxList, { shop: { type: ControlType.String, title: "Shop URL", defaultValue: "https://space.mubasil.me" } })
