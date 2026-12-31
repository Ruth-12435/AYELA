// Choix proposés dans le formulaire de déclaration

export const TYPES_OBJET = [
  'Téléphone',
  "Carte nationale d'identité",
  'Passeport',
  'Permis de conduire',
  'Autre document',
  'Carte bancaire',
  'Sac ou portefeuille',
  'Clés',
  'Autre',
]

// Conseils affichés pour les objets sensibles : le type choisi décide
export const AVERTISSEMENTS_TYPE: Record<string, string> = {
  "Carte nationale d'identité":
    "N'écrivez jamais le numéro de la carte. Décrivez seulement son aspect (pochette, état, couleur).",
  Passeport:
    "N'écrivez jamais le numéro du passeport. Décrivez seulement son aspect (couverture, état).",
  'Permis de conduire':
    "N'écrivez jamais le numéro du permis. Décrivez seulement son aspect (pochette, état).",
  'Autre document':
    "N'écrivez jamais le numéro du document. Décrivez seulement son aspect (type, couleur, état).",
  'Carte bancaire':
    "N'écrivez jamais le numéro de la carte ni un code. Pensez aussi à faire opposition auprès de votre banque.",
}

// Pour ces types, on propose le champ facultatif « Nom inscrit sur le document »
export const TYPES_AVEC_NOM = [
  "Carte nationale d'identité",
  'Passeport',
  'Permis de conduire',
  'Autre document',
  'Carte bancaire',
]

export const COMMUNES = [
  'Abobo',
  'Adjamé',
  'Anyama',
  'Attécoubé',
  'Bingerville',
  'Cocody',
  'Koumassi',
  'Marcory',
  'Plateau',
  'Port-Bouët',
  'Songon',
  'Treichville',
  'Yopougon',
]

// Valeur du choix « Autre (je précise) » dans la liste des communes
export const COMMUNE_AUTRE = '__autre__'
