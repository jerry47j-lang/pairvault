import { AppState, SpaceScope } from '../types/finance';
import {
  buildSankeyData,
  calculateDividendCalendar,
  calculateFlexBudget,
  calculateNetWorthMetrics,
  calculateSettlement,
  filterBySpace,
  formatMoney,
  guessCategoryFromMerchant,
  toTWD,
} from './financeEngine';

export interface ParsedQuickEntry {
  amount: number;
  merchant: string;
  categoryId: string;
  scope: SpaceScope;
  note: string;
}

/**
 * Parses natural language Chinese/English voice or typed notes into structured transaction fields.
 * Uses BYOK Gemini/OpenAI if configured, otherwise uses smart local NLP parser (100% private & free!).
 */
export async function parseNaturalEntry(
  inputText: string,
  state: AppState
): Promise<ParsedQuickEntry> {
  const { aiSettings, activeView } = state;
  const fallbackScope: SpaceScope =
    /一起|共同|我們|公基金|伴侶|另一半|均分|分攤|家裡|房租|全聯|好市多/.test(inputText)
      ? 'shared'
      : activeView === 'personal'
      ? 'personal'
      : 'shared';

  // Local fast regex extraction as immediate baseline
  const numMatch = inputText.match(/(\d+(?:,\d{3})*(?:\.\d+)?)/);
  const amount = numMatch ? parseFloat(numMatch[1].replace(/,/g, '')) : 0;
  const cleanedMerchant = inputText
    .replace(/(\d+(?:,\d{3})*(?:\.\d+)?)\s*(元|塊|日幣|美金|台幣|TWD|USD|JPY)?/gi, '')
    .replace(/剛跟另一半去|剛剛|今天|昨天|我先墊|一起|花了|買了|吃/g, '')
    .trim();

  const localResult: ParsedQuickEntry = {
    amount,
    merchant: cleanedMerchant.slice(0, 24) || 'AI 語音記帳',
    categoryId: guessCategoryFromMerchant(inputText),
    scope: fallbackScope,
    note: inputText,
  };

  if (!aiSettings.apiKey.trim() || aiSettings.provider === 'local_smart') {
    return localResult;
  }

  try {
    const prompt = `將以下中文消費描述解析成 JSON（不要輸出 markdown）：{"amount":數字,"merchant":"簡短商家或品項","categoryId":"food|groceries|housing|utilities|subscriptions|transport|entertainment|shopping|travel|insurance|health|gift","scope":"shared|personal","note":"簡短備註"}。輸入：「${inputText}」`;

    const raw = await callByokLLM(prompt, aiSettings);
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const obj = JSON.parse(jsonMatch[0]);
      return {
        amount: Number(obj.amount) || localResult.amount,
        merchant: String(obj.merchant || localResult.merchant),
        categoryId: String(obj.categoryId || localResult.categoryId),
        scope: obj.scope === 'personal' ? 'personal' : 'shared',
        note: String(obj.note || inputText),
      };
    }
  } catch {
    // Graceful fallback to local NLP
  }

  return localResult;
}

