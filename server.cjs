// server.cjs — Point d'entrée Node pour l'hébergement cPanel / Passenger (production).
// cPanel (Phusion Passenger) démarre un fichier Node, pas « next start ».
// Ce serveur lance Next.js en mode production (build présent dans .next/).
// Passenger fournit le port via la variable d'environnement PORT.
// Charge .env(.local) dans process.env. En local : lit .env.local.
// Sur cPanel : les variables sont déjà injectées par le panneau Node.js
// (loadEnvConfig les laisse alors intactes).
// Force le mode PRODUCTION : server.cjs est le point d'entree de PROD (cPanel).
process.env.NODE_ENV = "production";

const { loadEnvConfig } = require("@next/env");
loadEnvConfig(__dirname);

const { createServer } = require("http");
const next = require("next");

const port = parseInt(process.env.PORT || "3000", 10);
const app = next({ dev: false, dir: __dirname });
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    createServer((req, res) => handle(req, res)).listen(port, () => {
      console.log(`[ONEAD] Portail en ligne sur le port ${port}`);
    });
  })
  .catch((err) => {
    console.error("[ONEAD] Echec du demarrage:", err);
    process.exit(1);
  });
