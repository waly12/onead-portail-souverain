# Portail ONEAD

Portail public de l'Office National de l'Eau et de l'Assainissement de Djibouti (FR / EN / AR) et sa régie d'administration.

- Application : Next.js, Supabase auto-hébergé (PostgreSQL, authentification, stockage).
- Installation sur serveur : [souverain/INSTALL.md](souverain/INSTALL.md).
- Utilisation de la régie : [documentation/](documentation/).

## Développement

```bash
npm ci
npm run dev      # serveur local
npm test         # tests unitaires
npm run build    # build de production
```

Les variables d'environnement sont décrites dans `souverain/.env.example` et `docker/.env.example`.
