// No se activan enlaces externos sin un valor confirmado.
export const config = {
  whatsapp: '51971869708',
  correo: '',
  instagram: '', // URL completa del perfil
  linkedinFundador: '', // URL completa del perfil personal
  testimonios: [], // Ejemplo de estructura por opinión autorizada {autor: '...', es: '...', en: '...'}
};

export const whatsapp = (message) =>
  'https://wa.me/' + config.whatsapp + '?text=' + encodeURIComponent(message);
