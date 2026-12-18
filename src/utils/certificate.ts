import { AxisScoreSummary } from './storage';

export interface CertificateData {
  studentName: string;
  score: number;
  axes: AxisScoreSummary | null;
  completedCount: number;
  dateStr: string;
}

export function renderCertificateToCanvas(
  canvas: HTMLCanvasElement,
  data: CertificateData
): void {
  const width = 1600;
  const height = 1131;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background Ivory Manuscript Paper
  ctx.fillStyle = '#FAF7EF';
  ctx.fillRect(0, 0, width, height);

  // Subtle corner radial tint
  const grad = ctx.createRadialGradient(width / 2, height / 2, 120, width / 2, height / 2, 900);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
  grad.addColorStop(1, 'rgba(229, 154, 43, 0.08)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Outer Dark Forest-Slate Frame
  ctx.strokeStyle = '#192326';
  ctx.lineWidth = 10;
  ctx.strokeRect(42, 42, width - 84, height - 84);

  // Inner Gold-Brass Border
  ctx.strokeStyle = '#C98322';
  ctx.lineWidth = 3;
  ctx.strokeRect(62, 62, width - 124, height - 124);

  // Fine Inner Hairline
  ctx.strokeStyle = 'rgba(25, 35, 38, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(74, 74, width - 148, height - 148);

  // Corner Lontar Diamond Ornaments
  const corners = [
    [62, 62],
    [width - 62, 62],
    [62, height - 62],
    [width - 62, height - 62],
  ];
  corners.forEach(([cx, cy]) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#C98322';
    ctx.fillRect(-10, -10, 20, 20);
    ctx.fillStyle = '#192326';
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
  });

  // Top Sundanese Calligraphy Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#C98322';
  ctx.font = '600 34px "Noto Sans Sundanese", sans-serif';
  ctx.fillText('ᮞᮨᮁᮒᮤᮖᮤᮊᮒ᮪ · ᮛᮊᮤᮒ᮪ ᮃᮊ᮪ᮞᮛ', width / 2, 165);

  // Main Title
  ctx.fillStyle = '#192326';
  ctx.font = '700 58px "Fraunces", Georgia, serif';
  ctx.fillText('SERTIFIKAT KOMPETENSI', width / 2, 245);

  ctx.fillStyle = '#4B5558';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('ORTOGRAFI & PERAKITAN SUKU KATA AKSARA SUNDA BAKU', width / 2, 290);

  // Divider line
  ctx.strokeStyle = '#C98322';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 220, 326);
  ctx.lineTo(width / 2 + 220, 326);
  ctx.stroke();

  // Presented To
  ctx.fillStyle = '#5B6467';
  ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Diberikan dengan bangga kepada:', width / 2, 395);

  // Student Name
  const safeName = data.studentName.trim() || 'Peserta Rakit Aksara';
  ctx.fillStyle = '#121618';
  ctx.font = '700 66px "Fraunces", Georgia, serif';
  ctx.fillText(safeName, width / 2, 482);

  // Underline beneath name
  const nameWidth = Math.min(820, Math.max(360, ctx.measureText(safeName).width + 80));
  ctx.strokeStyle = 'rgba(25, 35, 38, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - nameWidth / 2, 506);
  ctx.lineTo(width / 2 + nameWidth / 2, 506);
  ctx.stroke();

  // Achievement Description
  ctx.fillStyle = '#2F383B';
  ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'Telah berhasil menyelesaikan asesmen perakitan kosa kata Aksara Sunda',
    width / 2,
    575
  );
  ctx.fillText(
    '(Aksara Swara, Aksara Ngalagena, dan Rarangkén 4 Soket Magnetis)',
    width / 2,
    612
  );

  // Score Summary Box
  const boxX = 270;
  const boxY = 665;
  const boxW = width - 540;
  const boxH = 165;

  ctx.fillStyle = '#F2EDE1';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = '#C98322';
  ctx.lineWidth = 2;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  // Score Highlight Left
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5B6467';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SKOR AKHIR ASESMEN', boxX + 210, boxY + 52);

  ctx.fillStyle = '#0F5132';
  ctx.font = '700 62px "JetBrains Mono", monospace';
  ctx.fillText(`${data.score}/100`, boxX + 210, boxY + 124);

  // Vertical Separator
  ctx.strokeStyle = 'rgba(25, 35, 38, 0.15)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(boxX + 420, boxY + 26);
  ctx.lineTo(boxX + 420, boxY + boxH - 26);
  ctx.stroke();

  // Right Metrics
  ctx.textAlign = 'left';
  ctx.fillStyle = '#192326';
  ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
  if (data.axes) {
    ctx.fillText(`Ketepatan Fonetik (40%): ${data.axes.phonetic}%`, boxX + 465, boxY + 56);
    ctx.fillText(`Struktur Aksara (35%): ${data.axes.structure}%`, boxX + 465, boxY + 94);
    ctx.fillText(`Efisiensi Soket (25%): ${data.axes.efficiency}%`, boxX + 465, boxY + 132);
  } else {
    ctx.fillText(`Kosa Kata Dikuasai: ${data.completedCount} kata`, boxX + 465, boxY + 68);
    ctx.fillText(`Status Kelulusan: Lulus (> 70 Poin)`, boxX + 465, boxY + 112);
  }

  // Footer: Date & Seal
  ctx.textAlign = 'left';
  ctx.fillStyle = '#5B6467';
  ctx.font = '500 19px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Tanggal Terbit', 160, 945);
  ctx.fillStyle = '#192326';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(data.dateStr, 160, 980);

  // Center Gold Seal
  ctx.save();
  ctx.translate(width / 2, 955);
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.fillStyle = '#0F5132';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#C98322';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FAF7EF';
  ctx.font = '700 24px "Noto Sans Sundanese", sans-serif';
  ctx.fillText('ᮜᮥᮜᮥᮞ᮪', 0, 2);
  ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('TERVERIFIKASI', 0, 24);
  ctx.restore();

  // Right Signatory
  ctx.textAlign = 'right';
  ctx.fillStyle = '#5B6467';
  ctx.font = '500 19px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Program Pembelajaran', width - 160, 945);
  ctx.fillStyle = '#192326';
  ctx.font = '700 22px "Fraunces", Georgia, serif';
  ctx.fillText('Rakit Aksara: Kosa Kata Sunda', width - 160, 980);
}

export function downloadCertificatePng(data: CertificateData): void {
  const canvas = document.createElement('canvas');
  renderCertificateToCanvas(canvas, data);

  const safeFileSlug = (data.studentName.trim() || 'Siswa')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

  const filename = `Sertifikat_Rakit_Aksara_${safeFileSlug || 'siswa'}.png`;

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
}
