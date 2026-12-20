// 恒基承达额度小组件（Scriptable Medium）v8 · 核心四人版
// CEO / 执行长 / 电商部长 / 企划部长
const DATA_URL = "https://raw.githubusercontent.com/wuzhuohua168/hgcd-quota/main/quota-accounts.json"

const FALLBACK = {
  "accounts": [
    {
      "additional_left": "约 29B",
      "additional_note": "周额度用完后自动接管",
      "additional_remaining_pct": 97,
      "additional_used_pct": 3,
      "key": "ceo",
      "name": "CEO",
      "reset_at": "2026-12-24T16:31:00+08:00",
      "reset_text": "12/24 周四 16:31 重置",
      "status": "ok",
      "weekly_remaining_pct": 10,
      "weekly_used_pct": 90
    },
    {
      "additional_left": "约 30B",
      "additional_note": "周额度用完后自动接管",
      "additional_remaining_pct": 99,
      "additional_used_pct": 1,
      "key": "exec",
      "name": "执行长",
      "reset_at": "2026-12-26T07:58:00+08:00",
      "reset_text": "12/26 周六 07:58 重置",
      "status": "ok",
      "weekly_remaining_pct": 89,
      "weekly_used_pct": 11
    },
    {
      "additional_left": "30B",
      "additional_note": "周额度用完后自动接管",
      "additional_remaining_pct": 99,
      "additional_used_pct": 1,
      "key": "ecommerce",
      "name": "电商部长",
      "reset_at": "2026-12-26T20:45:00+08:00",
      "reset_text": "12/26 周六 20:45 重置",
      "status": "ok",
      "weekly_remaining_pct": 89,
      "weekly_used_pct": 11
    },
    {
      "additional_note": "无额外池",
      "key": "planning",
      "name": "企划部长",
      "reset_at": "2026-12-25T22:19:00+08:00",
      "reset_text": "12/25 周五 22:19 重置",
      "status": "ok",
      "weekly_remaining_pct": 86,
      "weekly_used_pct": 14
    }
  ],
  "updated_at": "2026-12-20T21:47:21+08:00"
}

function colorFor(pct) {
  if (pct < 10) return new Color("#FF3B30")
  if (pct < 25) return new Color("#FFCC00")
  return new Color("#30D158")
}

function fmtUpdated(iso) {
  try {
    const d = new Date(iso)
    const hh = String(d.getHours()).padStart(2, "0")
    const mm = String(d.getMinutes()).padStart(2, "0")
    return (d.getMonth() + 1) + "/" + d.getDate() + " " + hh + ":" + mm
  } catch (e) { return "" }
}

async function loadData() {
  const fm = FileManager.iCloud()
  const cachePath = fm.joinPath(fm.documentsDirectory(), "hgcd-quota-cache-v8.json")
  try {
    const req = new Request(DATA_URL)
    req.timeoutInterval = 10
    const data = await req.loadJSON()
    if (data && Array.isArray(data.accounts) && data.accounts.length > 0) {
      try { fm.writeString(cachePath, JSON.stringify(data)) } catch (e) {}
      return { data, live: true }
    }
  } catch (e) {}
  try {
    if (fm.fileExists(cachePath)) {
      return { data: JSON.parse(fm.readString(cachePath)), live: false }
    }
  } catch (e) {}
  return { data: FALLBACK, live: false }
}

function progressBar(stack, pct, color) {
  const bar = stack.addStack()
  bar.backgroundColor = new Color("#3A3A3C")
  bar.cornerRadius = 2
  bar.size = new Size(0, 4)
  bar.layoutHorizontally()
  const w = Math.max(0, Math.min(100, pct))
  const fill = bar.addStack()
  fill.backgroundColor = color
  fill.cornerRadius = 2
  fill.size = new Size(w * 3.3, 4)
  if (w < 100) {
    const rest = bar.addStack()
    rest.size = new Size((100 - w) * 3.3, 4)
  }
}

const { data, live } = await loadData()
const accounts = (data.accounts || []).slice(0, 4)
const now = new Date()

const w = new ListWidget()
w.backgroundColor = new Color("#000000")
w.setPadding(7, 14, 7, 14)

const head = w.addStack()
head.layoutHorizontally()
head.centerAlignContent()
const title = head.addText("恒基承达 · 核心四人额度")
title.font = Font.boldSystemFont(14)
title.textColor = Color.white()
head.addSpacer()
const upd = head.addText(fmtUpdated(data.updated_at) + (live ? "" : " · 缓存"))
upd.font = Font.systemFont(10)
upd.textColor = new Color("#8E8E93")
w.addSpacer(4)

accounts.forEach((acc, idx) => {
  if (idx > 0) w.addSpacer(4)
  const resetPassed = acc.reset_at && new Date(acc.reset_at) < now
  const row1 = w.addStack()
  row1.layoutHorizontally()
  row1.centerAlignContent()
  const n = row1.addText(acc.name || "")
  n.font = Font.boldSystemFont(12)
  n.textColor = Color.white()
  if (acc.plan) {
    const p = row1.addText(" · " + acc.plan)
    p.font = Font.systemFont(9)
    p.textColor = new Color("#8E8E93")
  }
  row1.addSpacer()
  const r = row1.addText(
    acc.status !== "ok" ? "待回告" :
    resetPassed ? "已重置 · 待报" :
    "周额度剩 " + acc.weekly_remaining_pct + "%"
  )
  r.font = Font.boldSystemFont(13)
  r.textColor = (acc.status === "ok" && !resetPassed)
    ? colorFor(acc.weekly_remaining_pct)
    : new Color("#FFCC00")
  w.addSpacer(1)
  progressBar(w,
    (acc.status === "ok" && !resetPassed) ? acc.weekly_remaining_pct : 0,
    (acc.status === "ok" && !resetPassed) ? colorFor(acc.weekly_remaining_pct) : new Color("#3A3A3C"))
  w.addSpacer(1)
  const row2 = w.addStack()
  row2.layoutHorizontally()
  const l = row2.addText(acc.status === "ok" ? (acc.reset_text || "") : "报数后自动显示")
  l.font = Font.systemFont(9)
  l.textColor = new Color("#AEAEB2")
  row2.addSpacer()
  if (acc.additional_left) {
    const rr = row2.addText("额外池 " + acc.additional_left)
    rr.font = Font.systemFont(9)
    rr.textColor = new Color("#AEAEB2")
  }
})

Script.setWidget(w)
Script.complete()
if (config.runsInApp) {
  w.presentMedium()
}
