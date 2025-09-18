# Test des Lignes de Facture

## Problème
Les lignes de facture ne se chargent pas depuis la base de données.

## Solution de test

### 1. Bouton "Test API" (icône code rouge)
Ce bouton va :
- ✅ Récupérer la facture complète
- ✅ Afficher toutes les propriétés dans la console
- ✅ Tester 5 URLs différentes pour les lignes
- ✅ Afficher les résultats dans la console

### 2. Étapes de test

1. **Ouvrir les outils de développement** (F12)
2. **Aller dans l'onglet Console**
3. **Accéder à une facture** dans votre application
4. **Cliquer sur le bouton "Test API"** (icône code rouge)
5. **Vérifier les messages dans la console**

### 3. Messages attendus

#### ✅ Succès
```
=== TEST API ===
ID de la facture: [ID]
=== DONNÉES FACTURE ===
Facture complète: { ... }
Lignes dans facture: [ ... ]
Toutes les propriétés: [ ... ]
✅ URL 1 (https://localhost:5001/api/invoiceline/[ID]): [ ... ]
```

#### ❌ Échec
```
❌ URL 1 (https://localhost:5001/api/invoiceline/[ID]): 404
❌ URL 2 (https://localhost:5001/api/invoice/[ID]/lines): 404
```

### 4. URLs testées

Le système teste automatiquement :
1. `https://localhost:5001/api/invoiceline/{ID}`
2. `https://localhost:5001/api/invoice/{ID}/lines`
3. `https://localhost:5001/api/invoice/{ID}/lignes`
4. `https://localhost:5001/api/invoicelines?invoiceId={ID}`
5. `https://localhost:5001/api/invoicelines/{ID}`

### 5. Structure des données attendue

#### Dans la facture
```json
{
  "id": "123",
  "lines": [
    {
      "designation": "Prestation 1",
      "quantite": 1,
      "puht": 100,
      "remise": 0
    }
  ]
}
```

#### Ou dans un endpoint séparé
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

### 6. Actions après le test

#### Si les lignes sont dans la facture
- ✅ Le problème est résolu
- Les lignes s'afficheront automatiquement

#### Si aucune URL ne fonctionne
- ❌ L'API backend ne retourne pas les lignes
- Il faut vérifier le backend

#### Si une URL fonctionne
- ✅ On sait quelle URL utiliser
- On peut ajuster le code

## Test manuel

Vous pouvez aussi tester directement dans le navigateur :
- `https://localhost:5001/api/invoice/[ID_DE_VOTRE_FACTURE]`
- `https://localhost:5001/api/invoiceline/[ID_DE_VOTRE_FACTURE]`

Remplacez `[ID_DE_VOTRE_FACTURE]` par l'ID réel de votre facture.
