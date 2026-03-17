# Comment récupérer la Clé API SAP Customer Data Cloud (Gigya)

Pour intégrer cette application de démonstration avec une **véritable instance SAP CIAM (Gigya)**, vous avez besoin d'une **API Key** (Clé API) associée à un site (SiteKey / ApiKey) sur la console SAP.

Voici les étapes détaillées pour récupérer cette clé pour vos études :

## Étape 1 : Accéder à la Console SAP CDC (Gigya)

1. Connectez-vous à la **SAP Customer Data Cloud Console** (anciennement Gigya Console). 
   - L'URL dépend de votre Data Center (US, EU, AU, etc.). Exemple pour l'Europe : `https://console.eu1.gigya.com`
   - Si vous n'avez pas de compte, vous devrez demander un accès *Partner* ou *Developer* via le portail SAP ou via votre organisation/école.

## Étape 2 : Sélectionner ou Créer un Site

1. Sur le tableau de bord principal (Dashboard), vous verrez la liste de vos sites.
2. Si vous avez déjà un site configuré pour votre projet, cliquez dessus.
3. Si vous n'en avez pas :
   - Cliquez sur **Create Site** (ou *Add Site*).
   - Entrez un domaine de base (par exemple `localhost` pour les tests locaux, ou un nom de domaine valide).
   - Configurez le *Data Center* approprié.

## Étape 3 : Récupérer l'API Key

1. Une fois dans la configuration du site, allez dans **Site Settings** (Paramètres du site).
2. Cherchez la section **Site Application Key** ou simplement **API Key**.
3. Vous y trouverez une longue chaîne de caractères qui ressemble généralement à ceci : `3_abcd1234efgh5678ijkl90...`
4. **Copiez cette clé.**

## Étape 4 : Intégrer la Clé dans le Code (Pour un vrai projet)

Dans un contexte de production ou pour finaliser la démo avec le vrai serveur SAP, vous devrez charger le SDK JavaScript de Gigya dans votre fichier `index.html` en utilisant cette clé API :

```html
<!-- Ajoutez cette balise dans le <head> de votre index.html -->
<script src="https://cdns.eu1.gigya.com/js/gigya.js?apiKey=VOTRE_CLE_API_ICI"></script>
```

*(Assurez-vous de remplacer `eu1` par votre vrai Data Center et `VOTRE_CLE_API_ICI` par la clé copiée).*

## Étape 5 : Activer WebAuthn / FIDO2 (Biométrie) dans SAP CIAM

Pour que la biométrie fonctionne correctement via le SDK SAP :
1. Allez dans **Identity > WebAuthn FIDO Configuration** dans la console Gigya.
2. Définissez le **Relying Party ID (RP ID)**. Pour les tests locaux, ce sera `localhost`.
3. Assurez-vous d'avoir configuré les politiques de mot de passe ou les méthodes d'authentification sans mot de passe (Passwordless Authentication).

---
*Note : Le fichier `script.js` fourni dans cette démo simule le comportement du SDK Gigya et appelle directement l'API native du navigateur (`navigator.credentials.create`) pour des raisons de démonstration pratique hors ligne. Pour une intégration "réelle", il faudra utiliser les méthodes `gigya.fido.register()` et `gigya.fido.login()` fournies par le SDK officiel.*
