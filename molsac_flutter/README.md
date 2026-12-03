# 📱 Application Mobile Mol Sac (مول الصاك) - Flutter

Application mobile officielle de **Mol Sac (مول الصاك)** — Maroquinerie de luxe & accessoires à **Tétouan, Maroc** (قيسارية الحمامة، محل رقم 6).

---

## ✨ Fonctionnalités Incluses

1. **Catalogue Produits Luxe (Black & Gold)** :
   - Synchronisation en temps réel avec l'API Next.js `/api/products`.
   - Filtres par catégories : Sacs, Chaussures, Châles, Foulards, Accessoires.
   - Recherche instantanée par nom (français et arabe) et description.
   - Badge "مميز ★" (Featured) et gestion des stocks en direct.

2. **Détails Produit & Galerie** :
   - Galerie photos interactive plein écran.
   - Prix affiché en Dirhams marocains (MAD).
   - Description bilingue (Arabe / Français).
   - Bouton de mise en favoris sauvegardé en mémoire.

3. **Commandes & Expédition au Maroc** :
   - **Commande WhatsApp directe** : Message pré-rempli en Darija/Français avec le nom de l'article, son prix, la photo et les coordonnées.
   - **Formulaire de commande dans l'app** : Nom complet, numéro marocain (06/07...), ville & adresse de livraison, paiement à la livraison (Cash on Delivery).
   - Envoi direct vers l'API Next.js `/api/orders` visible dans l'espace Admin.

4. **Localisation GPS & Boutique Physique** :
   - Adresse physique : Kissaria Al Hamama, Magasin N°6, Tétouan.
   - Coordonnées GPS exactes : `35.569764597671984, -5.385411343500036`.
   - Bouton direct **Google Maps** (calcul d'itinéraire).
   - Bouton direct **Waze**.
   - Appel direct (`0712-128124`) et lien Instagram (`@mol_sac44`).

---

## 🚀 Guide d'Installation & Lancement

### 1. Installer Flutter sur Mac (si pas encore installé)
Dans votre terminal :
```bash
brew install --cask flutter
```

Vérifiez ensuite l'installation :
```bash
flutter doctor
```

### 2. Accéder au dossier du projet Flutter
```bash
cd /Users/prodmeat/Desktop/molsac/molsac_flutter
```

### 3. Installer les dépendances
```bash
flutter pub get
```

### 4. Lancer l'application
- **Sur simulateur iOS** :
  ```bash
  open -a Simulator
  flutter run
  ```

- **Sur émulateur Android** :
  ```bash
  flutter run
  ```

- **Sur le Web / Chrome** :
  ```bash
  flutter run -d chrome
  ```

---

## 🌐 Configuration de l'API (Backend)

Par défaut, l'application pointe sur le serveur Next.js :
- **iOS Simulator & Web** : `http://localhost:3000`
- **Android Emulator** : `http://10.0.2.2:3000`

Pour déployer en production, modifiez l'URL de base dans :
[lib/core/constants/strings.dart](lib/core/constants/strings.dart#L25)
