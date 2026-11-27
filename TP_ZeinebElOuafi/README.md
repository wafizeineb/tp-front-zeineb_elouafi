# Kitsunes Battle

Application Angular réalisée dans le cadre du TP noté de Programmation Front-end (ENSIM 4A).
Elle permet de consulter des Kitsunes, de les booster, d'en créer de nouveaux et de les faire combattre.

## Lancer le projet

```bash
npm install
ng serve
```

Puis ouvrir http://localhost:4200

Versions utilisées : Angular 22, Node.js 26.

---

## Structure du projet

J'ai rangé le code par fonctionnalité, comme conseillé dans le cours (slide « Structurer une application ») :

```
src/
├── styles.css                    → palette de couleurs globale (variables CSS)
└── app/
    ├── app.html / app.ts         → composant racine (contient le <router-outlet/>)
    ├── app.routes.ts             → définition des écrans (routes)
    ├── bataille/                 → écran "Bataille"
    ├── shared/
    │   └── navigation/           → barre de navigation (commune à tous les écrans)
    └── kitsunes/
        ├── kitsune.ts            → interface Kitsune (le modèle)
        ├── gestion-kitsunes.ts   → service qui stocke et gère les kitsunes
        ├── kitsune-detail/       → écran "Détails Kitsune"
        ├── kitsune-ajout/        → écran "Ajout d'un Kitsune" (formulaire)
        ├── kitsune-introuvable/  → écran "Kitsune introuvable"
        ├── kitsune-list/         → écran "Liste Kitsune"
        └── kitsune-carte/        → un kitsune dans la liste (composant enfant)
```

---

## Étape 0 : création du projet

```bash
ng new TP_ZeinebElOuafi
```

- Feuilles de style : CSS. J'ai choisi le CSS classique plutôt que SCSS, car il suffit pour ce TP et les variables CSS (vues en cours) me permettent de centraliser mes couleurs sans préprocesseur.
- SSR : non. L'application tourne entièrement dans le navigateur (SPA), pas besoin de rendu côté serveur.

---

## Étape 1 : les données

### L'interface `Kitsune` (`kitsunes/kitsune.ts`)

Elle décrit la forme d'un Kitsune avec tous les attributs demandés : `nom`, `description`, `pv`, `force`, `vitesse`, `enRepos`, `victoires`, `boost`.
C'est la partie Modèle de l'approche MVC vue en cours. TypeScript m'avertit si un kitsune a un attribut manquant ou du mauvais type.

Choix : j'ai ajouté un attribut `id: number`.
Le nom est unique et il aurait pu servir d'identifiant. J'ai quand même préféré un `id` car :
1. L'URL est plus propre : `/kitsunes/3` au lieu d'un nom avec des espaces ou des accents encodés (`%20`, `%C3%A9`…).
2. C'est stable : si un kitsune est renommé, son id ne change pas, et les liens restent valides.


### Le service `GestionKitsunes` (`kitsunes/gestion-kitsunes.ts`)

L'énoncé laissait le choix entre un fichier JS et un service Angular. J'ai choisi le service, car :
- il est partagé par tous les écrans (une seule instance, singleton) : la liste, les détails, l'ajout et la bataille verront toujours les mêmes données ;
- il sépare la logique (dans le service) de l'affichage (dans les composants).

