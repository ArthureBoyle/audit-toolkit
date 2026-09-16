#!/usr/bin/env node

// À utiliser quand : je veux décoder un JWT en ligne de commande, sans navigateur.
// Ce que ça prouve / ne prouve pas : montre header + payload lisibles,
// ne prouve RIEN sur la validité de la signature.
// Auteur : Olaofe Fatih

const readline = require('readline');

function decodeJWTPart(part) {
  let b64 = part.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4 !== 0) {
    b64 += '=';
  }
  return JSON.parse(Buffer.from(b64, 'base64').toString('utf-8'));
}

function decodeJWT(token) {
  const parts = token.trim().split('.');
  if (parts.length !== 3) {
    throw new Error('Pas un JWT valide (3 parties séparées par des points attendues).');
  }
  return {
    header: decodeJWTPart(parts[0]),
    payload: decodeJWTPart(parts[1]),
  };
}

function printHelp() {
  console.log(`
jwt-decode-cli.js — Réalisé par Olaofe Fatih

Décode le header et le payload d'un JSON Web Token (JWT), sans vérifier
la signature.

Usage :
  node jwt-decode-cli.js          Colle un JWT, puis appuie sur Entrée.
  node jwt-decode-cli.js -h       Affiche cette aide.

Format attendu du token :
  xxxxx.yyyyy.zzzzz
  (header.payload.signature — chacun encodé en base64url)
`);
}

function printUsageError(badArg) {
  console.error(`Paramètre inconnu : ${badArg}\n`);
  console.error('Utilisation :');
  console.error('  node jwt-decode-cli.js       -> colle un JWT à décoder');
  console.error('  node jwt-decode-cli.js -h    -> affiche l\'aide');
}

function runInteractive() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  rl.question('Colle ton JWT ici : ', (answer) => {
    try {
      const { header, payload } = decodeJWT(answer);
      console.log('--- HEADER ---');
      console.log(JSON.stringify(header, null, 2));
      console.log('--- PAYLOAD ---');
      console.log(JSON.stringify(payload, null, 2));
    } catch (err) {
      console.error('Erreur :', err.message);
    } finally {
      rl.close();
    }
  });
}

// --- Point d'entrée : on regarde ce que l'utilisateur a tapé après le nom du script ---
const args = process.argv.slice(2);

if (args.length === 0) {
  runInteractive();
} else if (args.length === 1 && (args[0] === '-h' || args[0] === '--help')) {
  printHelp();
  process.exit(0);
} else {
  printUsageError(args[0]);
  process.exit(1);
}
