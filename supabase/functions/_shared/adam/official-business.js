/**
 * Source unique des faits métier (site + Adam).
 * Ne pas y mettre de tarif, d'horaire ou de promesse non validés.
 */
export const OFFICIAL = {
  contactHoursSummary: 'Lun–Ven 8h–22h · Sam 9h–12h · Dim 9h–17h',
  contactHoursMeaning:
    'Ces horaires servent à joindre Noël directement, sans standard. Le créneau d’intervention est confirmé au rappel, souvent sous 24–48 h. Ils ne signifient pas une intervention garantie à toute heure.',
  interventionDelay: 'Souvent sous 24–48h',
  openingHours: [
    { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '22:00' },
    { days: ['Saturday'], opens: '09:00', closes: '12:00' },
    { days: ['Sunday'], opens: '09:00', closes: '17:00' },
  ],
  dayHours: [
    { day: 'Lundi', open: '08:00', close: '22:00' },
    { day: 'Mardi', open: '08:00', close: '22:00' },
    { day: 'Mercredi', open: '08:00', close: '22:00' },
    { day: 'Jeudi', open: '08:00', close: '22:00' },
    { day: 'Vendredi', open: '08:00', close: '22:00' },
    { day: 'Samedi', open: '09:00', close: '12:00' },
    { day: 'Dimanche', open: '09:00', close: '17:00' },
  ],
  travel: {
    freeWithinKm: 10,
    beyondFromPrice: '15 €',
    summary: 'Jusqu’à 10 km : gratuit. Au-delà de 10 km : à partir de 15 €, selon la distance.',
  },
  laborNote: 'Main-d’œuvre hors pièces. Diagnostic gratuit. Devis avant toute réparation.',
  reviews: {
    google: {
      rating: '5',
      count: 45,
      checkedVia: 'Confirmé par Noël Liebault, dirigeant, le 8 décembre 2026. Le relevé Pages Jaunes (38) est périmé.',
    },
    allovoisin: {
      rating: '5',
      count: 20,
      checkedVia: 'Profil AlloVoisins public',
    },
  },
  prices: [
    { id: 'diagnostic', label: 'Diagnostic (tél. ou sur place)', price: 'Gratuit', category: 'diagnostic' },
    { id: 'virus-malware', label: 'Suppression virus / malware', price: 'dès 25 €', category: 'depannage' },
    { id: 'nettoyage-pc', label: 'Nettoyage / entretien PC', price: '40 €', category: 'depannage' },
    { id: 'reinstall-windows', label: 'Réinstallation Windows', price: '50 €', category: 'logiciel' },
    { id: 'bios', label: 'Mise à jour BIOS / pilotes', price: '25 €', category: 'hardware' },
    { id: 'install-logiciels', label: 'Installation de logiciels (jusqu’à 5)', price: '15 €', category: 'logiciel' },
    { id: 'ram', label: 'Ajout / remplacement RAM', price: '15 €', category: 'hardware' },
    { id: 'ssd-labor', label: 'Installation SSD (main-d’œuvre)', price: '30 €', category: 'hardware' },
    { id: 'clavier-portable', label: 'Remplacement clavier PC portable', price: '30 €', category: 'hardware' },
    { id: 'montage-pc', label: 'Montage PC complet', price: '50–100 €', category: 'hardware' },
    { id: 'ecran-telephone', label: 'Écran téléphone', price: '30–60 €', note: 'Selon marque / modèle', category: 'telephone', requiresModel: true },
    { id: 'batterie-telephone', label: 'Batterie téléphone', price: '40 €', note: 'Selon marque / modèle', category: 'telephone', requiresModel: true },
    { id: 'vitre-arriere', label: 'Vitre arrière téléphone', price: '30 €', note: 'Selon marque / modèle', category: 'telephone', requiresModel: true },
    { id: 'connecteur-charge', label: 'Connecteur de charge', price: 'dès 20 €', note: 'Selon marque / modèle', category: 'telephone', requiresModel: true },
    { id: 'config-tablette', label: 'Config. tablette / WhatsApp', price: '15 €', category: 'tablette' },
  ],
}
