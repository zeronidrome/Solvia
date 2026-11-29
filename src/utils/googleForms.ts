export type GoogleFormRegistration = {
  product: 'Giro' | 'Deposito';
  applicantName: string;
  applicantEmail: string;
  amount: number;
  businessName?: string;
  tenorMonths?: number;
};

type GoogleFormResult = { ok: true } | { ok: false; message: string };

function getAppsScriptUrl(): string | null {
  const configuredUrl = import.meta.env.VITE_GOOGLE_APPS_SCRIPT_URL?.trim();
  if (!configuredUrl) return null;

  try {
    const url = new URL(configuredUrl);
    if (
      url.protocol === 'https:' &&
      url.hostname === 'script.google.com' &&
      /^\/macros\/s\/[^/]+\/exec$/.test(url.pathname)
    ) {
      return url.toString();
    }
  } catch {
    return null;
  }

  return null;
}

export function openGoogleRegistrationForm(
  registration: GoogleFormRegistration
): GoogleFormResult {
  const endpoint = getAppsScriptUrl();
  if (!endpoint) {
    return {
      ok: false,
      message: 'Integrasi Google Form belum dikonfigurasi. Isi VITE_GOOGLE_APPS_SCRIPT_URL terlebih dahulu.',
    };
  }

  const targetName = `solvia-google-form-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const popup = window.open('', targetName);
  if (!popup) {
    return {
      ok: false,
      message: 'Izinkan pop-up untuk membuka Google Form, lalu coba lagi.',
    };
  }

  const form = document.createElement('form');
  form.method = 'POST';
  form.action = endpoint;
  form.target = targetName;
  form.hidden = true;

  const values: Record<string, string> = {
    product: registration.product,
    applicantName: registration.applicantName,
    applicantEmail: registration.applicantEmail,
    amount: String(registration.amount),
  };
  if (registration.businessName) values.businessName = registration.businessName;
  if (registration.tenorMonths) values.tenorMonths = String(registration.tenorMonths);

  Object.entries(values).forEach(([name, value]) => {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = name;
    input.value = value;
    form.append(input);
  });

  document.body.append(form);
  form.submit();
  form.remove();
  return { ok: true };
}
