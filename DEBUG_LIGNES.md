# Guide de Débogage - Lignes de Facture

## Problème
Les lignes de facture ne s'affichent pas dans le composant de détail.

## Solutions implémentées

### 1. Amélioration de la récupération des données
- ✅ Modification de `GetById()` pour récupérer les lignes
- ✅ Essai de plusieurs URLs d'API pour les lignes
- ✅ Gestion d'erreur avec fallback

### 2. Outils de débogage ajoutés
- ✅ Bouton "Debug Lignes" (icône bug rouge)
- ✅ Bouton "Recharger" (icône sync vert)
- ✅ Logs détaillés dans la console
- ✅ Message d'erreur si aucune ligne trouvée

## Comment diagnostiquer

### Étape 1: Vérifier la console
1. Ouvrir les outils de développement (F12)
2. Aller dans l'onglet Console
3. Cliquer sur le bouton "Debug Lignes" (bug rouge)
4. Vérifier les messages :
   - "Récupération de la facture avec ID: [ID]"
   - "Facture reçue: [objet]"
   - "Lignes reçues: [tableau]"
   - "Lignes finales à utiliser: [tableau]"

### Étape 2: Tester les URLs d'API
Le système essaie automatiquement ces URLs :
1. `https://localhost:5001/api/invoiceline/{ID}`
2. `https://localhost:5001/api/invoice/{ID}/lines`
3. `https://localhost:5001/api/invoice/{ID}/lignes`
4. `https://localhost:5001/api/invoicelines?invoiceId={ID}`
5. `https://localhost:5001/api/invoicelines/{ID}`

### Étape 3: Vérifier la structure des données
Les lignes peuvent être dans :
- `facture.lignes`
- `facture.Lines`
- `facture.lines`

## Messages d'erreur possibles

### "Aucune ligne de facture trouvée"
- Les lignes ne sont pas dans la facture
- L'API ne retourne pas les lignes
- Problème de mapping des données

### "Échec de l'URL"
- L'endpoint n'existe pas
- Problème de CORS
- Erreur 404/500

## Actions à effectuer

1. **Cliquer sur "Debug Lignes"** pour voir les données
2. **Cliquer sur "Recharger"** pour forcer le rechargement
3. **Vérifier la console** pour les erreurs
4. **Tester l'API directement** dans le navigateur

## URLs à tester manuellement
Remplacez `{ID}` par l'ID de votre facture :
- `https://localhost:5001/api/invoice/{ID}`
- `https://localhost:5001/api/invoiceline/{ID}`

## Structure attendue des lignes
```json
[
  {
    "designation": "Prestation 1",
    "quantite": 1,
    "puht": 100,
    "remise": 0
  }
]
```
