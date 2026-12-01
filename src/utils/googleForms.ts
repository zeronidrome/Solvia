export type GoogleFormProduct = 'Giro' | 'Deposito';

const GOOGLE_FORM_URLS: Record<GoogleFormProduct, string> = {
  Giro: 'https://forms.gle/m8g3xetBsj4wi3B87',
  Deposito: 'https://forms.gle/CtUzBaGXH6HS4j7t5',
};

export function openGoogleRegistrationForm(product: GoogleFormProduct): boolean {
  const formWindow = window.open(GOOGLE_FORM_URLS[product], '_blank');
  if (!formWindow) return false;

  formWindow.opener = null;
  return true;
}
