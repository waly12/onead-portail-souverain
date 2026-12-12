# Manuel de la régie ONEAD — Super-administrateur

> Pour : les comptes **Super-administrateur** de la régie du site **onead.dj**.
> Vous avez tous les droits d'un administrateur, **plus** la gestion des comptes (rubrique **Agents**).
> Pour le travail sur le contenu, suivez le [Manuel Administrateur et Éditeur](./MANUEL-REGIE-ADMIN.md) : tout s'y applique à vous.

---

## 1. Accès à la régie

- La régie s'ouvre par l'**adresse secrète de la régie**, choisie à l'installation (paramètre ADMIN_PATH). C'est vous qui la communiquez aux agents. Ne la publiez nulle part.
- Connexion, mot de passe oublié, double authentification et déconnexion automatique après 30 minutes d'inactivité : voir le Manuel Administrateur, sections 1 et 2.
- **Activez la double authentification sur votre compte.** C'est le compte le plus sensible de la régie.

---

## 2. Les trois rôles

| Rôle | Contenu courant | Rubriques institutionnelles et Réglages | Comptes |
|---|---|---|---|
| **Éditeur** | Crée ; modifie et supprime ses propres contenus | Lecture seule | Aucun accès |
| **Administrateur** | Tout | Tout | Voit la liste des agents, sans rien modifier |
| **Super-administrateur** | Tout | Tout | Crée, modifie, active, désactive, supprime |

- Dans la régie, vous attribuez seulement **Éditeur** ou **Administrateur**.
- Le statut de **Super-administrateur** ne se donne pas depuis la régie. Il est réglé lors de l'installation.
- Les règles sont appliquées par le serveur : un bouton masqué ne peut pas être contourné.

---

## 3. La rubrique Agents

Menu de gauche → **Administration** → **Agents**.

Chaque compte affiche sa photo ou ses initiales, son nom, sa fonction, son e-mail, son **rôle** et un statut : **Actif** (vert) ou **Inactif** (rouge). Votre propre compte porte la mention **« Vous »**. Les comptes les plus récents sont en haut.

Un administrateur voit la même liste avec un bouton **œil « Consulter la fiche »** : lecture seule, mot de passe masqué.

### 3.1 Créer un compte
1. **Nouvel agent**.
2. **E-mail professionnel** (obligatoire) : il sert d'identifiant de connexion.
3. **Rôle** : Éditeur ou Administrateur.
4. Facultatif : nom affiché, fonction, téléphones, e-mail personnel, bio, photo.
5. **Créer l'agent**. Un **mot de passe temporaire** s'affiche **une seule fois**.
6. **Copier**, puis **J'ai noté**. Transmettez-le à la personne par un canal sûr.
7. À sa première connexion, l'agent doit choisir son propre mot de passe.

Si l'e-mail existe déjà, la création est refusée.

**Mot de passe temporaire perdu** : il ne peut plus être affiché. L'agent utilise **« Mot de passe oublié ? »** sur l'écran de connexion. Sinon, supprimez le compte et recréez-le.

### 3.2 Désactiver ou réactiver un compte
- **Désactiver** (avec confirmation) : le compte ne peut plus se connecter. Statut **Inactif**.
- **Activer** : rend l'accès. Statut **Actif**.
- Vous ne pouvez pas désactiver votre propre compte.

### 3.3 Modifier un compte
Icône **crayon** → rôle, nom, fonction, téléphones, e-mail personnel, bio, photo → **Enregistrer**.
- L'e-mail de connexion n'est pas modifiable.
- **Le dernier administrateur ne peut pas être rétrogradé en éditeur.** La régie affiche : « Impossible : c'est le dernier administrateur de la régie. »

### 3.4 Supprimer un compte
Icône **poubelle** → confirmation. Le compte et sa fiche sont supprimés **définitivement**. Il n'y a pas de corbeille pour les comptes.
Vous ne pouvez pas supprimer votre propre compte.

---

## 4. Bonnes pratiques

- ✅ **Un compte = une personne.** Jamais de compte partagé.
- ✅ **Le rôle le plus faible suffisant** : Éditeur pour alimenter le contenu, Administrateur pour gérer tout le site.
- ✅ **Désactivez** plutôt que supprimer lors d'un départ ou d'une suspension : c'est réversible.
- ✅ Supprimez seulement les comptes de test ou créés par erreur.
- ✅ Transmettez le mot de passe temporaire en main propre ou par un canal sûr, jamais en clair dans un e-mail si possible.
- ✅ Demandez à chaque agent d'**activer la double authentification** (bouton « Sécuriser mon compte »).
- ✅ Gardez **au moins deux administrateurs actifs** pour ne jamais bloquer la régie.
- ✅ Revoyez la liste des agents régulièrement : désactivez les comptes qui ne servent plus.
- ❌ Ne communiquez jamais l'adresse de la régie en dehors des agents.

---

## 5. En cas de besoin

- **Contenu et rubriques** : [Manuel Administrateur et Éditeur](./MANUEL-REGIE-ADMIN.md), ou **Guide utilisateurs** dans le menu de la régie.
- **Agent qui a perdu son téléphone** (double authentification) ou **problème technique** : contactez le service informatique de l'ONEAD.
