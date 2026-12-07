---
slug: cinderspawn
name: 煤渣衍体
en: "Cinderspawn"
aliases: []
family: 无死生物
cr: 6
role: 熄灭之火
tagline: "火元素烧干以后剩下的东西，恨一切有体温的。"
portrait: bestiary/cinderspawn.webp
palette: ["#1f2530", "#a9b6c9"]
stats:
  - source: "Notion 资料库"
    type: "大型无死生物"
    alignment: "混乱邪恶"
    hd: 10
    dice: "10d12"
    hp: 65
    init: "+5"
    senses: "黑暗视觉 60 尺；聆听 +13，侦察 +13"
    speed: "50 尺（10格）"
    ac: 17
    acNote: "−1 体型，+5 敏捷，+3 天生"
    bab: "+5"
    grapple: "+10"
    space: "—"
    fort: "+3"
    ref: "+8"
    will: "+7"
    abilities: [12, 21, null, 11, 11, 17]
    defenses: ["免疫火焰", "易受寒冷伤害", "无死生物特性"]
    attacks:
      - ["碰触", "+9", "2d6寒冷伤害加1d6点魅力吸取"]
    sla: []
    specials:
      - ["魅力吸取", "被它碰到的过强韧 DC 18，失败则被吸取 1d6 点魅力，火系亚种的生物豁免 −4。它得 5 点临时生命值。"]
      - ["霜火护盾", "用天生武器或长柄以外的近战武器打它的受 1d6 点寒冷伤害，像是体温被它抽走了。"]
      - ["易受元素驱散", "既能驱散无死生物又能驱散火系生物的人，对它的驱散检定 +2。"]
      - ["无止饥渴", "对魅力的饥渴没有尽头，靠魅力吸取来解。"]
    skills: "跳跃 +26，聆听 +13，潜行 +18，侦察 +13"
    feats: "闪避，灵活移动，跳跃攻击，武器娴熟"
    ecology: "环境：任意；组织：单独，成对或是群（3-5）"
    note: "英文名 Notion 里拼作 Cinerspawn。"
---
火元素烧干之后留下的无死生物。它恨活物身上的那点热，见了就要灭掉。它和火元素一样进不了水，也进不了别的不能烧的液体。