Organisation du service :
- `listeKitsunes` est un signal privé : seul le service peut modifier les données.
- `kitsunes` est sa version en lecture seule (`asReadonly()`) : les composants peuvent lire la liste mais pas la modifier directement.
- Pour modifier un kitsune, un composant appelle une méthode du service (ex : `booster(id)`).
- `getKitsune(id)` renvoie le kitsune correspondant ou `undefined` s'il n'existe pas (utile pour l'écran « Kitsune introuvable »).

Les 5 kitsunes de départ (A, B, C, D, E) ont des valeurs variées exprès, pour pouvoir tester tous les cas de l'énoncé : certains sont déjà boostés, un est en repos, les vitesses sont différentes, etc.

---

## Étape 2 : écran « Détails Kitsune »

### Route
```ts
{ path: 'kitsunes/:id', component: KitsuneDetail }
```
L'`id` est passé en PathParam, car il est obligatoire pour afficher un kitsune.

### Récupération du kitsune
- L'id est lu avec `route.snapshot.paramMap.get('id')`, puis converti en nombre avec `Number(...)` car l'URL renvoie toujours une chaîne.
- Le kitsune affiché est un `computed` basé sur la liste du service. Après un boost réussi, l'affichage se met à jour tout seul, sans recharger la page.
- `@if (kitsune(); as k) { ... }` affiche la fiche seulement si le kitsune existe. Si le kitsune n'existe pas, l'utilisateur est redirigé vers l'écran « Kitsune introuvable » (voir étape 6).

### Bouton « Boost »
- Probabilité : `Math.random() * 100` donne un nombre entre 0 et 100 ; s'il est inférieur à `chanceBoost` (25), le boost réussit, donc 25 % de chance. J'ai mis cette valeur dans une constante pour pouvoir la modifier facilement ensuite dans le code.
- Désactivation : un `computed` `boutonDesactive` regroupe  les 2 conditions de l'énoncé :
  1. `boostAuChargement` : le kitsune était déjà boosté à l'ouverture de la page ;
  2. `echecs >= 3` : le boost a échoué 3 fois d'affilée.
- Un message informe l'utilisateur après chaque essai (réussite, ou nombre d'essais restants).

---

## Étape 3 : écran « Liste Kitsune »

### Routes
```ts
{ path: '', redirectTo: '/kitsunes', pathMatch: 'full' },
{ path: 'kitsunes', component: KitsuneList },
{ path: 'kitsunes/:id', component: KitsuneDetail },
```
- La liste est la page d'accueil : l'URL vide `''` redirige vers `/kitsunes` (`pathMatch: 'full'` est obligatoire pour une redirection sur le chemin vide).

