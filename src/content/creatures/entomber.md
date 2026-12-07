---
slug: entomber
name: 埋尸工
en: "Entomber"
aliases: []
family: 无死生物
cr: 5
role: 掘墓仆役
tagline: "死灵师造来埋尸挖坟的帮手。"
portrait: bestiary/entomber.webp
palette: ["#1f2530", "#a9b6c9"]
stats:
  - source: "Notion 资料库"
    type: "中型无死生物"
    alignment: "守序邪恶"
    hd: 8
    dice: "8d12"
    hp: 52
    init: "+0"
    senses: "黑暗视觉 60 尺；聆听 +8，侦察 +8"
    speed: "30 尺（6格），掘穴 10 尺"
    ac: 21
    acNote: "+11 天生"
    bab: "+4"
    grapple: "+11"
    space: "—"
    fort: "+4"
    ref: "+4"
    will: "+8"
    abilities: [23, 10, null, 6, 14, 15]
    defenses: ["伤害减免5/银", "无死生物特性"]
    attacks:
      - ["挥击", "+10", "1d6+9 加活埋"]
    sla: []
    specials:
      - ["活埋", "挥击命中后，目标过反射 DC 16，失败则被整个敲进地里。底下是地下室之类空着的地方时不起作用。"]
      - ["掘尸", "标准动作，碰一下坟头（埋得不超过 10 尺深），尸首立刻升到地面，不留洞，尸首也不受损。"]
    skills: "躲藏 +7，聆听 +8，潜行 +7，侦察 +8"
    feats: "警觉，强韧加强，闪电反射"
    ecology: "环境：任何；组织：单独，挖掘小队（2-4），坟场特遣队（6-10）"
---
不想亲手干脏活的死灵师把它造出来，埋尸、挖坟，照吩咐做得一丝不差。它在坟场、地下墓穴这类尸首多的地方干活。
