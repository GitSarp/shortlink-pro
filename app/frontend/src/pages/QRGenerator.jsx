import { useState } from 'react';
import axios from 'axios';

export default function QRGenerator() {
  const [url, setUrl] = useState('');
  const [size, setSize] = useState(300);
  const [color, setColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [qrCode, setQrCode] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post('/api/qr/generate-base64', {
        url,
        size,
        color,
        bgColor
      });
      setQrCode(response.data.data);
    } catch (error) {
      alert('二维码生成失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!qrCode) return;
    const link = document.createElement('a');
    link.href = qrCode;
    link.download = 'qrcode.png';
    link.click();
  };

  return (
    <div className="qr-page">
      <h2>二维码生成器</h2>

      <div className="qr-container">
        <form onSubmit={handleGenerate} className="qr-form">
          <div className="form-group">
            <label>URL</label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>尺寸（像素）</label>
              <input
                type="number"
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                min="100"
                max="1000"
              />
            </div>
            <div className="form-group">
              <label>颜色</label>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>背景色</label>
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? '生成中...' : '生成二维码'}
          </button>
        </form>

        {qrCode && (
          <div className="qr-result">
            <img src={qrCode} alt="QR Code" />
            <button onClick={handleDownload} className="btn-secondary">
              下载 PNG
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
