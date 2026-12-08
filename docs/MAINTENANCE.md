# Maintenance Allotech72

Ce document décrit le site déjà en production. Il ne contient aucun mot de passe, aucune clé privée et aucun secret. Les clés vivent dans les variables d’environnement Vercel et Supabase, jamais dans Git.

## Architecture

Le site est une application React 18 construite avec Vite. `src/main.jsx` démarre l’application. `src/App.jsx` déclare les routes. L’accueil charge tout de suite le bandeau, le hero et la navigation. Les blocs plus bas (services, avis, FAQ, contact) arrivent ensuite, dans des fichiers séparés.

`src/config.js` contient l’identité, les horaires, les engagements et la copie de secours des tarifs. Cette copie reprend `supabase/functions/_shared/adam/official-business.js`. Elle ne doit pas contredire la grille publiée.

Les pages sont servies par Vercel sur https://www.allotech72.fr. Les données dynamiques (tarifs publiés, avis, galerie, conversations d’Adam) sont dans Supabase.

## Supabase

Le client public utilise uniquement la clé anonyme, exposée au navigateur. Elle ne permet que ce que les politiques RLS autorisent.

- `tariff_items` : prix publiés, lus par le site, le simulateur et Adam.
- `tariff_drafts` : brouillons, invisibles du public.
- `tariff_history` : historique des publications.
- `avis` : avis saisis dans Supabase. Le public ne voit que les lignes visibles. Les 12 témoignages du fichier de configuration sont un second ensemble, sans plateforme.
- `galerie` : photos. Le public ne voit que les lignes visibles.
- `adam_conversations` et `adam_messages` : échanges d’Adam.

Les fichiers `supabase/*.sql` décrivent ces tables. Les appliquer à nouveau sur une base déjà remplie peut dupliquer des lignes : les lire avant de les relancer.

L’administrateur du site est le compte déjà créé dans Supabase Auth et présent dans `site_admins`. Il n’existe pas de second compte dans le code.

## Déploiement Vercel

Un push sur `main` lance le build `npm run build`. Vercel publie le dossier `dist`. Le script `scripts/postbuild.js` ajoute les métadonnées des pages et compresse l’image de partage.

Si le build échoue, le domaine reste sur le dernier déploiement réussi. La commande `npx vercel ls` montre l’état. Un déploiement en erreur ne remplace pas le site.

Les variables `VITE_` et `URL_` sont lues au build. Elles se modifient dans le projet Vercel, puis un nouveau déploiement est nécessaire.

## Adam

Adam est l’Edge Function `adam`. Le widget public l’appelle via `/api/adam-chat`. Le code est dans `supabase/functions/adam` et `supabase/functions/_shared/adam`.

Un push GitHub ne déploie pas cette fonction. Il faut la publier à part :

```bash
npx supabase functions deploy adam --remote=<référence du projet> --yes
```

La référence du projet est celle déjà liée dans la CLI, pas une clé. Adam lit `tariff_items`. S’il ne peut pas, il utilise la grille officielle du fichier partagé. Il ne doit pas inventer un prix ni un créneau. Une demande hors informatique est refusée avant l’appel au modèle. Si le modèle ne renvoie aucun texte, une réponse de secours est construite depuis la même grille.

Le bouton « Demander un devis gratuit » enregistre le prédiagnostic puis remplit le formulaire de contact, y compris quand ce formulaire est déjà affiché.

## Tarifs

La valeur affichée au public est `tariff_items.price`. Un brouillon dans `tariff_drafts` ne change ni le site, ni le simulateur, ni Adam.

Dans l’administration, onglet Tarifs :

1. Modifier le champ, puis « Enregistrer le brouillon ». Le message confirme que le site public n’a pas changé. La ligne « En ligne » doit rester l’ancien prix.
2. « Publier » écrit l’historique puis remplace le prix public. À n’utiliser que pour un vrai changement validé.
3. L’historique liste les publications. Il n’y a pas de bouton de retour automatique. Pour revenir à un ancien montant, ressaisir ce montant et publier. Cela crée une nouvelle ligne d’historique.

« Ajouter » crée une prestation déjà publiée. Ne pas s’en servir pour un essai.

Les montants actuels ne se changent pas sans une validation explicite.

## Avis

L’onglet « Avis clients » liste les lignes Supabase. La provenance vide reste « À confirmer » dans l’administration et « Témoignage client » sur le site. Ne pas attribuer une plateforme sans source.

La case « Visible sur le site » masque ou republie un avis. La suppression depuis l’interface a été retirée. Les 12 textes de `src/config.js` ne sont pas dans Supabase : les copier créerait des doublons sur la page publique.

## Galerie

L’onglet « Galerie photos » ajoute une réalisation et permet « Publier » ou « Masquer ». Une photo masquée reste en base. Ne pas supprimer un fichier du stockage pour un simple essai.

## Sauvegarde

- Code : le dépôt GitHub `Noel72240/allotech72-react`, branche `main`.
- Données : les sauvegardes du projet Supabase, depuis le tableau de bord Supabase du plan en cours. Exporter aussi `tariff_items`, `avis` et `galerie` avant une opération large.
- Fichiers du stockage (photos, boutique) : les télécharger depuis le tableau de bord Storage avant une suppression.

Le dépôt ne suffit pas à restaurer les avis, les tarifs publiés ni les photos.

## Restauration

- Site : dans Vercel, promouvoir un déploiement « Ready » antérieur. Ne pas republier un déploiement en erreur.
- Fonction Adam : redéployer le commit voulu avec la commande de la section Adam.
- Une ligne de tarif : republier l’ancien prix depuis l’historique, comme indiqué plus haut.
- Une base entière : restauration proposée par Supabase selon le plan, ou réimport d’un export fait avant l’incident. Ne pas relancer les scripts SQL de création sur une base qui contient déjà les données.

## Mise à jour

1. Modifier le code en local et vérifier `npm run build`.
2. Commit, puis push sur `main`.
3. Contrôler que le nouveau déploiement Vercel est « Ready » avant de considérer le site à jour.
4. Si le dossier `supabase/functions` a changé, déployer la fonction Adam séparément.
5. Vider le cache du navigateur si une ancienne page reste affichée. Vercel sert déjà `must-revalidate`.

Ne pas changer un tarif, un horaire, un engagement ou une garantie dans `src/config.js` ou dans la grille publiée sans validation. Les deux doivent rester alignés.
