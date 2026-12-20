import React, { useState } from 'react';
import { compressImage } from '../../shared/compressImage';

export function UploadScreen() {
  const [mode, setMode] = useState<'machine' | 'produce'>('machine');
  const [photo, setPhoto] = useState<string | null>(null);
  const [phone, setPhone] = useState('');
  const [rate, setRate] = useState('');
  const [village, setVillage] = useState('');
  const [crop, setCrop] = useState('');
  const [qty, setQty] = useState('');
  const [price, setPrice] = useState('');
  const [submitDisabled, setSubmitDisabled] = useState(true);

  const handlePhotoChange = (e: any) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const reader = new FileReader();
      reader.onload = (ev) => setPhoto(ev.target.result);
      reader.readAsDataURL(file);
    };
    img.src = URL.createObjectURL(file);
  };

  const compress = async () => {
    if (!photo) return;
    // compressImage returns a File; here we just store the data URL for now
    await compressImage(new File([dataUriToBlob(photo)], 'photo.jpg', { type: 'image/jpeg' }), 800, 0.7);
  };

  const dataUriToBlob = (data: string) => {
    const [meta, b64] = data.split(',');
    const buffer = atob(b64.split(',')[1]);
    return Uint8Array.from(buffer);
  };

  const canSubmit = photo && phone && (mode === 'machine' ? (rate && village) : (crop && qty && price && village));

  return (
    <div style={{ padding: 20, minHeight: '100vh', backgroundColor: '#F8FAF8' }}>
      <div style={{ display: 'flex', gap: '8px', marginBottom: 16 }}>
        <button onClick={() => setMode('machine')} style={{ padding: '10px 16px', borderRadius: '8px', backgroundColor: mode === 'machine' ? '#E3F2FD' : '#fff', border: '1px solid #42A5F5', color: mode === 'machine' ? '#0D47A1' : '#1E293B' }}>मशीन किराए पर दें</button>
        <button onClick={() => setMode('produce')} style={{ padding: '10px 16px', borderRadius: '8px', backgroundColor: mode === 'produce' ? '#E8F5E9' : '#fff', border: '1px solid #66BB6A', color: mode === 'produce' ? '#1B5E20' : '#1E293B' }}>अपनी फसल बेचें</button>
      </div>

      <input type="file" accept="image/*" capture="environment" required disabled={!photo} onChange={handlePhotoChange} />
      {photo && (
        <div style={{ marginTop: 8 }}>
          <img src={photo} alt="preview" style={{ maxWidth: 200 }} />
          <button onClick={() => setPhoto(null)} style={{ marginLeft: 8, padding: '8px 12px' }}>बदलें</button>
        </div>
      )}

      <div style={{ marginTop: 16 }}>
        <input placeholder="10-digit phone" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} />
        <div style={{ display: 'flex', gap: '8px' }}>
          <input placeholder="rate (₹/घंटा)" value={rate} onChange={(e) => setRate(e.target.value)} />
          <select value="घंटा" onChange={() => {}}><option>घंटा</option><option>बीघा</option></select>
        </div>
        <input placeholder="village" value={village} onChange={(e) => setVillage(e.target.value)} />
        <div style={{ display: 'flex', gap: '8px' }}>
          <input placeholder="crop (धान)" value={crop} onChange={(e) => setCrop(e.target.value)} />
          <input placeholder="qty" value={qty} onChange={(e) => setQty(e.target.value)} />
          <input placeholder="price" value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
      </div>

      <button disabled={!canSubmit} onClick={() => alert('submit')} style={{ marginTop: 16, padding: '10px 20px', opacity: canSubmit ? 1 : 0.5 }}>Submit</button>
    </div>
  );
}
