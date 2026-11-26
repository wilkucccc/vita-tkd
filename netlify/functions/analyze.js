// Netlify Function: meneruskan foto fundus ke API Anthropic.
// Kunci API dibaca dari environment variable ANTHROPIC_API_KEY (tidak pernah dikirim ke browser).
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return json(405, {error: 'Method not allowed'});
  }
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return json(500, {error: 'ANTHROPIC_API_KEY belum diatur di Netlify'});

  let body;
  try { body = JSON.parse(event.body || '{}'); }
  catch { return json(400, {error: 'Format permintaan tidak valid'}); }
  if (!body.image) return json(400, {error: 'Foto belum dikirim'});

  const model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';
  const prompt = 'Anda membantu skrining retinopati diabetik untuk tenaga kesehatan Puskesmas. ' +
    'Lihat foto fundus ini dan tentukan tingkat ICDR: Normal, Ringan, Sedang, atau Berat. ' +
    'Balas HANYA dengan JSON tanpa markdown, format: ' +
    '{"grade":"Normal|Ringan|Sedang|Berat|Tidak layak","keterangan":"satu kalimat Bahasa Indonesia","keyakinan":0.00}. ' +
    'Jika foto bukan citra fundus atau tidak layak dinilai, gunakan grade "Tidak layak".';

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model,
        max_tokens: 300,
        messages: [{
          role: 'user',
          content: [
            {type: 'image', source: {type: 'base64', media_type: body.mime || 'image/jpeg', data: body.image}},
            {type: 'text', text: prompt}
          ]
        }]
      })
    });
    const data = await r.json();
    if (!r.ok) return json(502, {error: (data.error && data.error.message) || 'Gagal memanggil AI'});

    const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
    const hasil = JSON.parse(text.replace(/```json|```/g, '').trim());
    return json(200, hasil);
  } catch (err) {
    return json(500, {error: 'Terjadi kesalahan di server: ' + err.message});
  }
};

function json(status, obj){
  return {statusCode: status, headers: {'content-type': 'application/json'}, body: JSON.stringify(obj)};
}