export async function askAiCfo(question: string, state: AppState): Promise<string> {
  const { aiSettings, household, partners, activeUserId, activeView } = state;
  const currency = household.primaryCurrency;

  const flex = calculateFlexBudget(state);
  const settlement = calculateSettlement(state.transactions);
  const nw = calculateNetWorthMetrics(
    state.accounts,
    state.holdings,
    activeView,
    activeUserId,
    true
  );
  const divs = calculateDividendCalendar(
    filterBySpace(state.holdings, activeView, activeUserId)
  );
  const sankey = buildSankeyData(state);
  const visibleTxs = filterBySpace(state.transactions, activeView, activeUserId);
  const visibleRecurring = filterBySpace(state.recurring, activeView, activeUserId);
  const visibleGoals = filterBySpace(state.goals, activeView, activeUserId);

  const summaryContext = `
目前視角：${activeView}（活躍成員：${partners[activeUserId].name}）
本月自由花費：已花 ${formatMoney(flex.spent, currency)} / 預算 ${formatMoney(flex.budget, currency)}（剩餘 ${formatMoney(flex.remaining, currency)}）
目前總淨值：${formatMoney(nw.netWorth, currency)}（資產 ${formatMoney(nw.assets, currency)}、負債 ${formatMoney(nw.liabilities, currency)}）
本月儲蓄率：${sankey.savingsRate}%（結餘 ${formatMoney(sankey.savings, currency)}）
待結算差額：${partners[settlement.fromUser].name} 應轉給 ${partners[settlement.toUser].name} ${formatMoney(settlement.transferAmount, currency)}（共 ${settlement.unsettledTxs.length} 筆）
年領預估股息：${formatMoney(divs.totalAnnual, currency)}（月均 ${formatMoney(divs.monthlyAverage, currency)}）
訂閱與固定項目：${visibleRecurring.map((r) => `${r.name}(${r.amount}${r.priceIncreased ? ' 近期漲價!' : ''})`).join('、')}
夢想目標：${visibleGoals.map((g) => `${g.name}(${Math.round((g.currentAmount / g.targetAmount) * 100)}%)`).join('、')}
  `.trim();

  // If user entered their own Gemini / OpenAI API Key, call real LLM!
  if (aiSettings.apiKey.trim() && aiSettings.provider !== 'local_smart') {
    try {
      const prompt = `你是 PairVault 雙境理財的「溫柔 AI 財務長」，語氣溫暖、客觀、絕不指責伴侶任何一方。請根據以下即時財務摘要，用繁體中文條列回答用戶問題。\n\n${summaryContext}\n\n用戶問題：${question}`;
      return await callByokLLM(prompt, aiSettings);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '連線失敗';
      return `⚠️ BYOK API 呼叫遇到問題（${msg}），已自動切換為**本機隱私智慧分析引擎**為你解答：\n\n${buildLocalSmartAnswer(question, state)}`;
    }
  }

  // Local 100% private deterministic CFO answer
  return buildLocalSmartAnswer(question, state);
}

