import React, { useState } from 'react';
import { Download, Eye, EyeOff, Share2, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getGoalEtaLabel } from '../utils/financeEngine';
import { BrandMark } from './BrandMark';
import { resolveGoalCover } from './GoalCreateModal';

/**
 * POPEYE / Noritake Editorial Art-Print Shareable Achievement Card (1080x1350 PNG)
 * Clean warm stone paper canvas showcasing crisp mono-line art + bold charcoal % progress!
 */
export const ShareProgressCardModal: React.FC = () => {
  const { state, sharingGoalId, setSharingGoalId, showToast } = useApp();
  const [hideAmount, setHideAmount] = useState(true);
  const [exporting, setExporting] = useState(false);

  const goal = state.goals.find((g) => g.id === sharingGoalId);
  if (!goal) return null;

  const pct = Math.min(100, Math.round((goal.currentAmount / Math.max(1, goal.targetAmount)) * 100));
  const currentYM = new Date().toISOString().slice(0, 7);
  const saveCount = state.monthlySaveMonth === currentYM ? state.monthlySaveCount ?? 0 : 0;
  const coverSrc = resolveGoalCover(goal.coverImage);
  const dateStamp = new Date().toISOString().slice(0, 7).replace('-', '.');

  const subtitleLine = hideAmount
    ? pct >= 100
      ? '夢想 100% 達成，把生活過成喜歡的樣子'
      : `已朝夢想穩穩前進 ${pct}% · ${getGoalEtaLabel(goal)}`
    : `已累積 NT$${goal.currentAmount.toLocaleString()} / NT$${goal.targetAmount.toLocaleString()}`;

  const renderCardBlob = async (): Promise<Blob | null> => {
    const canvas = document.createElement('canvas');
    const W = 1080;
    const H = 1350;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Warm stone editorial paper canvas
    ctx.fillStyle = '#F3F1EC';
    ctx.fillRect(0, 0, W, H);

    // Top Header Bar
    ctx.fillStyle = '#22252A';
    ctx.font = '800 30px system-ui, -apple-system, sans-serif';
    ctx.fillText('質感理財 · 夢想進度', 72, 92);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#6E737D';
    ctx.font = '700 28px system-ui, -apple-system, sans-serif';
    ctx.fillText(dateStamp, W - 72, 92);
    ctx.textAlign = 'left';

    // Centered crisp line-art illustration on stone paper
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = 'anonymous';
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = coverSrc;
      });
      const boxW = 760;
      const boxH = 540;
      const scale = Math.min(boxW / img.width, boxH / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, (W - dw) / 2, 160 + (boxH - dh) / 2, dw, dh);
    } catch {
      // fallback minimal ring
    }

    // Crisp bottom white editorial info sheet
    const sheetY = 760;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(56, sheetY, W - 112, H - sheetY - 56, 44);
    ctx.fill();

    // Big bold editorial % + progress bar
    ctx.fillStyle = '#22252A';
    ctx.font = '800 96px system-ui, -apple-system, sans-serif';
    ctx.fillText(`${pct}%`, 108, sheetY + 135);

    ctx.fillStyle = '#5C7668';
    ctx.font = '800 30px system-ui, -apple-system, sans-serif';
    ctx.fillText(pct >= 100 ? '已達成目標' : '穩步累積中', 350, sheetY + 125);

    // Progress Bar
    const barX = 108;
    const barY = sheetY + 175;
    const barW = W - 216;
    ctx.fillStyle = '#E7E5DF';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, 18, 9);
    ctx.fill();
    ctx.fillStyle = '#5C7668';
    ctx.beginPath();
    ctx.roundRect(barX, barY, Math.max(24, (barW * pct) / 100), 18, 9);
    ctx.fill();

    // Dream Name & Subtitle
    ctx.fillStyle = '#22252A';
    ctx.font = '800 50px system-ui, -apple-system, sans-serif';
    ctx.fillText(goal.name, 108, sheetY + 275);

    ctx.fillStyle = '#6E737D';
    ctx.font = '600 30px system-ui, -apple-system, sans-serif';
    ctx.fillText(subtitleLine, 108, sheetY + 332);

    // Divider
    ctx.fillStyle = '#ECEAE3';
    ctx.fillRect(108, sheetY + 382, barW, 2);

    // Footer streak + PairVault Brand Mark
    ctx.fillStyle = '#22252A';
    ctx.font = '800 32px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      saveCount > 0 ? `本月無痛存錢第 ${saveCount} 次` : '每天一點小習慣，把夢想變真實',
      108,
      sheetY + 450
    );
    ctx.fillStyle = '#6E737D';
    ctx.font = '500 26px system-ui, -apple-system, sans-serif';
    ctx.fillText('不用天天記帳的質感理財 · PairVault', 108, sheetY + 494);

    // Geometric emblem
    const bx = W - 196;
    const by = sheetY + 414;
    ctx.fillStyle = '#22252A';
    ctx.beginPath();
    ctx.roundRect(bx, by, 88, 88, 22);
    ctx.fill();
    ctx.strokeStyle = '#FAF9F6';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(bx + 20, by + 46);
    ctx.lineTo(bx + 44, by + 24);
    ctx.lineTo(bx + 68, by + 46);
    ctx.stroke();
    ctx.fillStyle = '#FAF9F6';
    ctx.fillRect(bx + 28, by + 52, 13, 16);
    ctx.fillStyle = '#8FB29E';
    ctx.fillRect(bx + 48, by + 52, 13, 16);

    return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png'));
  };

  const handleDownload = async () => {
    setExporting(true);
    try {
      const blob = await renderCardBlob();
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `質感理財-${goal.name}-${pct}pct.png`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('已下載高畫質成就圖卡，可直接發限動！');
    } finally {
      setExporting(false);
    }
  };

  const handleNativeShare = async () => {
    setExporting(true);
    try {
      const blob = await renderCardBlob();
      if (!blob) return;
      const file = new File([blob], `pairvault-${pct}pct.png`, { type: 'image/png' });
      const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };
      if (nav.share && nav.canShare?.({ files: [file] })) {
        await nav.share({
          title: `我的夢想「${goal.name}」已達成 ${pct}%！`,
          text: `不用天天記帳的質感理財：我的「${goal.name}」進度來到 ${pct}% 了！`,
          files: [file],
        });
      } else {
        await handleDownload();
      }
    } catch {
      // user cancelled
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[75] flex items-end justify-center bg-charcoal-950/60 p-3 backdrop-blur-md sm:items-center sm:p-4 animate-fade-in"
      onClick={() => setSharingGoalId(null)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-sm overflow-y-auto rounded-[30px] border border-mist-200 bg-white p-5 shadow-home-float dark:border-charcoal-700 dark:bg-charcoal-900 animate-slide-up sm:animate-pop"
      >
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-sm font-extrabold text-charcoal-900 dark:text-white">
            <Sparkles className="h-4 w-4 text-sage-600" />
            分享夢想進度卡
          </div>
          <button
            onClick={() => setSharingGoalId(null)}
            className="rounded-full p-1 text-charcoal-500 hover:bg-mist-100 dark:hover:bg-charcoal-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Privacy-first Toggle */}
        <div className="mb-3.5 flex items-center justify-between rounded-2xl border border-mist-200 bg-mist-50 px-3.5 py-2.5 dark:border-charcoal-700 dark:bg-charcoal-800">
          <div className="min-w-0 pr-2">
            <div className="text-xs font-extrabold text-charcoal-900 dark:text-white">
              隱藏真實金額
            </div>
            <div className="text-[11px] text-charcoal-500">只秀進度 %，發限動更安心</div>
          </div>
          <button
            type="button"
            onClick={() => setHideAmount((v) => !v)}
            className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 py-1 text-xs font-extrabold transition ${
              hideAmount
                ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                : 'border border-mist-300 bg-white text-charcoal-700 dark:border-charcoal-600 dark:bg-charcoal-900 dark:text-slate-200'
            }`}
          >
            {hideAmount ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
            {hideAmount ? '已隱藏' : '顯示中'}
          </button>
        </div>

        {/* Live Art-Print Editorial Card Preview */}
        <div className="overflow-hidden rounded-[26px] border border-mist-200 bg-[#F3F1EC] p-3.5 shadow-md">
          <div className="flex items-center justify-between px-1 text-[11px] font-extrabold text-[#22252A]">
            <span>質感理財 · 夢想進度</span>
            <span className="text-[#6E737D] tabular-nums">{dateStamp}</span>
          </div>

          <div className="my-2 flex h-40 items-center justify-center">
            <img
              src={coverSrc}
              alt={goal.name}
              className="h-full w-full object-contain"
            />
          </div>

          <div className="rounded-[20px] bg-white p-4 text-[#22252A] shadow-sm">
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-extrabold leading-none tabular-nums">{pct}%</span>
              <span className="text-xs font-extrabold text-[#5C7668]">
                {pct >= 100 ? '已達成目標' : '穩步累積中'}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E7E5DF]">
              <div className="h-full rounded-full bg-[#5C7668]" style={{ width: `${pct}%` }} />
            </div>
            <div className="mt-3 truncate text-sm font-extrabold">{goal.name}</div>
            <div className="mt-0.5 text-[11px] text-[#6E737D]">{subtitleLine}</div>

            <div className="mt-3 flex items-center justify-between border-t border-[#ECEAE3] pt-3">
              <div className="min-w-0 pr-2">
                <div className="truncate text-[11px] font-extrabold">
                  {saveCount > 0 ? `本月無痛存錢第 ${saveCount} 次` : '每天一點小習慣，把夢想變真實'}
                </div>
                <div className="text-[10px] text-[#6E737D]">PairVault</div>
              </div>
              <BrandMark className="h-7 w-7 shrink-0" />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={exporting}
            onClick={handleDownload}
            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl bg-charcoal-900 py-3 text-xs font-extrabold text-white hover:bg-charcoal-800 disabled:opacity-50 dark:bg-white dark:text-charcoal-900"
          >
            <Download className="h-3.5 w-3.5" /> 下載圖卡
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={handleNativeShare}
            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl border border-mist-200 bg-mist-50 py-3 text-xs font-extrabold text-charcoal-900 hover:bg-white disabled:opacity-50 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
          >
            <Share2 className="h-3.5 w-3.5" /> 直接分享
          </button>
        </div>
      </div>
    </div>
  );
};
