/* Cloudflare Pages Function cho /api/feedback
 * Gửi góp ý về email Admin cấu hình qua biến môi trường:
 * - ADMIN_EMAIL: địa chỉ email nhận góp ý (bắt buộc ở server)
 * - RESEND_API_KEY: API key Resend (https://resend.com) + tùy chọn FEEDBACK_FROM_EMAIL
 * - hoặc FEEDBACK_WEBHOOK_URL: webhook tiếp nhận góp ý (Google Apps Script / n8n / Make / Formspree)
 */
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store'
    }
  });

const isValidEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || '').trim());
const isValidPhone = s => /^(?:\+?84|0)(?:2\d{8,9}|[35789]\d{8})$/.test(String(s || '').replace(/[\s.\-()]/g, ''));
const isValidContact = s => {
  const v = String(s || '').trim();
  return !v || isValidEmail(v) || isValidPhone(v);
};

export async function onRequestGet({ env }) {
  const adminEmail = String((env && env.ADMIN_EMAIL) || '').trim();
  const hasDelivery = Boolean(
    (adminEmail && isValidEmail(adminEmail) && env.RESEND_API_KEY) ||
    (env && env.FEEDBACK_WEBHOOK_URL)
  );
  return json({ configured: hasDelivery });
}

export async function onRequestPost({ request, env }) {
  try {
    const b = await request.json();
    if (!b || typeof b !== 'object') {
      return json({ error: 'Dữ liệu gửi lên không hợp lệ.' }, 400);
    }

    // Honeypot chống bot spam
    if (typeof b.website === 'string' && b.website.trim().length > 0) {
      return json({ ok: true, deliveredBy: 'filtered', message: 'Đã ghi nhận góp ý.' }, 201);
    }

    const name = typeof b.name === 'string' ? b.name.trim().slice(0, 80) : '';
    const org = typeof b.org === 'string' ? b.org.trim().slice(0, 120) : '';
    const contact = typeof b.contact === 'string' ? b.contact.trim().slice(0, 120) : '';
    const page = typeof b.page === 'string' ? b.page.trim().slice(0, 80) : '';
    const message = typeof b.message === 'string' ? b.message.trim().slice(0, 2000) : '';

    if (!isValidContact(contact)) {
      return json({ error: 'Email hoặc số điện thoại liên hệ không hợp lệ. Vui lòng nhập đúng định dạng email hoặc SĐT Việt Nam (hoặc để trống).' }, 400);
    }

    if (message.length < 10) {
      return json({ error: 'Nội dung góp ý cần có ít nhất 10 ký tự.' }, 400);
    }

    // Kiểm tra trùng lặp nhanh nếu có KV
    const fp = `${name}|${message.slice(0, 160)}`.toLowerCase();
    if (env && env.REVIEWS_KV) {
      const lastFp = await env.REVIEWS_KV.get('feedback_last_fp');
      if (lastFp && lastFp === fp) {
        return json({ error: 'Nội dung góp ý này vừa được gửi trước đó. Vui lòng đợi ít phút trước khi gửi lại.' }, 429);
      }
    }

    const adminEmail = String((env && env.ADMIN_EMAIL) || '').trim();
    const resendKey = String((env && env.RESEND_API_KEY) || '').trim();
    const fromEmail = String((env && env.FEEDBACK_FROM_EMAIL) || 'Van Thu So <onboarding@resend.dev>').trim();
    const webhookUrl = String((env && env.FEEDBACK_WEBHOOK_URL) || '').trim();

    const record = {
      id: `fb-${Date.now()}`,
      name: name || 'Ẩn danh',
      org,
      contact,
      page: page || 'Trang chủ',
      message,
      ts: Date.now()
    };

    let deliveredBy = 'saved';
    const subject = `[Văn thư số ĐN] Góp ý mới${org ? ' từ ' + org : ''}`;
    const bodyText = [
      'Góp ý mới từ hệ thống Văn thư số:',
      `- Thời gian: ${new Date(record.ts).toISOString()}`,
      `- Người gửi: ${record.name}`,
      org ? `- Đơn vị: ${org}` : '',
      contact ? `- Liên hệ: ${contact}` : '',
      `- Mục đang dùng: ${record.page}`,
      '',
      'Nội dung góp ý:',
      message
    ].filter(Boolean).join('\n');

    if (resendKey && adminEmail && isValidEmail(adminEmail)) {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendKey}`
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [adminEmail],
          subject,
          text: bodyText,
          ...(isValidEmail(contact) ? { reply_to: contact } : {})
        })
      });
      if (!resp.ok) {
        const errTxt = await resp.text().catch(() => '');
        return json({ error: `Không gửi được email tới quản trị viên (${resp.status}). ${errTxt.slice(0, 120)}` }, 502);
      }
      deliveredBy = 'email';
    } else if (webhookUrl && /^https:\/\//i.test(webhookUrl)) {
      const resp = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...record, toEmail: adminEmail || undefined, subject, text: bodyText })
      });
      if (!resp.ok) {
        return json({ error: `Không gửi được góp ý qua cổng tiếp nhận (${resp.status}).` }, 502);
      }
      deliveredBy = 'webhook';
    }

    if (env && env.REVIEWS_KV) {
      await env.REVIEWS_KV.put('feedback_last_fp', fp, { expirationTtl: 120 });
      const raw = await env.REVIEWS_KV.get('feedback_list');
      const arr = raw ? JSON.parse(raw) : [];
      const next = Array.isArray(arr) ? arr : [];
      next.unshift(record);
      if (next.length > 200) next.length = 200;
      await env.REVIEWS_KV.put('feedback_list', JSON.stringify(next));
    }

    return json({
      ok: true,
      deliveredBy,
      message: deliveredBy === 'saved'
        ? 'Đã ghi nhận góp ý trên hệ thống (chưa cấu hình biến môi trường email Admin để chuyển tiếp tự động).'
        : 'Đã gửi góp ý đến email quản trị viên thành công!'
    }, 201);
  } catch {
    return json({ error: 'Không thể xử lý góp ý lúc này.' }, 400);
  }
}
