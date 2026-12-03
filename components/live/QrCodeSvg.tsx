'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export default function QrCodeSvg({
  value,
  size = 156,
  className = '',
}: {
  value: string;
  size?: number;
  className?: string;
}) {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#1f1b16', light: '#ffffff' },
    })
      .then(url => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        className={className}
        style={{
          width: size,
          height: size,
          background: '#f5f3ee',
          borderRadius: 10,
          display: 'grid',
          placeItems: 'center',
          fontSize: 11,
          color: '#7a7267',
        }}
      >
        QR…
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={dataUrl}
      alt={`QR code for ${value}`}
      width={size}
      height={size}
      className={className}
      style={{ width: size, height: size, borderRadius: 10, display: 'block' }}
    />
  );
}

export async function generateQrDataUrl(value: string, width = 512): Promise<string> {
  return QRCode.toDataURL(value, {
    width,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: { dark: '#1f1b16', light: '#ffffff' },
  });
}
