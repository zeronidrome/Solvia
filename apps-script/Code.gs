function doPost(e) {
  try {
    const params = e && e.parameter ? e.parameter : {};
    const product = requiredParam(params, 'product', 20);
    const applicantName = requiredParam(params, 'applicantName', 120);
    const applicantEmail = requiredParam(params, 'applicantEmail', 254);
    const amountText = requiredParam(params, 'amount', 20);
    const amount = Number(amountText);

    if (!/^\d+$/.test(amountText) || !Number.isSafeInteger(amount) || amount <= 0) {
      throw new Error('Nominal pengajuan tidak valid.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(applicantEmail)) {
      throw new Error('Alamat email pemohon tidak valid.');
    }
    if (product !== 'Giro' && product !== 'Deposito') {
      throw new Error('Jenis produk tidak didukung.');
    }

    const businessName = product === 'Giro'
      ? requiredParam(params, 'businessName', 120)
      : '';
    const tenorMonths = product === 'Deposito'
      ? Number(requiredParam(params, 'tenorMonths', 3))
      : 0;

    if (product === 'Giro' && amount < 5000000) {
      throw new Error('Setoran awal Giro minimal Rp 5.000.000.');
    }
    if (product === 'Deposito' && (amount < 1000000 || [1, 3, 6, 12].indexOf(tenorMonths) < 0)) {
      throw new Error('Nominal atau tenor Deposito tidak valid.');
    }

    consumeDailyQuota();

    const form = FormApp.create(
      'Pengajuan ' + product + ' Solvia - ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm')
    );
    form.setDescription('Formulir pengajuan ' + product + ' Solvia. Periksa data yang telah terisi sebelum mengirim respons.');

    let response = form.createResponse();
    response = addPrefilledText(form, response, 'Nama Pemohon', applicantName);
    response = addPrefilledText(form, response, 'Email Pemohon', applicantEmail);
    if (product === 'Giro') {
      response = addPrefilledText(form, response, 'Nama Usaha / Perusahaan', businessName);
    }
    response = addPrefilledText(
      form,
      response,
      product === 'Giro' ? 'Setoran Awal (Rp)' : 'Setoran Deposito (Rp)',
      amount.toLocaleString('id-ID')
    );
    if (product === 'Deposito') {
      response = addPrefilledText(form, response, 'Tenor Deposito (bulan)', String(tenorMonths));
    }

    const prefilledUrl = response.toPrefilledUrl();
    return HtmlService.createHtmlOutput(
      '<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<title>Google Form Solvia</title></head><body style="font:16px Arial,sans-serif;max-width:640px;margin:48px auto;padding:0 20px;color:#123">' +
      '<h1>Google Form berhasil dibuat</h1>' +
      '<p>Periksa data pengajuan ' + escapeHtml(product) + ' yang sudah terisi, lalu kirim formulirnya.</p>' +
      '<p><a href="' + escapeHtml(prefilledUrl) + '" style="display:inline-block;background:#064e3b;color:white;padding:14px 20px;border-radius:8px;text-decoration:none">Buka Google Form</a></p>' +
      '</body></html>'
    ).setTitle('Google Form Solvia');
  } catch (error) {
    const message = error && error.message ? error.message : 'Terjadi kesalahan saat membuat Google Form.';
    return HtmlService.createHtmlOutput(
      '<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<title>Google Form gagal dibuat</title></head><body style="font:16px Arial,sans-serif;max-width:640px;margin:48px auto;padding:0 20px;color:#123">' +
      '<h1>Google Form gagal dibuat</h1><p>' + escapeHtml(message) + '</p>' +
      '<p>Kembali ke Solvia dan coba lagi. Pastikan deployment Apps Script sudah benar.</p>' +
      '</body></html>'
    ).setTitle('Google Form gagal dibuat');
  }
}

function requiredParam(params, key, maxLength) {
  const value = String(params[key] || '').trim();
  if (!value || value.length > maxLength) {
    throw new Error('Data ' + key + ' wajib diisi dan harus kurang dari ' + maxLength + ' karakter.');
  }
  return value;
}

function addPrefilledText(form, response, title, value) {
  const item = form.addTextItem().setTitle(title).setRequired(true);
  return response.withItemResponse(item.createResponse(String(value)));
}

function consumeDailyQuota() {
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const properties = PropertiesService.getScriptProperties();
    const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
    const storedDate = properties.getProperty('createdFormsDate');
    const count = storedDate === today
      ? Number(properties.getProperty('createdFormsCount') || '0')
      : 0;
    if (count >= 20) {
      throw new Error('Batas pembuatan Google Form harian telah tercapai.');
    }
    properties.setProperty('createdFormsDate', today);
    properties.setProperty('createdFormsCount', String(count + 1));
  } finally {
    lock.releaseLock();
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, function (character) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[character];
  });
}
