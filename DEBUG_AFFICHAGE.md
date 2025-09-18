# Debug Affichage des Lignes

## Problème
Les lignes sont affichées dans la console mais pas dans le composant de détail.

## Solutions implémentées

### 1. Correction du timing
- ✅ **Méthode `finaliserChargement()`** : Assure que tout est chargé avant de désactiver le formulaire
- ✅ **Délai de 100ms** : Permet à Angular de détecter les changements
- ✅ **Logs détaillés** : Affiche le nombre de lignes à chaque étape

### 2. Outils de debug
- ✅ **Bouton "Forcer Affichage"** (icône œil) : Force l'affichage des lignes
- ✅ **Bouton dans le tableau** : Permet de forcer l'affichage directement
- ✅ **Informations de debug** : Affiche le nombre de lignes dans le template

### 3. Amélioration du template
- ✅ **Debug en temps réel** : Affiche `lignes.controls.length` et `selectedFacture.lignes.length`
- ✅ **Bouton de secours** : Permet de forcer l'affichage même si le chargement échoue

## Comment diagnostiquer

### Étape 1: Vérifier la console
1. **Ouvrir les outils de développement** (F12)
2. **Aller dans l'onglet Console**
3. **Accéder à une facture**
4. **Vérifier les messages** :
   - "Lignes trouvées: [nombre]"
   - "FormArray créé avec [nombre] lignes"
   - "Finalisation du chargement..."

### Étape 2: Utiliser les boutons de debug
1. **Cliquer sur "Forcer Affichage"** (icône œil)
2. **Vérifier la console** pour les détails
3. **Cliquer sur le bouton dans le tableau** si aucune ligne n'apparaît

### Étape 3: Vérifier le template
Le template affiche maintenant :
- `Debug: X lignes chargées` (lignes dans le formulaire)
- `selectedFacture.lignes: Y` (lignes dans selectedFacture)

## Messages de debug

### ✅ Succès
```
Lignes trouvées: 2
FormArray créé avec 2 lignes
Finalisation du chargement...
Nombre de lignes dans le formulaire: 2
```

### ❌ Problème
```
Lignes trouvées: 0
FormArray créé avec 0 lignes
```

## Actions à effectuer

### Si les lignes sont dans la console mais pas affichées
1. **Cliquer sur "Forcer Affichage"**
2. **Vérifier que le formulaire est activé**
3. **Regarder les logs de finalisation**

### Si aucune ligne n'est trouvée
1. **Cliquer sur "Test API"** pour vérifier les données
2. **Vérifier la structure des données** dans la console
3. **Tester l'URL de l'API** directement

## Test rapide

1. **Accédez à une facture**
2. **Cliquez sur "Forcer Affichage"** (icône œil)
3. **Vérifiez la console**
4. **Dites-moi ce que vous voyez**

Cela nous dira exactement où est le problème dans le processus d'affichage.