### Découpage en 2 composants
- `KitsuneList` (l'écran) : récupère la liste depuis le service et la parcourt avec `@for (...; track k.id)`. `track` utilise l'`id`, unique pour chaque kitsune. Le bloc `@empty` affiche un message si la liste est vide.
- `KitsuneCarte` (composant enfant) : affiche un seul kitsune, reçu du parent avec `input.required<Kitsune>()`. 

Pourquoi ce découpage ? Chaque composant a un rôle simple (l'écran gère la liste, la carte gère l'affichage d'un kitsune), et le style d'un kitsune est isolé dans son propre fichier CSS.

### Affichage
- Seuls `nom` et `enRepos` sont affichés, comme demandé.
- Chaque kitsune est un lien (`[routerLink]="['/kitsunes', id]"`) vers son écran Détails. J'ai utilisé `routerLink` plutôt qu'une navigation en TypeScript car c'est la méthode conseillée par le cours pour réagir à un clic de l'utilisateur (elle permet aussi le Ctrl+clic).
- Style des kitsunes boostés : la classe `booste` est ajoutée avec `[class.booste]="kitsune().boost"`, plus un badge « BOOST ». Même logique pour `[class.repos]` sur l'état.

---

## Étape 4 : barre de navigation

- Composant `Navigation` rangé dans `shared/`, car il n'appartient à aucune fonctionnalité en particulier : il est commun à toute l'application.
- Il est placé dans `app.html` au-dessus du `<router-outlet/>`. Comme le composant `App` est toujours affiché, la barre est visible sur tous les écrans ; seul le contenu sous la barre change selon l'URL.
- Les liens utilisent `routerLink` et `routerLinkActive="active"`, qui ajoute la classe `active` au lien de l'écran en cours pour le mettre en valeur.
- Rester en haut de l'écran : `position: sticky; top: 0;` (cours CSS : l'élément se comporte normalement puis devient « fixe » une fois le haut de l'écran atteint). J'ai choisi `sticky` plutôt que `fixed` car `fixed` sort la barre du flux de la page et elle cacherait le début du contenu. `z-index` garantit que la barre passe au-dessus du contenu qui défile.
- La barre utilise Flexbox : logo à gauche, liens à droite (`justify-content: space-between`).
- Couleur : un vert foncé (`rgb(19, 72, 5)`) pour bien distinguer la barre du contenu, et le lien actif est souligné par une `border-bottom` blanche.

---

## Étape 5 : écran « Ajout d'un Kitsune »

Route : `{ path: 'ajout', component: KitsuneAjout }`

### Choix du type de formulaire : Signal Form
J'ai choisi Signal Form car :
- c'est l'approche pensée pour les signaux, que j'utilise déjà partout (service, détails, liste) ;
Je n'ai utilisé qu'une seule approche pour ce formulaire, comme le recommande le cours.

### Fonctionnement
- `model` : un signal avec uniquement les champs saisis par l'utilisateur (`nom`, `description`, `pv`, `force`, `vitesse`).
- Le formulaire s'ouvre vide, avec seulement des `placeholder` d'exemple dans le HTML. Les textes démarrent à `''` et les nombres à `null` (« pas de valeur »), d'où le typage `number | null` du signal. Le `required` empêche de valider tant qu'un champ est vide, et `Number(...)` convertit les valeurs avant de les envoyer au service.
- `form(model, schema, { submission })` crée le formulaire ; les champs HTML sont reliés avec `[formRoot]` et `[formField]`.
- Tous les champs sont `required`, avec un message personnalisé. Les erreurs ne s'affichent que si le champ a été modifié (`dirty()`) et est invalide, pour ne pas afficher d'erreurs dès l'ouverture de la page.
- Le bouton est désactivé tant que le formulaire est invalide (`form().invalid()`).

### Valeurs par défaut
`enRepos: false`, `victoires: 0`, `boost: false` ne sont pas dans le formulaire : l'utilisateur n'a pas à les choisir. Elles sont fixées dans la méthode `ajouter()` du service, qui calcule aussi le nouvel `id` (plus grand id existant + 1). C'est le service qui garde la maîtrise de la création des données.

### Nom unique
- Le service expose `nomExiste(nom)`, qui compare les noms sans tenir compte des majuscules ni des espaces (« Lorem » et « lorem » sont considérés comme identiques).
- Dans le composant, `nomDejaPris` est un `computed` basé sur la valeur du champ `nom` : il se recalcule à chaque frappe. Le cours précise que les valeurs du Signal Form sont des signaux et qu'on peut donc utiliser `computed` pour réagir aux changements.
- Si le nom est pris : un message d'erreur s'affiche et le bouton est désactivé.
- Double sécurité : `creer()` vérifie encore le nom avant d'appeler le service, au cas où.

### Après la création
Redirection vers la liste avec `router.navigate(['/kitsunes'])`. Le cours recommande la navigation par le code TypeScript pour les redirections qui suivent un traitement (ex : une sauvegarde).

---

## Étape 6 : écran « Kitsune introuvable »

Route : `{ path: 'kitsune-introuvable', component: KitsuneIntrouvable }`

- L'écran affiche le titre « Kitsune non trouvé », le message « Oups... Le Kitsune que tu recherches n'existe pas... » et un lien `routerLink` de retour vers la liste.
- Déclenchement : dans `ngOnInit` de `KitsuneDetail`, si aucun kitsune ne correspond à l'id de l'URL (`kitsune()` vaut `undefined`), on redirige avec `router.navigate(['/kitsune-introuvable'])`.


---

## Étape 7 : écran « Bataille »

Route : `{ path: 'bataille', component: Bataille }`. Le composant est dans son propre dossier `bataille/`, car c'est une fonctionnalité à part entière.

### Sélection des combattants
- Tous les kitsunes sont affichés, mais ceux en repos sont grisés (classe `repos`, `opacity`) et leur bouton est désactivé (`[disabled]="enCours() || k.enRepos"`). J'ai fait ce choix pour que l'utilisateur voie tous ses kitsunes et comprenne pourquoi certains ne peuvent pas combattre.
- `disponibles` est un `computed` qui filtre les kitsunes avec `enRepos` à `false`. Il sert de double sécurité : `choisir()` refuse tout kitsune qui n'en fait pas partie. Quand un kitsune passe en repos (ou en sort), l'affichage se met à jour tout seul.
- Un kitsune sélectionné affiche une coche ✔ et un fond différent (classe `selectionne`).
- `selection` est un signal contenant les id des kitsunes choisis (2 maximum). Un clic sélectionne, un 2e clic désélectionne. Au-delà de 2, le clic est ignoré.
- Le bouton « Combat ! » n'est affiché (`@if`) que lorsque 2 kitsunes sont sélectionnés.

### Pendant le combat
- Un message « Combat en cours... » s'affiche (`@if (enCours())`).
- Le bouton « Combat ! » (et les boutons de sélection) sont désactivés avec `[disabled]="enCours()"` pendant toute la durée du combat.

### Calcul du gagnant (`simulerCombat`)
- Chaque combattant est copié dans un objet `{ kitsune, pv }` (interface `Combattant`). Le combat ne fait baisser que ces PV locaux : les PV stockés dans le service ne sont jamais modifiés. C'est ce qui garantit que les PV sont remis à leur valeur initiale à la fin du combat.
- un kitsune boosté commence avec ses PV doublés.
- le plus rapide ; en cas d'égalité, tirage au sort avec `Math.random() < 0.5` (50 % de chance chacun).
- une boucle `while` tourne tant que les 2 ont des PV. À chaque tour, l'attaquant retire sa `force` aux PV du défenseur, puis les rôles s'inversent.
- `Math.max(1, force)` garantit au moins 1 point de dégât, pour qu'un kitsune avec une force de 0 ne bloque pas le combat dans une boucle infinie.
- Le gagnant est celui à qui il reste des PV.

### Fin du combat
- Résultat après 3 secondes `setTimeout(..., 3000)` .
- Le service met à jour les participants avec `terminerCombat(gagnantId, perdantId)` :
  - le perdant passe `enRepos: true`, puis un `setTimeout` de 60 000 ms (1 minute) le remet à `false`. Ce minuteur est dans le service et non dans le composant : le repos se termine même si l'utilisateur a quitté l'écran Bataille ;
  - les 2 participants repassent `boost: false` ;
  - le gagnant gagne `+1` victoire, pour que l'attribut `victoires` ait un sens.
- Les 2 participants sont dé-sélectionnés (`selection.set([])`).

---

### Palette globale avec des variables CSS (`styles.css`)
Toutes mes couleurs sont définies une seule fois dans `:root` puis réutilisées partout avec `var(--...)`. Changer une couleur dans `styles.css` met à jour toute l'application.

| Variable | Valeur | Rôle |
|---|---|---|
| `--couleur-principale` | `red` | titres, bordures, boutons |
| `--couleur-fond` | `lightgray` | fond des pages |
| `--couleur-carte` | `white` | fond des cartes |
| `--couleur-texte` | `black` | texte |
| `--couleur-boost` | `blue` | tout ce qui signale un kitsune boosté |
| `--couleur-desactive` | `gray` | boutons désactivés |
| `--espacement` | `1rem` | marges et espacements |
| `--arrondi` | `8px` | coins arrondis |

### Écran Détails (`kitsune-detail.css`)
- Box model (`max-width`, `margin: auto`, `padding`, `border`, `border-radius`) pour une fiche centrée.
- Grid (`grid-template-columns: 1fr 1fr`) pour afficher les attributs sur 2 colonnes.
- Kitsune boosté : la classe `booste` est ajoutée dynamiquement avec `[class.booste]="k.boost"`, et un badge « BOOST » apparaît. Le style change donc automatiquement selon la donnée.
- Pseudo-classes `:hover` (survol) et `:disabled` (bouton grisé + curseur `not-allowed`).
  Le blocage du clic est géré par le HTML (`[disabled]`) ; le CSS ne gère que l'apparence. J'ai évité le style en ligne pour garder la séparation structure (HTML) / apparence (CSS).

### Écrans Liste et Bataille
- Flexbox en colonne (`flex-direction: column` + `gap`) pour empiler les kitsunes, centrés avec `max-width` + `margin: 0 auto`.
- Chaque carte est en `display: flex` avec `justify-content: space-between` : nom (et badge) à gauche, état ou statistiques à droite.
- États visuels pilotés par les données grâce aux classes dynamiques : `booste` (bordure bleue + badge), `repos` (texte gris italique dans la liste, carte grisée avec `opacity` dans la bataille), `selectionne` (fond vert clair + coche ✔).

### Images
- Les images (`accueil.webp` sur la liste, `combat.webp` sur la bataille) sont dans le dossier `public/`, servi par Angular à la racine du site : on les appelle donc avec `src="accueil.webp"`.
- Noms de fichiers simples, en minuscules, sans accent ni espace, pour éviter les problèmes d'URL.
- Chaque image a un attribut `alt` (accessibilité).
- CSS : `display: block` + `margin: 0 auto` pour centrer l'image (règle du box model : les marges `auto` à gauche et à droite se partagent l'espace restant), `object-fit: cover` avec une hauteur fixe pour recadrer l'image sans la déformer.
- Chaque composant a son propre fichier CSS (encapsulation Angular) : la règle `.banniere` est donc présente dans `kitsune-list.css` et dans `bataille.css`.

---
