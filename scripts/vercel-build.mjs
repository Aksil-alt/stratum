import { execSync } from "node:child_process";

const pooledUrl = process.env.DATABASE_URL ?? process.env.POSTGRES_PRISMA_URL ?? process.env.POSTGRES_URL;

if (!pooledUrl) {
  console.error(
    "DATABASE_URL est introuvable. Connectez une base Neon au projet (onglet Storage) puis relancez le déploiement.",
  );
  process.exit(1);
}

const directUrl =
  process.env.DATABASE_URL_UNPOOLED ??
  process.env.POSTGRES_URL_NON_POOLING ??
  pooledUrl.replace("-pooler.", ".");

const env = { ...process.env, DATABASE_URL: pooledUrl, DATABASE_URL_UNPOOLED: directUrl };

for (const command of ["prisma generate", "prisma migrate deploy", "next build"]) {
  execSync(`npx ${command}`, { stdio: "inherit", env });
}
