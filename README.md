# BestOf App

Application Angular avec gestion d'utilisateurs et authentification.

## Authentification

L'application inclut un système d'authentification. Voir [AUTH_README.md](AUTH_README.md) pour les identifiants de démonstration.

## Déploiement GitHub Pages

Pour publier les changements sur https://mfasolutions.github.io/bestof-app/ :

### Configuration GitHub Pages
1. Allez sur https://github.com/MfaSolutions/bestof-app/settings/pages
2. Sous "Source", sélectionnez "Deploy from a branch"
3. Choisissez la branche `gh-pages` et le dossier `/ (root)`
4. Sauvegardez les changements

### Processus de déploiement

La publication du code sur `master` ne met pas automatiquement à jour le site : il faut aussi lancer `npm run deploy`. Cette commande compile Angular en mode production avec le chemin GitHub Pages, puis publie les fichiers générés sur la branche `gh-pages`.

### Exemple : modifier la couleur d'un bouton

1. Créez une branche à partir de `master` à jour :

   ```bash
   git switch master
   git pull origin master
   git switch -c couleur-bouton
   ```

2. Modifiez la couleur du bouton dans le fichier de style concerné, puis vérifiez que l'application compile :

   ```bash
   npm run build
   ```

3. Enregistrez et poussez votre branche :

   ```bash
   git add .
   git commit -m "Change la couleur du bouton"
   git push -u origin couleur-bouton
   ```

4. Ouvrez une Pull Request sur GitHub et fusionnez-la dans `master`.

5. Récupérez la version fusionnée, puis déployez-la depuis le dossier du projet :

   ```bash
   git switch master
   git pull origin master
   npm run deploy
   ```

6. Attendez la fin du déploiement GitHub Pages, puis rechargez le site. Si l'ancienne version s'affiche encore, forcez le rechargement avec `Ctrl+F5`.

### Déploiement manuel

Si vos changements sont déjà sur `master`, les étapes nécessaires sont :

```bash
# Depuis le dossier du projet, avec master à jour
npm run deploy
```

`npm run deploy` reconstruit également l'application avant la publication. `npm run build` seul vérifie la compilation, mais ne met pas le site en ligne.
