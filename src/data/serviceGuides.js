/**
 * Aide à la décision sur les pages services.
 * Tarifs, délai et garantie viennent de config.js — ne pas en inventer ici.
 */

const ZONE = 'Le Mans, Lombron et le reste de la Sarthe'

export const SERVICE_GUIDES = {
  'reparation-pc': {
    adamPrompt: 'Mon PC ralentit ou ne démarre plus. Je veux décrire la panne avant un devis.',
    pannes: [
      { t: 'PC qui ralentit', d: 'Démarrage long, fenêtres qui rament, ventilateur qui s’emballe.' },
      { t: 'Ordinateur qui ne démarre plus', d: 'Écran noir, voyants allumés, extinction au bout de quelques secondes.' },
      { t: 'Écran, clavier, chaleur', d: 'Dalle abîmée, touches mortes, bruit ou surchauffe.' },
    ],
    fournir: [
      'Marque et modèle (étiquette sous le portable ou au dos de la tour).',
      'Ce qui se passe, depuis quand, et le message affiché s’il y en a un.',
      'Si l’ordinateur s’allume encore, et si vos fichiers sont sauvegardés.',
      'Votre commune, pour annoncer le déplacement avant le départ.',
    ],
    links: [
      { to: '/depannage-pc-portable-sarthe', label: 'PC portable' },
      { to: '/virus-malwares-depannage-le-mans', label: 'Virus' },
      { to: '/installation-windows-sarthe', label: 'Windows' },
      { to: '/recuperation-donnees-sarthe', label: 'Données' },
    ],
    faq: [
      {
        q: 'Un PC lent est-il forcément infecté ?',
        r: 'Non. Ça peut être un disque plein, trop de programmes au démarrage, ou un disque à remplacer par un SSD. Le diagnostic est gratuit. Le nettoyage est à {{nettoyage-pc}}, la suppression de virus {{virus-malware}}, l’installation d’un SSD à {{ssd-labor}} de main-d’œuvre hors pièce. Le devis est annoncé avant.',
      },
      {
        q: 'Vous venez à la maison ?',
        r: `Oui, à domicile sur ${ZONE}. Déplacement offert jusqu’à 10 km de Lombron, au-delà {{travel-beyond}}. Délai habituel : 24 à 48 h.`,
      },
      {
        q: 'Et si la même panne revient ?',
        r: 'Garantie Proximité 30 jours : si la panne traitée revient, le retour se fait sans frais de main-d’œuvre. Une autre panne, une casse, ou une pièce encore sous garantie constructeur ne sont pas inclus.',
      },
    ],
  },

  'pc-portable': {
    adamPrompt: 'Mon PC portable a un problème d’écran, de clavier ou de charge. Je décris la panne.',
    pannes: [
      { t: 'Ne charge plus', d: 'Le câble est branché mais la batterie ne monte pas, ou le portable s’éteint dès qu’on le débranche.' },
      { t: 'Écran ou clavier', d: 'Dalle noire, fissurée, ou touches qui ne répondent plus.' },
      { t: 'Lenteur ou chaleur', d: 'Le portable chauffe sur les genoux, le ventilateur hurle, Windows rame.' },
    ],
    fournir: [
      'Marque, modèle, et si possible la référence exacte sous l’appareil.',
      'Le symptôme : charge, image, clavier, lenteur.',
      'Si vous avez déjà changé le chargeur.',
      'La commune d’intervention.',
    ],
    links: [
      { to: '/reparation-ordinateur-le-mans', label: 'PC fixe et Mac' },
      { to: '/reparateur-telephone-le-mans', label: 'Téléphone' },
      { to: '/tarifs', label: 'Tarifs' },
    ],
    faq: [
      {
        q: 'Un changement de clavier, ça coûte combien ?',
        r: 'La main-d’œuvre pour un clavier de PC portable est à {{clavier-portable}}, hors pièce et hors déplacement. Le devis précise le prix de la pièce selon le modèle avant la commande.',
      },
      {
        q: 'Faut-il laisser le portable plusieurs jours ?',
        r: 'L’intervention à domicile est le cas habituel. Un dépôt à Lombron (7 rue de la Rentière) n’est possible que sur rendez-vous, après un appel.',
      },
      {
        q: 'La garantie couvre quoi ?',
        r: '30 jours sur la même panne traitée, sans frais de main-d’œuvre si elle revient. Pas une autre panne, pas une casse accidentelle.',
      },
    ],
  },

  telephone: {
    adamPrompt: 'Mon téléphone ne charge plus ou l’écran est cassé. Je veux un devis avant pièce.',
    pannes: [
      { t: 'Ne charge plus', d: 'Le câble bouge, la charge s’arrête, ou il faut tenir le téléphone dans un angle précis.' },
      { t: 'Écran cassé', d: 'Vitre fissurée, tactile qui décroche, image noire alors que le téléphone sonne.' },
      { t: 'Batterie qui lâche', d: 'Il tient une heure, s’éteint à 30 %, ou gonfle.' },
    ],
    fournir: [
      'Marque et modèle exact (Réglages → À propos, ou l’arrière du téléphone).',
      'Écran, batterie, connecteur, ou vitre arrière.',
      'Si le téléphone s’allume encore et si vous avez le code.',
      'Votre commune.',
    ],
    links: [
      { to: '/reparation-ordinateur-le-mans', label: 'Ordinateur' },
      { to: '/tarifs', label: 'Tarifs téléphone' },
      { to: '/depannage-informatique-sarthe', label: 'Zone Sarthe' },
    ],
    faq: [
      {
        q: 'Quel prix pour un écran ou une batterie ?',
        r: 'Écran : {{ecran-telephone}} selon la marque et le modèle. Batterie : {{batterie-telephone}}. Connecteur de charge : {{connecteur-charge}}. Vitre arrière : {{vitre-arriere}}. Ce sont des prix de main-d’œuvre ou de prestation selon la grille ; la pièce dépend du modèle et le devis est validé avant.',
      },
      {
        q: 'Vous réparez iPhone et Android ?',
        r: 'Oui, iPhone, Android et tablettes, à domicile en Sarthe. Le modèle exact sert à confirmer la pièce.',
      },
      {
        q: 'Je dois sauvegarder avant ?',
        r: 'Oui si le téléphone s’allume encore. Dites-le dans le message : on vous dit si la réparation risque les données.',
      },
    ],
  },

  'virus-malwares': {
    adamPrompt: 'Mon PC affiche des pubs ou je pense avoir un virus. Que faut-il vérifier ?',
    pannes: [
      { t: 'Pop-ups et pubs', d: 'Des fenêtres s’ouvrent seules, le navigateur n’ouvre plus le bon site.' },
      { t: 'PC devenu très lent d’un coup', d: 'Le ventilateur tourne, des programmes inconnus se lancent.' },
      { t: 'Fichiers inaccessibles', d: 'Un message demande une rançon ou vos documents ne s’ouvrent plus.' },
    ],
    fournir: [
      'Ce que vous voyez : pubs, écran bloqué, fichiers chiffrés.',
      'Depuis quand, et ce que vous avez cliqué (pièce jointe, faux antivirus).',
      'Si vous pouvez encore ouvrir vos dossiers.',
      'La commune.',
    ],
    links: [
      { to: '/installation-windows-sarthe', label: 'Réinstallation Windows' },
      { to: '/reparation-ordinateur-le-mans', label: 'Si ce n’est pas un virus' },
      { to: '/recuperation-donnees-sarthe', label: 'Données' },
    ],
    faq: [
      {
        q: 'Combien pour enlever un virus ?',
        r: 'La suppression de virus ou malware est {{virus-malware}}, hors pièce. Le diagnostic est gratuit. Si le poste est trop abîmé, une réinstallation Windows ({{reinstall-windows}}) peut être proposée, seulement après accord.',
      },
      {
        q: 'On me demande de payer pour débloquer mes fichiers. Je paie ?',
        r: 'Non, pas avant d’avoir appelé. On regarde d’abord si une sauvegarde ou une restauration est possible.',
      },
      {
        q: 'Vous le faites à la maison ?',
        r: 'Oui, à domicile en Sarthe. Déplacement offert jusqu’à 10 km, au-delà {{travel-beyond}}. Souvent sous 24 à 48 h.',
      },
    ],
  },

  'wifi-reseau': {
    adamPrompt: 'Mon Wi-Fi coupe ou il est bon près de la box et nul ailleurs. Je décris le logement.',
    pannes: [
      { t: 'Wi-Fi qui coupe', d: 'La box redémarre, la connexion tombe le soir, ou seulement dans une pièce.' },
      { t: 'Bon à côté de la box, nul à l’étage', d: 'Murs épais, étage, jardin : le signal ne porte pas.' },
      { t: 'Nouvelle box ou fibre', d: 'Rien n’est reconnecté : TV, imprimante, téléphones.' },
    ],
    fournir: [
      'Opérateur et type d’accès (fibre, ADSL), si vous le savez.',
      'Où ça marche et où ça coupe (pièce, étage).',
      'Le nombre d’étages et si vous avez déjà un répéteur.',
      'Votre commune.',
    ],
    links: [
      { to: '/depannage-informatique-le-mans', label: 'Dépannage à domicile' },
      { to: '/reparation-ordinateur-le-mans', label: 'Si seul le PC est lent' },
      { to: '/tarifs', label: 'Tarifs' },
    ],
    faq: [
      {
        q: 'Il y a un prix affiché pour le Wi-Fi ?',
        r: 'Non. Le Wi-Fi et la box ne sont pas sur la grille au forfait. Le diagnostic est gratuit, le devis est annoncé avant l’intervention. Un répéteur ou un matériel mesh, s’il en faut un, est chiffré à part.',
      },
      {
        q: 'Vous changez d’opérateur à ma place ?',
        r: 'Non. On configure la box déjà en place, le Wi-Fi et les appareils du foyer.',
      },
      {
        q: 'Vous vous déplacez ?',
        r: 'Oui, il faut voir la box et les pièces. Déplacement offert jusqu’à 10 km de Lombron, au-delà {{travel-beyond}}.',
      },
    ],
  },

  'recuperation-donnees': {
    adamPrompt: 'J’ai perdu des fichiers sur un disque ou une clé USB. Quelles chances de les retrouver ?',
    pannes: [
      { t: 'Disque qui n’est plus vu', d: 'L’ordinateur demande de formater, ou le disque clique.' },
      { t: 'Fichiers effacés', d: 'Corbeille vidée, dossier disparu après une mise à jour.' },
      { t: 'Clé USB ou carte SD', d: 'Le support n’est plus reconnu, photos inaccessibles.' },
    ],
    fournir: [
      'Le support : disque interne, SSD, clé, carte.',
      'Ce qui s’est passé : choc, formatage, message d’erreur.',
      'Si vous avez continué à écrire dessus après la perte.',
      'La commune, ou si un dépôt sur rendez-vous à Lombron est plus simple.',
    ],
    links: [
      { to: '/reparation-ordinateur-le-mans', label: 'Réparation PC' },
      { to: '/installation-windows-sarthe', label: 'Windows' },
      { to: '/#contact', label: 'Décrire la panne' },
    ],
    faq: [
      {
        q: 'Vous garantissez de tout récupérer ?',
        r: 'Non. On dit d’abord si c’est réaliste. Un disque qui a continué à être utilisé après l’effacement a moins de chances. Le diagnostic est gratuit, le devis vient avant l’extraction.',
      },
      {
        q: 'Quel est le tarif ?',
        r: 'La récupération de données n’a pas de prix fixe dans la grille. Elle dépend du support et de l’état. Rien n’est lancé sans devis.',
      },
      {
        q: 'Où se fait l’intervention ?',
        r: 'À domicile en Sarthe quand le poste s’allume. Sinon, dépôt possible à Lombron uniquement sur rendez-vous.',
      },
    ],
  },

  'installation-windows': {
    adamPrompt: 'Je veux réinstaller Windows. Est-ce que mes fichiers peuvent être gardés ?',
    pannes: [
      { t: 'Windows ne finit plus de démarrer', d: 'Boucle de réparation, écran bleu, session qui ne s’ouvre plus.' },
      { t: 'Poste trop infecté', d: 'Après un virus, une installation propre est plus sûre qu’un nettoyage.' },
      { t: 'Passage à un disque neuf', d: 'SSD installé, Windows à remettre avec les comptes utiles.' },
    ],
    fournir: [
      'Windows 10 ou 11, si vous le savez.',
      'Si vous avez le mot de passe du compte Microsoft.',
      'La liste des logiciels à remettre (pas plus de cinq dans le forfait installation à {{install-logiciels}}).',
      'Si une sauvegarde existe déjà.',
    ],
    links: [
      { to: '/virus-malwares-depannage-le-mans', label: 'Virus' },
      { to: '/reparation-ordinateur-le-mans', label: 'SSD et matériel' },
      { to: '/recuperation-donnees-sarthe', label: 'Sauver les fichiers d’abord' },
    ],
    faq: [
      {
        q: 'Combien coûte la réinstallation ?',
        r: '{{reinstall-windows}} pour la réinstallation Windows, hors pièce. L’installation de logiciels (jusqu’à 5) est à {{install-logiciels}}. Un SSD, s’il en faut un, est en plus : {{ssd-labor}} de main-d’œuvre hors disque.',
      },
      {
        q: 'Mes documents seront-ils gardés ?',
        r: 'Seulement si une sauvegarde est possible avant le formatage. Dites-le dans la demande : on ne formate pas sans accord.',
      },
      {
        q: 'C’est à domicile ?',
        r: 'Oui, en Sarthe. Diagnostic gratuit, devis avant de lancer le formatage. Délai souvent 24 à 48 h.',
      },
    ],
  },

  maintenance: {
    adamPrompt: 'Je veux un entretien de PC avant qu’il ne tombe en panne. Qu’est-ce qui est inclus à {{nettoyage-pc}} ?',
    pannes: [
      { t: 'PC poussiéreux et bruyant', d: 'Ventilateurs encrassés, températures hautes, lenteur légère.' },
      { t: 'Mises à jour en retard', d: 'Windows et logiciels qui demandent sans cesse un redémarrage.' },
      { t: 'Pas de sauvegarde', d: 'Photos et documents seulement sur le poste.' },
    ],
    fournir: [
      'Portable ou tour, usage (maison, association, petite entreprise).',
      'Le nombre de postes.',
      'Si vous voulez surtout le nettoyage, les mises à jour, ou les sauvegardes.',
      'La commune.',
    ],
    links: [
      { to: '/reparation-ordinateur-le-mans', label: 'Si le PC est déjà en panne' },
      { to: '/virus-malwares-depannage-le-mans', label: 'Si vous voyez des pubs' },
      { to: '/tarifs', label: 'Grille' },
    ],
    faq: [
      {
        q: 'L’entretien est-il à {{nettoyage-pc}} ?',
        r: 'Oui : nettoyage / entretien PC à {{nettoyage-pc}}, hors pièces. Le diagnostic reste gratuit si on découvre une autre panne. Une pièce (pâte thermique, ventilateur) n’est changée qu’après devis.',
      },
      {
        q: 'C’est un contrat mensuel ?',
        r: 'Non. C’est une intervention, pas un abonnement. Vous rappelez quand vous voulez refaire un passage.',
      },
      {
        q: 'Particulier ou entreprise ?',
        r: 'Les deux, avec la même grille, à domicile en Sarthe.',
      },
    ],
  },

  'creation-site': {
    adamPrompt: 'Je suis artisan en Sarthe et je veux un site vitrine. Que faut-il préparer pour un devis ?',
    pannes: [
      { t: 'Pas de site', d: 'Les clients vous trouvent seulement par le bouche-à-oreille ou Facebook.' },
      { t: 'Site illisible sur téléphone', d: 'Le texte déborde, le bouton d’appel est introuvable.' },
      { t: 'Aucun moyen d’écrire', d: 'Pas de formulaire, l’adresse mail n’est pas visible.' },
    ],
    fournir: [
      'Votre activité et la zone que vous voulez toucher (une ville, la Sarthe).',
      'Les pages utiles : accueil, prestations, contact, éventuellement avis.',
      'Un logo ou des photos si vous en avez. Sinon, dites-le.',
      'Si vous avez déjà un nom de domaine.',
    ],
    links: [
      { to: '/creation-logiciel-sur-mesure-sarthe', label: 'Outil métier' },
      { to: '/references', label: 'Références web' },
      { to: '/#contact', label: 'Décrire le projet' },
    ],
    faq: [
      {
        q: 'Il y a un prix de site sur la grille dépannage ?',
        r: 'Non. Un site vitrine est sur devis. La grille (virus, Windows, téléphone) ne s’applique pas à la création.',
      },
      {
        q: 'Vous écrivez le texte ?',
        r: 'On part de ce que vous savez dire à un client au téléphone. Envoyez trois exemples de prestations et la zone desservie : c’est assez pour chiffrer.',
      },
      {
        q: 'Le référencement local est inclus dans la discussion ?',
        r: 'Le devis précise les pages, le mobile et les infos locales (activité, communes). On ne promet pas une place Google.',
      },
    ],
  },

  'logiciel-sur-mesure': {
    adamPrompt: 'J’ai besoin d’un petit outil pour mon activité en Sarthe. Par où commencer le devis ?',
    pannes: [
      { t: 'Tableur devenu ingérable', d: 'Devis, planning ou stock tenus dans un fichier que personne n’ose modifier.' },
      { t: 'Clients qui rappellent pour le même suivi', d: 'Pas d’endroit simple pour voir l’avancement d’un dossier.' },
      { t: 'Outil trop lourd envisagé', d: 'Vous voulez quelque chose de petit, pas une usine à gaz.' },
    ],
    fournir: [
      'Ce que vous faites aujourd’hui (papier, Excel, mails).',
      'Qui s’en sert : vous seul, un salarié, vos clients.',
      'Un exemple concret : un devis, un chantier, une commande.',
      'Ce qui doit rester simple.',
    ],
    links: [
      { to: '/creation-site-internet-sarthe', label: 'Site vitrine' },
      { to: '/#contact', label: 'Décrire le besoin' },
      { to: '/tarifs', label: 'Tarifs dépannage (autre sujet)' },
    ],
    faq: [
      {
        q: 'C’est le même prix qu’un dépannage ?',
        r: 'Non. Un logiciel ou un portail sur mesure est chiffré à part, après un échange sur le besoin. La grille dépannage ne couvre pas ce travail.',
      },
      {
        q: 'Il me faut un cahier des charges complet ?',
        r: 'Non. Un exemple réel (une journée type, un devis que vous envoyez) suffit pour dire si c’est raisonnable.',
      },
      {
        q: 'Vous travaillez avec des entreprises hors Sarthe ?',
        r: 'Le déplacement dépannage couvre la Sarthe. Pour un outil web, le travail se fait à distance : précisez-le dans le message.',
      },
    ],
  },

  'depannage-le-mans': {
    adamPrompt: 'Je suis au Mans et mon ordinateur ou mon Wi-Fi est en panne. Je décris le problème.',
    pannes: [
      { t: 'PC ou Mac en panne', d: 'Lent, écran noir, ne démarre plus.' },
      { t: 'Téléphone', d: 'Écran cassé, batterie faible, ne charge plus.' },
      { t: 'Internet à la maison', d: 'Wi-Fi instable, appareils déconnectés.' },
    ],
    fournir: [
      'Le matériel et le symptôme, en une ou deux phrases.',
      'Le quartier ou la commune du Mans.',
      'Si c’est bloquant aujourd’hui (travail, cours, box).',
    ],
    links: [
      { to: '/reparation-ordinateur-le-mans', label: 'PC et Mac' },
      { to: '/reparateur-telephone-le-mans', label: 'Téléphone' },
      { to: '/wifi-reseau-internet-le-mans', label: 'Wi-Fi' },
      { to: '/depannage-informatique-sarthe', label: 'Reste de la Sarthe' },
    ],
    faq: [
      {
        q: 'Vous n’êtes pas un magasin du Mans : vous venez quand même ?',
        r: 'Oui. Allotech72 est basé à Lombron et se déplace au Mans. Le diagnostic est gratuit. Le déplacement est offert jusqu’à 10 km, puis {{travel-beyond}} selon la distance.',
      },
      {
        q: 'Sous quel délai au Mans ?',
        r: 'Souvent sous 24 à 48 h. En urgence, appelez le 06 13 89 39 67. Horaires : lun–ven 8h–22h, samedi 9h–12h, dimanche 9h–17h.',
      },
      {
        q: 'Le devis est-il obligatoire ?',
        r: 'Oui. Rien n’est réparé tant que vous n’avez pas validé le prix.',
      },
    ],
  },

  'depannage-sarthe': {
    adamPrompt: 'Je suis en Sarthe, pas forcément au Mans. Est-ce que vous vous déplacez pour cette panne ?',
    pannes: [
      { t: 'Le seul PC de la maison est en panne', d: 'Impôts, cours, ou logiciel de travail bloqués.' },
      { t: 'La box ne tient plus', d: 'Toute la maison est hors ligne.' },
      { t: 'Téléphone indispensable', d: 'Écran ou charge, sans envie d’aller en magasin.' },
    ],
    fournir: [
      'Votre commune (les 352 communes de la Sarthe sont couvertes).',
      'Le matériel et ce qui ne marche plus.',
      'Un créneau large : matin, après-midi ou soir.',
    ],
    links: [
      { to: '/depannage-informatique-le-mans', label: 'Le Mans' },
      { to: '/informaticien-domicile-sarthe', label: 'À domicile' },
      { to: '/#zone', label: 'Liste des communes' },
      { to: '/tarifs', label: 'Tarifs' },
    ],
    faq: [
      {
        q: 'Vous vous déplacez hors du Mans ?',
        r: 'Oui, dans toute la Sarthe, depuis Lombron. Déplacement offert jusqu’à 10 km, au-delà {{travel-beyond}} selon la distance, annoncé avant de partir.',
      },
      {
        q: 'C’est le même prix qu’au Mans ?',
        r: 'La main-d’œuvre est la même (virus {{virus-malware}}, entretien {{nettoyage-pc}}, Windows {{reinstall-windows}}…). Seul le déplacement change avec la distance.',
      },
      {
        q: 'Comment savoir si ma commune est desservie ?',
        r: 'La liste est sur l’accueil, section zone. Si vous ne la trouvez pas, écrivez le nom dans le formulaire : on confirme.',
      },
    ],
  },

  'informaticien-domicile': {
    adamPrompt: 'Je préfère qu’on m’explique à la maison. Je décris ce qui bloque.',
    pannes: [
      { t: 'Je ne retrouve plus mes mails ou mes photos', d: 'Un réglage a changé, un compte ne s’ouvre plus.' },
      { t: 'La tablette ou le téléphone embrouille', d: 'Applications, Wi-Fi, taille des caractères.' },
      { t: 'Le PC sert aux démarches', d: 'Impôts, Ameli, pièces jointes qui ne partent pas.' },
    ],
    fournir: [
      'Ce que vous essayez de faire, avec vos mots.',
      'L’appareil : PC, Mac, tablette, téléphone.',
      'Si quelqu’un peut être là pour ouvrir la porte et montrer le problème.',
      'La commune.',
    ],
    links: [
      { to: '/reparation-ordinateur-le-mans', label: 'Panne matérielle' },
      { to: '/wifi-reseau-internet-le-mans', label: 'Wi-Fi' },
      { to: '/depannage-informatique-sarthe', label: 'Sarthe' },
    ],
    faq: [
      {
        q: 'Vous prenez le temps d’expliquer ?',
        r: 'Oui. L’intervention se fait chez vous, sur votre matériel, et on dit ce qui a été changé avant de partir.',
      },
      {
        q: 'Les cours et l’aide simple ont un tarif ?',
        r: 'L’aide qui correspond à une ligne de la grille est chiffrée (par exemple installation de logiciels jusqu’à 5 : {{install-logiciels}}). Le reste est sur devis, annoncé avant.',
      },
      {
        q: 'Le crédit d’impôt est-il appliqué ?',
        r: 'Non. Il n’est pas activé tant que la déclaration n’est pas en place. Le prix annoncé est le prix à payer.',
      },
    ],
  },

  'services-pilier': {
    adamPrompt: 'Je ne sais pas quel service choisir. Voici ce qui ne marche plus.',
    pannes: [
      { t: 'Ordinateur', d: 'Lent, en panne, Windows, données.' },
      { t: 'Téléphone', d: 'Écran, batterie, charge.' },
      { t: 'Maison connectée', d: 'Wi-Fi, box, virus.' },
    ],
    fournir: [
      'Le symptôme en une phrase, même si vous ne connaissez pas la cause.',
      'L’appareil et la commune.',
      'Si vous voulez une réparation, un entretien, ou un site.',
    ],
    links: [
      { to: '/reparation-ordinateur-le-mans', label: 'PC et Mac' },
      { to: '/reparateur-telephone-le-mans', label: 'Téléphone' },
      { to: '/virus-malwares-depannage-le-mans', label: 'Virus' },
      { to: '/wifi-reseau-internet-le-mans', label: 'Wi-Fi' },
      { to: '/creation-site-internet-sarthe', label: 'Site internet' },
    ],
    faq: [
      {
        q: 'Je ne sais pas quoi choisir.',
        r: 'Décrivez ce que vous voyez (lent, ne charge plus, Wi-Fi qui coupe). Le formulaire et Adam servent à ça. Le diagnostic est gratuit.',
      },
      {
        q: 'Où voir les prix ?',
        r: 'Sur la page Tarifs : diagnostic gratuit, virus {{virus-malware}}, entretien {{nettoyage-pc}}, Windows {{reinstall-windows}}, écran de téléphone {{ecran-telephone}}. Ce qui n’est pas dans la grille est sur devis.',
      },
      {
        q: 'Quelle zone ?',
        r: 'Toute la Sarthe, depuis Lombron. Le Mans compris. Déplacement offert jusqu’à 10 km, ensuite {{travel-beyond}}.',
      },
    ],
  },
}
