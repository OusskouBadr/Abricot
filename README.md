# Abricot — Gestion de projet collaboratif

Abricot est une application web de gestion de projets collaboratifs
développée dans le cadre de la formation Développeur d'application
React chez OpenClassrooms.

Elle permet de gérer des projets, de collaborer sur des tâches et de
générer automatiquement des suggestions de tâches grâce à
l'intelligence artificielle.

## Fonctionnalités

- Inscription, connexion et gestion du profil.
- Création, modification et suppression de projets.
- Gestion des contributeurs et des permissions.
- Gestion des tâches, des échéances et des statuts.
- Assignation de tâches et ajout de commentaires.
- Tableau de bord personnel : liste, Kanban et projets.
- Vue calendrier, recherche et filtrage des tâches.
- Génération de tâches par intelligence artificielle.
- Interface responsive et navigation au clavier.

## Technologies utilisées

| Technologie | Utilisation |
| --- | --- |
| Next.js | Framework frontend et routes API |
| React | Développement des composants |
| TypeScript | Typage statique |
| Tailwind CSS | Mise en forme et responsive |
| Groq API | Génération de tâches avec le modèle GPT-OSS 20B |
| ESLint | Analyse de la qualité du code |
| Prettier | Formatage du code |

Le backend est fourni par OpenClassrooms et repose sur Node.js,
Express, Prisma et SQLite.

## Installation

### Prérequis

- Node.js
- npm
- Git
- Une clé API Groq pour utiliser la génération de tâches par IA

### 1. Cloner le projet

```bash
git clone https://github.com/OusskouBadr/Abricot.git
cd Abricot
```

### 2. Configurer le backend

```bash
cd backend
npm install
```

Copier le fichier `.env.example` vers `.env` et modifier la valeur
de `JWT_SECRET` avec une clé secrète personnelle.

Initialiser la base de données :

```bash
npx prisma generate
npx prisma migrate deploy
```

Pour disposer de données de démonstration :

```bash
npm run seed
```

Attention : le script de seed supprime les données existantes
avant d'insérer les données de démonstration.

Démarrer le backend :

```bash
npm run dev
```

Le backend est accessible sur http://localhost:8000.

La documentation Swagger est disponible sur
http://localhost:8000/api-docs.

### 3. Configurer le frontend

Dans un second terminal, depuis la racine du projet :

```bash
cd frontend
npm install
```

Copier le fichier `.env.example` vers `.env.local` et renseigner
les variables d'environnement :

```env
API_URL=http://127.0.0.1:8000
GROQ_API_KEY=votre_cle_api
```

La clé API Groq est disponible depuis https://console.groq.com.

Elle est utilisée uniquement côté serveur et ne doit jamais
être publiée sur GitHub.

Démarrer le frontend :

```bash
npm run dev
```

L'application est accessible sur http://localhost:3000.

## Comptes de démonstration

Après avoir exécuté le script de seed :

| Utilisateur | Email |
| --- | --- |
| Emma Rousseau | emma@example.com |
| Alice Martin | alice@example.com |
| Bob Dupont | bob@example.com |

Mot de passe des comptes de démonstration : `P@ssword123`

## Architecture

```text
frontend/
├── app/          # Pages, layouts et routes API Next.js
├── components/   # Composants React réutilisables
├── lib/          # Fonctions utilitaires et appels API
├── public/       # Images et icônes
└── types/        # Types TypeScript
```

Les routes API Next.js servent d'intermédiaire entre le frontend,
le backend Abricot et l'API Groq.

L'authentification repose sur un JWT stocké dans un cookie HTTP-only.

## Qualité du code

Depuis le dossier `frontend` :

```bash
# Analyse du code
npm run lint

# Vérification TypeScript
npx tsc --noEmit

# Vérification du formatage
npm run format:check

# Formatage du code
npm run format

# Compilation de production
npm run build

# Démarrage en production
npm run start
```

## Accessibilité

L'application intègre des formulaires accessibles, des attributs ARIA,
une navigation au clavier et une gestion du focus dans les modales.

Un audit Lighthouse a obtenu un score d'accessibilité de 96/100
sur une page de projet. Certains contrastes de la maquette d'origine
restent à améliorer pour atteindre la conformité WCAG 2.1 AA.

## Auteur

Badr Ousskou — Projet réalisé dans le cadre de la formation
Développeur d'application React chez OpenClassrooms.