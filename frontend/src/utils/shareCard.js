// Lazy-load html2canvas to keep initial bundle small
let _html2canvas = null;
async function getHtml2Canvas() {
  if (!_html2canvas) {
    _html2canvas = (await import('html2canvas')).default;
  }
  return _html2canvas;
}

/**
 * Generate a share card image from the verdict section of the result card.
 * Creates a styled card optimized for WhatsApp sharing.
 */
export async function generateShareCard(product, verdict, overall) {
  const COLORS = {
    green: { bg: '#f0fdf4', accent: '#16a34a', text: '#166534' },
    amber: { bg: '#fffbeb', accent: '#d97706', text: '#92400e' },
    red:   { bg: '#fef2f2', accent: '#dc2626', text: '#991b1b' },
  };

  const color = COLORS[overall];
  const ratingLabel = overall === 'green' ? 'Good choice' : overall === 'amber' ? 'Moderate' : 'Caution';

  // Create off-screen card element
  const card = document.createElement('div');
  card.style.cssText = `
    position: fixed; left: -9999px; top: 0;
    width: 540px; padding: 40px;
    background: white; font-family: system-ui, -apple-system, sans-serif;
  `;

  card.innerHTML = `
    <div style="margin-bottom: 24px; display: flex; align-items: center; gap: 10px;">
      <div style="width: 32px; height: 32px; background: #16a34a; border-radius: 8px; display: flex; align-items: center; justify-content: center;">
        <span style="color: white; font-size: 16px; font-weight: bold;">C</span>
      </div>
      <span style="font-size: 16px; font-weight: 700; color: #111827;">ClearLabel</span>
    </div>

    <div style="margin-bottom: 20px;">
      <p style="font-size: 22px; font-weight: 700; color: #111827; margin: 0 0 4px;">${product.name}</p>
      <p style="font-size: 14px; color: #6b7280; margin: 0;">${product.brand} · ${product.category.replace(/_/g, ' ')}</p>
    </div>

    <div style="background: ${color.bg}; border: 1px solid ${color.accent}33; border-radius: 12px; padding: 20px; margin-bottom: 20px;">
      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
        <div style="width: 10px; height: 10px; border-radius: 50%; background: ${color.accent};"></div>
        <span style="font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: ${color.text};">${ratingLabel}</span>
      </div>
      <p style="font-size: 15px; font-weight: 600; color: ${color.text}; margin: 0 0 6px;">${verdict.summary}</p>
      <p style="font-size: 13px; color: #4b5563; margin: 0;">${verdict.detail}</p>
    </div>

    <div style="text-align: center; padding-top: 8px; border-top: 1px solid #e5e7eb;">
      <p style="font-size: 13px; color: #9ca3af; margin: 12px 0 0;">
        Try ClearLabel — <span style="color: #16a34a; font-weight: 600;">clearlabel.in</span>
      </p>
    </div>
  `;

  document.body.appendChild(card);

  try {
    const html2canvas = await getHtml2Canvas();
    const canvas = await html2canvas(card, {
      scale: 2,
      backgroundColor: '#ffffff',
      logging: false,
    });

    document.body.removeChild(card);

    // Convert to blob for sharing
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve({ blob, dataUrl: canvas.toDataURL('image/png') });
      }, 'image/png');
    });
  } catch (err) {
    document.body.removeChild(card);
    throw err;
  }
}

/**
 * Share the card via Web Share API or fallback to download.
 */
export async function shareOrDownload(product, verdict, overall) {
  const { blob, dataUrl } = await generateShareCard(product, verdict, overall);

  // Try native share (mobile)
  if (navigator.share && navigator.canShare) {
    const file = new File([blob], `clearlabel-${product.name.replace(/\s+/g, '-').toLowerCase()}.png`, {
      type: 'image/png',
    });

    const shareData = { files: [file] };

    if (navigator.canShare(shareData)) {
      try {
        await navigator.share({
          ...shareData,
          title: `ClearLabel: ${product.name}`,
          text: `${verdict.summary} — Check it on ClearLabel`,
        });
        return 'shared';
      } catch (err) {
        if (err.name === 'AbortError') return 'cancelled';
      }
    }
  }

  // Fallback: download the image
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `clearlabel-${product.name.replace(/\s+/g, '-').toLowerCase()}.png`;
  link.click();
  return 'downloaded';
}
