import { createContext, useContext } from 'react'

export const languages = { fr: 'Français', en: 'English', ar: 'العربية' }

const fr = {
  demo: "Site de démonstration : ce n'est pas un vrai commerce. N'entrez pas de vraies informations.",
  openNow: 'Ouvert jusqu’à {time}', closedNow: 'Fermé. Réservez pour plus tard',
  language: 'Langue', orderNow: 'Commander maintenant', menu: 'La carte', currency: 'DH',
  add: 'Ajouter {name}', remove: 'Retirer un {name}', inCart: 'dans la commande',
  viewOrder: 'Voir ma commande', yourOrder: 'Votre commande', close: 'Fermer',
  emptyCart: 'Votre commande est vide.', browse: 'Voir la carte', total: 'Total',
  payAtCounter: 'Vous payez au comptoir.',
  name: 'Prénom', phone: 'Téléphone', phoneHint: 'Exemple : 06 12 34 56 78', note: 'Remarque (facultatif)', notePlaceholder: 'Sans sucre, bien chaud…',
  pickup: 'Retrait', asap: 'Dès que possible (environ {minutes} min)', today: 'Aujourd’hui', tomorrow: 'Demain',
  confirm: 'Confirmer la commande', sending: 'Envoi de la commande…',
  waking: 'Le serveur se réveille. Cela peut prendre jusqu’à une minute, gardez cette page ouverte.',
  successTitle: 'Commande reçue', successText: 'Donnez ce numéro au comptoir.', pickupAt: 'Retrait {when}', newOrder: 'Nouvelle commande',
  err_bad_name: 'Écrivez votre prénom (au moins 2 lettres).',
  err_bad_phone: 'Numéro invalide. Exemple : 06 12 34 56 78.',
  err_bad_note: 'La remarque est trop longue (200 caractères maximum).',
  err_bad_quantity: 'Maximum 20 par article.',
  err_empty_cart: 'Votre commande est vide.',
  err_unknown_product: 'Un article n’est plus disponible. Retirez-le puis réessayez.',
  err_time: 'Cette heure n’est plus possible. Choisissez une autre heure.',
  err_rate_limited: 'Trop d’essais. Attendez une minute puis réessayez.',
  err_network: 'La commande n’est pas partie. Vérifiez la connexion et réessayez.',
  howTitle: 'Comment ça marche', how1: 'Choisissez sur votre téléphone', how2: 'Recevez votre numéro de commande', how3: 'Retirez et payez au comptoir',
  visit: 'Nous trouver', hours: 'Tous les jours, de {open} à {close}', call: 'Appeler', directions: 'Itinéraire', staff: 'Espace gérant',
  adminTitle: 'Commandes', adminKey: 'Mot de passe', signIn: 'Se connecter', signOut: 'Se déconnecter', wrongKey: 'Mot de passe incorrect.',
  adminOff: 'L’espace gérant n’est pas configuré sur le serveur.', loading: 'Chargement…', retry: 'Réessayer',
  noOrders: 'Aucune commande pour le moment. Les nouvelles apparaissent ici toutes seules.',
  status_New: 'Nouvelle', status_Ready: 'Prête', status_Done: 'Retirée', status_Cancelled: 'Annulée',
  markReady: 'Marquer prête', markDone: 'Marquer retirée', cancel: 'Annuler la commande', sound: 'Son pour les nouvelles commandes', back: 'Retour au site',
}

const en = {
  demo: 'Demo site: this is not a real business. Please do not enter real details.',
  openNow: 'Open until {time}', closedNow: 'Closed. Order for later',
  language: 'Language', orderNow: 'Order now', menu: 'Menu', currency: 'DH',
  add: 'Add {name}', remove: 'Remove one {name}', inCart: 'in your order',
  viewOrder: 'View my order', yourOrder: 'Your order', close: 'Close',
  emptyCart: 'Your order is empty.', browse: 'See the menu', total: 'Total',
  payAtCounter: 'You pay at the counter.',
  name: 'First name', phone: 'Phone', phoneHint: 'Example: 06 12 34 56 78', note: 'Note (optional)', notePlaceholder: 'No sugar, extra hot…',
  pickup: 'Pickup', asap: 'As soon as possible (about {minutes} min)', today: 'Today', tomorrow: 'Tomorrow',
  confirm: 'Confirm order', sending: 'Sending your order…',
  waking: 'The server is waking up. This can take up to a minute, keep this page open.',
  successTitle: 'Order received', successText: 'Give this number at the counter.', pickupAt: 'Pickup {when}', newOrder: 'New order',
  err_bad_name: 'Enter your first name (at least 2 letters).',
  err_bad_phone: 'That number is not valid. Example: 06 12 34 56 78.',
  err_bad_note: 'The note is too long (200 characters at most).',
  err_bad_quantity: 'At most 20 of each item.',
  err_empty_cart: 'Your order is empty.',
  err_unknown_product: 'An item is no longer available. Remove it and try again.',
  err_time: 'That time is no longer possible. Choose another one.',
  err_rate_limited: 'Too many tries. Wait a minute and try again.',
  err_network: 'The order was not sent. Check your connection and try again.',
  howTitle: 'How it works', how1: 'Choose on your phone', how2: 'Get your order number', how3: 'Pick up and pay at the counter',
  visit: 'Find us', hours: 'Every day, {open} to {close}', call: 'Call', directions: 'Directions', staff: 'Owner area',
  adminTitle: 'Orders', adminKey: 'Password', signIn: 'Sign in', signOut: 'Sign out', wrongKey: 'Wrong password.',
  adminOff: 'The owner area is not set up on the server.', loading: 'Loading…', retry: 'Try again',
  noOrders: 'No orders yet. New ones appear here on their own.',
  status_New: 'New', status_Ready: 'Ready', status_Done: 'Picked up', status_Cancelled: 'Cancelled',
  markReady: 'Mark ready', markDone: 'Mark picked up', cancel: 'Cancel order', sound: 'Sound for new orders', back: 'Back to the site',
}

