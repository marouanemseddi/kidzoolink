# StagePro - Gestion de Factures

Application Angular pour la gestion de factures avec export PDF.

## Fonctionnalités

- Gestion des factures
- Gestion des clients
- Export PDF des factures
- Interface moderne et responsive

## Export PDF

L'export PDF a été corrigé et amélioré. Voici comment l'utiliser :

### Fonctionnement

1. **Accédez à une facture** : Cliquez sur une facture dans la liste pour voir ses détails
2. **Cliquez sur le bouton PDF** : Le bouton avec l'icône PDF dans la barre d'outils
3. **Le PDF se télécharge automatiquement** : Le fichier sera nommé `facture-[numéro].pdf`

### Caractéristiques du PDF

Le PDF généré inclut :
- **En-tête professionnel** avec logo Kidzoolink
- **Informations de la société** (matricule fiscal, téléphone, adresse)
- **Numéro de facture** en évidence
- **Informations client** (nom, adresse, matricule fiscal)
- **Tableau détaillé** des prestations avec :
  - Désignation
  - Quantité
  - Prix unitaire HT
  - Remise
  - Total HT par ligne
- **Récapitulatif** avec :
  - Total HT
  - TVA 19%
  - Timbre fiscal
  - **Total TTC en gras**
- **Montant payé**
- **Montant en lettres** (ex: "cent dinars et cinquante millimes")
- **Pied de page** avec date et signature

### Résolution des problèmes

Si l'export PDF ne fonctionne pas :

1. **Vérifiez la console** : Ouvrez les outils de développement (F12) et regardez les messages d'erreur
2. **Assurez-vous qu'une facture est sélectionnée** : Le bouton PDF n'est actif que si une facture est chargée
3. **Vérifiez les données** : Les lignes de facture doivent être chargées correctement

### Dépendances

L'export PDF utilise :
- `pdfmake` : Génération de PDF
- `html-to-pdfmake` : Conversion HTML vers PDF (non utilisé dans la version actuelle)

## Installation

```bash
npm install
```

## Démarrage

```bash
npm start
```

## Build

```bash
npm run build
```

## Structure du projet

```
src/
├── app/
│   ├── detail/           # Composant de détail avec export PDF
│   ├── services/         # Services API
│   ├── components/       # Composants réutilisables
│   └── ...
└── ...
```
