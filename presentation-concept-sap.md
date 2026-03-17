# Concepts à Expliquer lors de la Présentation (SAP CIAM & FIDO2)

Ce document contient les notes et les explications conceptuelles que vous pouvez utiliser pendant votre présentation orale pour expliquer à votre audience ce qui se passe **en arrière-plan** avec SAP Customer Data Cloud (Gigya) et l'authentification "Passwordless" (sans mot de passe).

---

## 1. Introduction : Qu'est-ce que SAP CIAM ?
*« Dans notre application, nous utilisons SAP Customer Data Cloud (anciennement Gigya) qui est une solution de **CIAM** (Customer Identity and Access Management). Son rôle est de gérer l'identité des utilisateurs de manière sécurisée et fluide. Pour cette démo, nous avons activé la fonctionnalité **Passwordless** (sans mot de passe) basée sur le standard **FIDO2 / WebAuthn** pour utiliser la reconnaissance faciale. »*

## 2. Le Concept de l'Enregistrement (Register)

**Ce qu’on voit à l’écran :**
L’utilisateur clique sur "Créer un compte", la caméra s'allume et scanne le visage. 

**Ce qu’il se passe en arrière-plan (à expliquer) :**
1. **Appel à SAP :** Notre code JavaScript appelle la fonction `gigya.fido.register()`.
2. **Action du navigateur :** SAP ne prend pas de photo ! Il demande à l'ordinateur/smartphone de l'utilisateur de procéder à une vérification (ex: Windows Hello, Apple Face ID).
3. **Création des Clés Cryptographiques :**
   - Une fois le visage validé par l'appareil, le système génère une **paire de clés** (une clé privée et une clé publique).
   - **La Clé Privée :** Reste enfermée physiquement et d'une manière ultra-sécurisée sur l'appareil de l'utilisateur (ordinateur ou smartphone). Elle ne bougera jamais de là.
   - **La Clé Publique :** Est envoyée par le navigateur aux serveurs de **SAP CIAM**. SAP va la sauvegarder dans le profil cloud de l'utilisateur.

*« Résultat : SAP a enregistré la clé publique de l'utilisateur sans même connaître son mot de passe ou sans avoir de copie de sa photo. De notre côté, l'application locale a associé son visage à son compte de manière sécurisée. »*

## 3. Le Concept de la Connexion (Login Passwordless)

**Ce qu’on voit à l’écran :**
L'utilisateur clique sur "Suivant", la caméra regarde son visage et la connexion réussit instantanément.

**Ce qu’il se passe en arrière-plan (à expliquer) :**
1. **Appel au Login :** Notre application appelle `gigya.fido.login()`.
2. **Le Défi (Challenge) :** SAP CIAM, depuis ses serveurs, renvoie un "défi cryptographique" (un message secret codé).
3. **Validation Locale :** Le système de l'ordinateur demande à l'utilisateur de regarder la caméra pour déverrouiller l'accès. 
4. **Signature de la Clé :** Une fois le visage reconnu par la machine, la machine utilise la **Clé Privée** (fermée dans l'ordinateur) pour "signer" le défi de SAP.
5. **Vérification par SAP :** La signature est renvoyée aux serveurs de SAP. SAP utilise la **Clé Publique** (enregistrée lors de la création du compte) pour vérifier cette signature. Si la signature est la bonne, le serveur valide l'identité.

## 4. Conclusion de la Présentation

Pour terminer avec un argument fort devant votre classe ou votre jury : 

> *« Grâce au SDK FIDO de SAP CIAM, nous obtenons une sécurité "Zéro Trust". Il n'y a plus de mots de passe qui peuvent être volés sur nos bases de données. De plus, pour rassurer nos clients concernant le respect de la vie privée, les données biométriques (le scan complet du visage) ne quittent **jamais** l'appareil physique de l'utilisateur. SAP gère uniquement de la cryptologie de haut niveau, le tout de manière sans couture pour le client final. »*

---

### Résumé des Méthodes Utilisées dans le Code (`script.js`)
Pendant que vous montrez le code, vous pouvez indiquer ces lignes :
- `gigya.fido.register()` : Méthode du SDK pour initier la création d'informations d'identification biométriques.
- `gigya.fido.login()` : Méthode du SDK pour s'authentifier sans mot de passe via l'appareil enregistré.