const ar = {
  demo: 'موقع تجريبي، ليس محلاً حقيقياً. من فضلك لا تدخل معلوماتك الحقيقية.',
  openNow: 'مفتوح حتى {time}', closedNow: 'مغلق الآن. اطلب لوقت لاحق',
  language: 'اللغة', orderNow: 'اطلب الآن', menu: 'القائمة', currency: 'درهم',
  add: 'أضف {name}', remove: 'احذف واحداً من {name}', inCart: 'في الطلب',
  viewOrder: 'عرض طلبي', yourOrder: 'طلبك', close: 'إغلاق',
  emptyCart: 'طلبك فارغ.', browse: 'تصفح القائمة', total: 'المجموع',
  payAtCounter: 'الدفع عند الكونتوار.',
  name: 'الاسم', phone: 'الهاتف', phoneHint: 'مثال: \u206606 12 34 56 78\u2069', note: 'ملاحظة (اختياري)', notePlaceholder: 'بدون سكر، ساخنة جداً…',
  pickup: 'وقت الاستلام', asap: 'في أقرب وقت (حوالي {minutes} دقائق)', today: 'اليوم', tomorrow: 'غداً',
  confirm: 'تأكيد الطلب', sending: 'جارٍ إرسال الطلب…',
  waking: 'الخادم يستيقظ. قد يستغرق ذلك دقيقة، اترك هذه الصفحة مفتوحة.',
  successTitle: 'توصلنا بطلبك', successText: 'أعطِ هذا الرقم عند الكونتوار.', pickupAt: 'الاستلام {when}', newOrder: 'طلب جديد',
  err_bad_name: 'اكتب اسمك (حرفان على الأقل).',
  err_bad_phone: 'رقم غير صحيح. مثال: \u206606 12 34 56 78\u2069.',
  err_bad_note: 'الملاحظة طويلة جداً (200 حرف كحد أقصى).',
  err_bad_quantity: 'الحد الأقصى 20 من كل صنف.',
  err_empty_cart: 'طلبك فارغ.',
  err_unknown_product: 'أحد الأصناف لم يعد متوفراً. احذفه ثم أعد المحاولة.',
  err_time: 'هذا الوقت لم يعد ممكناً. اختر وقتاً آخر.',
  err_rate_limited: 'محاولات كثيرة. انتظر دقيقة ثم أعد المحاولة.',
  err_network: 'لم يتم إرسال الطلب. تحقق من الاتصال وأعد المحاولة.',
  howTitle: 'كيف تطلب', how1: 'اختر من هاتفك', how2: 'احصل على رقم الطلب', how3: 'استلم وادفع عند الكونتوار',
  visit: 'موقعنا', hours: 'كل يوم من {open} إلى {close}', call: 'اتصل بنا', directions: 'الاتجاهات', staff: 'فضاء المسيّر',
  adminTitle: 'الطلبات', adminKey: 'كلمة السر', signIn: 'دخول', signOut: 'خروج', wrongKey: 'كلمة السر غير صحيحة.',
  adminOff: 'فضاء المسيّر غير مفعّل على الخادم.', loading: 'جارٍ التحميل…', retry: 'أعد المحاولة',
  noOrders: 'لا توجد طلبات حالياً. الطلبات الجديدة تظهر هنا تلقائياً.',
  status_New: 'جديد', status_Ready: 'جاهز', status_Done: 'تم الاستلام', status_Cancelled: 'ملغى',
  markReady: 'تحديد كجاهز', markDone: 'تم الاستلام', cancel: 'إلغاء الطلب', sound: 'تنبيه صوتي للطلبات الجديدة', back: 'العودة إلى الموقع',
}

export const dictionaries = { fr, en, ar }

export const LangContext = createContext(null)

/** `t` translates an interface text, `pick` reads a {fr,en,ar} value from the configuration. */
export function useLang() {
  const { lang, setLang } = useContext(LangContext)
  const t = (key, values = {}) =>
    (dictionaries[lang][key] ?? key).replace(/\{(\w+)\}/g, (_, name) => values[name])
  const pick = (text) => text[lang] ?? text.fr
  const money = (amount) => `${amount} ${t('currency')}`
  return { lang, setLang, t, pick, money }
}
