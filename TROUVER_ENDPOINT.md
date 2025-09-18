# Trouver le Bon Endpoint des Lignes

## Problème identifié
L'endpoint `https://localhost:5001/api/invoicelines/47355998-7ece-4f82-8319-4c1a488f6972` retourne une erreur 404.

## Solutions possibles

### 1. Vérifier la structure de la facture
Les lignes peuvent être directement dans la facture. Testez cette URL :
```
https://localhost:5001/api/invoice/47355998-7ece-4f82-8319-4c1a488f6972
```

### 2. Endpoints possibles pour les lignes
Testez ces URLs dans votre navigateur :

#### Option A : Endpoint original
```
https://localhost:5001/api/invoiceline/47355998-7ece-4f82-8319-4c1a488f6972
```

#### Option B : Endpoint avec /lines
```
https://localhost:5001/api/invoice/47355998-7ece-4f82-8319-4c1a488f6972/lines
```

#### Option C : Endpoint avec /lignes
```
https://localhost:5001/api/invoice/47355998-7ece-4f82-8319-4c1a488f6972/lignes
```

### 3. Comment tester

1. **Copiez une URL** ci-dessus
2. **Collez-la dans votre navigateur**
3. **Appuyez sur Entrée**
4. **Vérifiez la réponse** :
   - Si vous voyez du JSON : ✅ L'endpoint fonctionne
   - Si vous voyez une erreur 404 : ❌ L'endpoint n'existe pas

### 4. Structure attendue

#### Si les lignes sont dans la facture
```json
{
  "id": "47355998-7ece-4f82-8319-4c1a488f6972",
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

#### Si les lignes sont dans un endpoint séparé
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

### 5. Actions après le test

#### Si vous trouvez les lignes dans la facture
- ✅ Le problème est résolu
- Les lignes s'afficheront automatiquement

#### Si vous trouvez un endpoint qui fonctionne
- ✅ Dites-moi quelle URL fonctionne
- Je modifierai le code pour utiliser le bon endpoint

#### Si aucun endpoint ne fonctionne
- ❌ Le backend ne retourne pas les lignes
- Il faut vérifier la configuration du backend

## Test rapide

1. **Ouvrez votre navigateur**
2. **Testez cette URL** :
   ```
   https://localhost:5001/api/invoice/47355998-7ece-4f82-8319-4c1a488f6972
   ```
3. **Dites-moi ce que vous voyez**

Cela nous dira immédiatement si les lignes sont dans la facture ou s'il faut chercher ailleurs.
