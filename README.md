# Stratum — impression 3D à la demande

Application web complète pour un service d'impression 3D, avec deux parcours :

1. **J'ai mon fichier 3D** (`/upload`) : dépôt d'un fichier STL, OBJ, 3MF, STEP/STP ou PLY (50 Mo max), aperçu 3D interactif, calcul automatique des dimensions et du volume, choix des options (matériau, couleur, finition, quantité, délai, notes) et estimation de prix en direct.
2. **Je veux que vous le créiez** (`/demande`) : description du besoin, type d'objet, dimensions, matériau, couleur, budget, niveau de détail et jusqu'à 8 images de référence.

Chaque demande est enregistrée en base, reçoit une référence (`STR-AAMMJJ-XXXXX`), affiche une page de confirmation et déclenche deux emails : une notification à l'administrateur (avec liens vers les fichiers) et un accusé de réception au client.

## Stack

- Next.js 15 (App Router) + TypeScript strict
- Tailwind CSS 4 + shadcn/ui (Radix)
- React Three Fiber + Three.js (visionneuse, galerie et hero en 3D temps réel)
- Prisma + SQLite (migrable vers PostgreSQL)
- React Hook Form + Zod (mêmes schémas côté client et serveur)
- Resend pour les emails
- Framer Motion, Lucide React, next-themes (mode clair / sombre)

## Démarrage

Prérequis : Node.js 20.9 ou plus récent.

```bash
npm install                # installe les dépendances, génère le client Prisma et copie le moteur STEP
cp .env.example .env       # puis ajustez les valeurs si besoin
npx prisma migrate dev     # crée la base SQLite prisma/dev.db
npm run dev                # http://localhost:3000
```

Sans `RESEND_API_KEY`, les emails ne sont pas envoyés mais leur contenu complet est affiché dans la console du serveur, ce qui permet de tester tout le parcours en local.

### Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` / `npm start` | Build et serveur de production |
| `npm run lint` / `npm run typecheck` | ESLint et vérification TypeScript |
| `npm run db:migrate` | Crée / applique une migration en développement |
| `npm run db:deploy` | Applique les migrations en production |
| `npm run db:studio` | Explore la base (demandes, fichiers, messages) |

## Variables d'environnement

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | `file:./dev.db` en local, URL PostgreSQL en production |
| `NEXT_PUBLIC_SITE_URL` | URL publique, utilisée dans les emails et le sitemap |
| `NEXT_PUBLIC_STORAGE_DRIVER` | `local` (disque) ou `blob` (Vercel Blob) |
| `UPLOAD_DIR` | Dossier de stockage local (défaut `storage/uploads`, hors de `public/`) |
| `BLOB_READ_WRITE_TOKEN` | Jeton Vercel Blob, requis si le driver est `blob` |
| `RESEND_API_KEY` | Clé API Resend |
| `EMAIL_FROM` | Expéditeur (domaine vérifié dans Resend) |
| `ADMIN_EMAIL` | Destinataire des notifications |

La configuration serveur est validée au démarrage (`src/lib/server/env.ts`) : une valeur invalide arrête l'application avec un message explicite.

## Architecture

```
prisma/                    schéma et migrations (User, Request, File, ContactMessage)
scripts/copy-occt.mjs      copie le moteur WebAssembly de lecture STEP dans public/vendor
src/app/                   pages (accueil, upload, demande, tarifs, materiaux, galerie, contact, confirmation)
src/app/api/               routes : uploads, uploads/blob, uploads/register, files/[id], requests, contact
src/components/            composants par domaine (layout, home, upload, demande, forms, showcase, viewer, ui)
src/hooks/                 file d'envoi de fichiers avec progression, annulation et nouvel essai
src/lib/                   catalogue, tarification, validation Zod, formatage (partagés client / serveur)
src/lib/client/            appels API, envoi de fichiers, lecture des modèles 3D
src/lib/server/            base de données, stockage, signatures de fichiers, emails, création des demandes
```

### Points clés

- **Fichiers** : envoyés dès leur sélection (avec barre de progression) puis rattachés à la demande lors de la validation. Le serveur vérifie l'extension, la taille **et la signature binaire** du contenu (STL binaire/ASCII, ZIP pour 3MF, en-tête ISO-10303-21 pour STEP, `ply`, JPEG/PNG/WEBP). Un fichier ne peut être rattaché qu'à une seule demande. Les fichiers locaux sont servis par `/api/files/[id]` (identifiants non devinables, `nosniff`).
- **Visualisation** : STL, OBJ, 3MF et PLY sont lus par les loaders Three.js ; le STEP est converti en maillage dans un Web Worker grâce à `occt-import-js` (OpenCascade compilé en WebAssembly). Le volume est calculé par la méthode des tétraèdres signés et les dimensions par la boîte englobante.
- **Prix** : `src/lib/pricing.ts` est la source unique, utilisée par l'estimation en direct, la page Tarifs et le serveur, qui recalcule le prix au lieu de faire confiance au client.
- **Anti-spam** : champ piège invisible sur tous les formulaires.

## Déploiement sur Vercel

Le système de fichiers de Vercel est éphémère et le corps des requêtes est limité à 4,5 Mo : il faut donc une base PostgreSQL et Vercel Blob.

1. **Base de données** : créez une base PostgreSQL (Vercel Postgres, Neon, Supabase…). Dans `prisma/schema.prisma`, remplacez `provider = "sqlite"` par `provider = "postgresql"`, supprimez `prisma/migrations`, puis exécutez `npx prisma migrate dev --name init` avec la nouvelle `DATABASE_URL` pour générer des migrations PostgreSQL. Committez-les.
2. **Stockage** : créez un store Vercel Blob sur le projet (la variable `BLOB_READ_WRITE_TOKEN` est ajoutée automatiquement) et définissez `NEXT_PUBLIC_STORAGE_DRIVER=blob`. Les fichiers sont alors envoyés directement du navigateur vers Blob (jusqu'à 50 Mo, en multipart), puis enregistrés et vérifiés par `/api/uploads/register`.
3. **Emails** : ajoutez `RESEND_API_KEY`, `EMAIL_FROM` (domaine vérifié) et `ADMIN_EMAIL`.
4. Définissez `NEXT_PUBLIC_SITE_URL` sur votre domaine, puis changez la commande de build en `prisma migrate deploy && npm run build`.

## Personnalisation

- Coordonnées, navigation et nom de marque : `src/lib/site.ts`
- Matériaux, couleurs, finitions, délais : `src/lib/catalog.ts`
- Règles de prix : `src/lib/pricing.ts`
- Réalisations de la galerie : `src/lib/gallery.ts` (modèles 3D procéduraux dans `src/components/showcase/geometries.ts`)
- Palette de couleurs : variables CSS dans `src/app/globals.css` (teal technique `--primary`, ambre « filament » `--highlight`)
