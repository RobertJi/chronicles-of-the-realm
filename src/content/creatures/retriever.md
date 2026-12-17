---
worlds: [faerun]
common: true
slug: retriever
name: 猎魔蛛
en: Retriever
aliases: []
family: 构装
cr: 11
role: 追捕
tagline: "造出来只做一件事：把指定的那个带回来。"
portrait: bestiary/retriever.webp
palette: ["#12141f", "#c9682e"]
stats:
  - source: "《怪物图鉴》"
    edition: "3.5 版"
    type: "超大型构装生物（跨位面）"
    alignment: "总是混乱邪恶"
    hd: 10
    hp: 135
    dice: "10d10+80"
    init: "+3"
    senses: "黑暗视觉 60 尺，昏暗视觉；聆听 +3，侦察 +3"
    speed: "50 尺"
    ac: 21
    touch: 11
    flat: 18
    acNote: "−2 体型，+3 敏捷，+10 天生"
    bab: "+7"
    grapple: "+25"
    space: "15 尺 / 10 尺"
    fort: "+3"
    ref: "+6"
    will: "+3"
    abilities: [31, 17, null, null, 11, 1]
    defenses: ["构装生物特性", "快速医疗 5"]
    attacks:
      - ["爪抓 ×4", "+15", "2d6+10"]
      - ["啮咬", "+10", "1d8+5，命中可攫抓"]
      - ["眼部射线", "+8 远程接触", "见下"]
    sla: []
    specials:
      - ["眼部射线", "四只眼各管一种：火焰、寒冷、电击各 12d6 点伤害，反射 DC 18 减半；第四只石化，强韧 DC 18。每轮射一道，同一只眼用过要等六轮。"]
      - ["锁定目标", "主人指定一个人或一件东西之后，只要在同一个位面，它就知道对方在哪里。"]
      - ["精通擒抱", "咬住目标后不松口，叼着带回去。"]
---
一只大象那么高的蜘蛛，四只前爪像镰刀，头上四只眼各亮着不同的颜色。它没有心智，也不会累。

猎魔蛛是造出来的。在裂张之喉的疮蚀哨卫，巨颅魔替狄摩高根成批地造它，用来追逃奴、取回失物、掳走指定的人。它不是塔那厘，只是深渊的一件工具。