function buildLocalSmartAnswer(question: string, state: AppState): string {
  const { household, partners, activeUserId, activeView, categories } = state;
  const currency = household.primaryCurrency;
  const flex = calculateFlexBudget(state);
  const settlement = calculateSettlement(state.transactions);
  const nw = calculateNetWorthMetrics(state.accounts, state.holdings, activeView, activeUserId, true);
  const divs = calculateDividendCalendar(filterBySpace(state.holdings, activeView, activeUserId));
  const sankey = buildSankeyData(state);
  const visibleTxs = filterBySpace(state.transactions, activeView, activeUserId).filter(
    (t) => t.type === 'expense'
  );
  const visibleRecurring = filterBySpace(state.recurring, activeView, activeUserId);
  const visibleGoals = filterBySpace(state.goals, activeView, activeUserId);

  const catTotals = new Map<string, number>();
  for (const tx of visibleTxs) {
    const c = categories.find((x) => x.id === tx.categoryId)?.name ?? '其他';
    catTotals.set(c, (catTotals.get(c) ?? 0) + toTWD(tx.amount, tx.currency));
  }
  const topCats = [...catTotals.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);

  if (/月報|總結|回顧/.test(question)) {
    return [
      `💌 **12 月伴侶溫柔財務簡報（本機隱私計算）**`,
      ``,
      `**1. 本月最值得慶祝的 2 個亮點 ✨**`,
      `• 本月儲蓄率來到 **${sankey.savingsRate}%**，預估可為未來存下 **${formatMoney(sankey.savings, currency)}**！`,
      `• 投資組合預估年領被動股息已達 **${formatMoney(divs.totalAnnual, currency)}**（平均每月加薪 **${formatMoney(divs.monthlyAverage, currency)}**）。`,
      ``,
      `**2. 收支節奏與結算狀態 ⚖️**`,
      `• 本月自由生活費已使用 **${flex.pct}%**，還剩下 **${formatMoney(flex.remaining, currency)}** 可以安心支配。`,
      `• 共同未結算共 ${settlement.unsettledTxs.length} 筆：目前 **${partners[settlement.fromUser].name}** 轉給 **${partners[settlement.toUser].name}** **${formatMoney(settlement.transferAmount, currency)}** 即可清零。`,
      ``,
      `**3. 溫柔微調建議 💡**`,
      `• 觀察到 **Netflix 家庭高級方案** 近期有費用變動標記，月底開咖啡月會時可以花 1 分鐘確認是否維持現有方案。`,
      `• ${visibleGoals[0] ? `「${visibleGoals[0].emoji} ${visibleGoals[0].name}」已完成 ${Math.round((visibleGoals[0].currentAmount / visibleGoals[0].targetAmount) * 100)}%，離目標只差一步囉！` : '可以建立第一個共同夢想存錢罐，讓存錢更有畫面感！'}`,
    ].join('\n');
  }

  if (/訂閱|重複|固定|扣款/.test(question)) {
    const subs = visibleRecurring.filter((r) => r.isSubscription);
    const totalSub = subs.reduce((s, r) => s + toTWD(r.amount, r.currency), 0);
    const flagged = subs.filter((r) => r.priceIncreased);
    return [
      `🔍 **訂閱守門員健檢報告**`,
      `• 目前此空間共有 **${subs.length} 筆** 定期訂閱，每月合計 **${formatMoney(totalSub, currency)}**（一年約 **${formatMoney(totalSub * 12, currency)}**）。`,
      ...subs.map(
        (s) =>
          `  - ${s.emoji} ${s.name}：每月 ${s.billingDay} 號扣款 ${formatMoney(toTWD(s.amount, s.currency), currency)}${s.priceIncreased ? ' ⚠️ **偵測到價格調漲**' : ''}`
      ),
      flagged.length > 0
        ? `\n💡 建議優先檢視 **${flagged.map((f) => f.name).join('、')}**，確認近期使用頻率是否划算。`
        : `\n✅ 目前所有訂閱皆維持穩定費率，沒有異常漲價！`,
    ].join('\n');
  }

  if (/花最多|排行|哪裡花/.test(question)) {
    return [
      `📊 **目前空間支出前三名分析**`,
      ...topCats.map(
        ([name, amt], i) => `${i + 1}. **${name}**：${formatMoney(amt, currency)}`
      ),
      ``,
      `目前自由生活費還剩 **${formatMoney(flex.remaining, currency)}**（已用 ${flex.pct}%），整體節奏非常穩健！`,
    ].join('\n');
  }

  if (/1,000|1000|千萬|退休|幾歲|目標|存到/.test(question)) {
    const target = 10_000_000;
    const gap = Math.max(0, target - nw.netWorth);
    const monthlySave = Math.max(15000, sankey.savings);

    const calcYears = (annualRate: number) => {
      let cur = nw.netWorth;
      let months = 0;
      while (cur < target && months < 600) {
        cur = cur * (1 + annualRate / 12) + monthlySave;
        months++;
      }
      return (months / 12).toFixed(1);
    };

    return [
      `🚀 **1,000 萬里程碑三種情境試算**`,
      `• 目前總淨值：**${formatMoney(nw.netWorth, currency)}**（還差 ${formatMoney(gap, currency)}），以每月存 **${formatMoney(monthlySave, currency)}** 估算：`,
      `  1. **純存現金（0% 報酬）**：約 **${calcYears(0)} 年**`,
      `  2. **銀行定存保守（年化 1.5%）**：約 **${calcYears(0.015)} 年**`,
      `  3. **大盤指數 ETF 參考（年化 6%，依台美股長期歷史平均參考值）**：約 **${calcYears(0.06)} 年**`,
      `\n💡 以上為理財試算參考，非保證報酬；發薪先存愈早開始，複利效果愈輕鬆！`,
    ].join('\n');
  }

  return [
    `🤖 **PairVault 財務長即時快報**`,
    `• 目前淨值：**${formatMoney(nw.netWorth, currency)}** · 本月儲蓄率：**${sankey.savingsRate}%**`,
    `• 本月自由花費剩餘：**${formatMoney(flex.remaining, currency)}**`,
    `• 共同帳待結算：**${partners[settlement.fromUser].name} → ${partners[settlement.toUser].name} ${formatMoney(settlement.transferAmount, currency)}**`,
    `\n💡 你可以點下方快捷提問，或在「設定 → AI 財務長」填入自己的 Gemini / OpenAI API Key 啟用更深入的對話分析！`,
  ].join('\n');
}

async function callByokLLM(
  prompt: string,
  settings: AppState['aiSettings']
): Promise<string> {
  if (settings.provider === 'gemini') {
    const model = settings.model || 'gemini-2.5-flash';
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(settings.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || '（AI 未回傳內容）';
  }

  // OpenAI compatible
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${settings.apiKey}`,
    },
    body: JSON.stringify({
      model: settings.model || 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}`);
  const data = await res.json();
  return data?.choices?.[0]?.message?.content || '（AI 未回傳內容）';
}
