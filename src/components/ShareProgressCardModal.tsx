import React, { useState } from 'react';
import { Download, Eye, EyeOff, Share2, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getGoalEtaLabel } from '../utils/financeEngine';
import { BrandMark } from './BrandMark';

/**
 * Magazine-Style Shareable Achievement Progress Card (1080x1350 PNG Canvas Export)
 * Privacy-first by default: hides exact dollar amounts and shows clean % + monthly save streak!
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
  const coverSrc = goal.coverImage || './goal-tokyo.jpg';
  const dateStamp = new Date().toISOString().slice(0, 7).replace('-', '.');

  const subtitleLine = hideAmount
    ? pct >= 100
      ? '🎉 夢想 100% 達成！把生活過成喜歡的樣子'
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

    // Background stone-white editorial canvas
    ctx.fillStyle = '#FAF9F6';
    ctx.fillRect(0, 0, W, H);

    // Top Photo Area (72% height)
    const photoH = 980;
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = 'anonymous';
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = coverSrc;
      });
      const scale = Math.max(W / img.width, photoH / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, photoH);
      ctx.clip();
      ctx.drawImage(img, (W - dw) / 2, (photoH - dh) / 2, dw, dh);
      ctx.restore();
    } catch {
      ctx.fillStyle = '#4D5954';
      ctx.fillRect(0, 0, W, photoH);
    }

    // Soft dusk editorial scrim
    const grad = ctx.createLinearGradient(0, 0, 0, photoH);
    grad.addColorStop(0, 'rgba(34, 37, 42, 0.35)');
    grad.addColorStop(0.5, 'rgba(34, 37, 42, 0.22)');
    grad.addColorStop(1, 'rgba(34, 37, 42, 0.82)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, photoH);

    // Top labels
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.font = 'bold 30px system-ui, -apple-system, sans-serif';
    ctx.fillText('質感理財 · 夢想進度', 68, 92);
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fillText(dateStamp, W - 68, 92);
    ctx.textAlign = 'left';

    // Center Circular Progress Ring
    const cx = W / 2;
    const cy = photoH * 0.48;
    const radius = 155;

    ctx.beginPath();
    ctx.arc(cx, cy, radius + 24, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(34, 37, 42, 0.48)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 18;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * pct) / 100);
    ctx.strokeStyle = pct >= 100 ? '#A7F3D0' : '#FAF9F6';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 84px system-ui, -apple-system, sans-serif';
    ctx.fillText(`${pct}%`, cx, cy + 20);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.font = '600 28px system-ui, -apple-system, sans-serif';
    ctx.fillText(pct >= 100 ? '已達成' : '穩步前進中', cx, cy + 68);

    // Dream Title + Subtitle at bottom of photo
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 56px system-ui, -apple-system, sans-serif';
    ctx.fillText(goal.name, 68, photoH - 115);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = '600 32px system-ui, -apple-system, sans-serif';
    ctx.fillText(subtitleLine, 68, photoH - 58);

    // Bottom Magazine Footer Strip
    ctx.fillStyle = '#22252A';
    ctx.font = '800 38px system-ui, -apple-system, sans-serif';
    ctx.fillText(
      saveCount > 0 ? `🌱 本月無痛存錢第 ${saveCount} 次` : '🌱 每天一點小習慣，把夢想變真實',
      68,
      photoH + 145
    );

    ctx.fillStyle = '#6E737D';
    ctx.font = '500 30px system-ui, -apple-system, sans-serif';
    ctx.fillText('不用天天記帳的質感理財 · PairVault', 68, photoH + 205);

    // Minimal geometric roof emblem at bottom right
    const bx = W - 160;
    const by = photoH + 115;
    ctx.fillStyle = '#22252A';
    ctx.beginPath();
    ctx.roundRect(bx, by, 96, 96, 24);
    ctx.fill();
    ctx.strokeStyle = '#FAF9F6';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(bx + 22, by + 50);
    ctx.lineTo(bx + 48, by + 26);
    ctx.lineTo(bx + 74, by + 50);
    ctx.stroke();
    ctx.fillStyle = '#FAF9F6';
    ctx.fillRect(bx + 30, by + 56, 14, 18);
    ctx.fillStyle = '#8FB29E';
    ctx.fillRect(bx + 52, by + 56, 14, 18);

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
      showToast('✨ 已下載高畫質成就圖卡，可直接發限動！');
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
      const nav = navigator as Navigator & {
        canShare?: (data: ShareData) => boolean;
      };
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
      // user cancelled native share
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

        {/* Live Magazine Card Preview */}
        <div className="overflow-hidden rounded-[26px] border border-mist-200 bg-[#FAF9F6] shadow-md">
          <div className="relative flex h-60 flex-col justify-between overflow-hidden bg-charcoal-800 p-5 text-white">
            <img
              src={coverSrc}
              alt={goal.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/80 via-charcoal-950/20 to-charcoal-950/35" />

            <div className="relative z-10 flex items-center justify-between text-[11px] font-bold">
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 backdrop-blur">
                質感理財 · 夢想進度
              </span>
              <span className="text-white/90 tabular-nums">{dateStamp}</span>
            </div>

            <div className="relative z-10 flex items-center justify-center">
              <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full border-[5px] border-white/85 bg-charcoal-950/50 backdrop-blur">
                <span className="text-2xl font-extrabold leading-none tabular-nums">{pct}%</span>
                <span className="mt-1 text-[10px] text-white/85">
                  {pct >= 100 ? '已達成' : '前進中'}
                </span>
              </div>
            </div>

            <div className="relative z-10">
              <div className="truncate text-base font-extrabold tracking-tight">{goal.name}</div>
              <div className="mt-0.5 text-[11px] text-white/90">{subtitleLine}</div>
            </div>
          </div>

          <div className="flex items-center justify-between px-4 py-3.5 text-charcoal-900">
            <div className="min-w-0 pr-2">
              <div className="truncate text-xs font-extrabold">
                {saveCount > 0 ? `🌱 本月無痛存錢第 ${saveCount} 次` : '🌱 每天一點小習慣，把夢想變真實'}
              </div>
              <div className="mt-0.5 text-[10px] text-charcoal-500">
                不用天天記帳的質感理財 · PairVault
              </div>
            </div>
            <BrandMark className="h-8 w-8 shrink-0" />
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
