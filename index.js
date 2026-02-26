const { default: makeWASocket, useMultiFileAuthState } = require("@whiskeysockets/baileys");
const fs = require("fs");

let players = {};

if (fs.existsSync("./players.json")) {
  players = JSON.parse(fs.readFileSync("./players.json"));
}

function savePlayers() {
  fs.writeFileSync("./players.json", JSON.stringify(players, null, 2));
}

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("auth");

  const sock = makeWASocket({ auth: state });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("messages.upsert", async (m) => {
    const msg = m.messages[0];
    if (!msg.message) return;

    const from = msg.key.remoteJid;
    const sender = msg.key.participant || from;
    const text = msg.message.conversation || "";

    if (text === "!crear") {
      if (players[sender]) {
        return sock.sendMessage(from, { text: "Ya estás registrado ⚔️" });
      }

      players[sender] = {
        hp: 100,
        atk: 15,
        def: 5,
        gold: 500,
        xp: 0,
        level: 1
      };

      savePlayers();
      return sock.sendMessage(from, { text: "Personaje creado 🧙‍♂️✨" });
    }

    if (text === "!perfil") {
      if (!players[sender]) {
        return sock.sendMessage(from, { text: "Usa !crear primero." });
      }

      let p = players[sender];

      return sock.sendMessage(from, {
        text: `📜 Perfil\n\n❤️ HP: ${p.hp}\n⚔️ ATK: ${p.atk}\n🛡 DEF: ${p.def}\n💰 Oro: ${p.gold}\n📈 Nivel: ${p.level}\n✨ XP: ${p.xp}`
      });
    }

    if (text === "!saldo") {
      if (!players[sender]) return;
      return sock.sendMessage(from, { text: `💰 Tienes ${players[sender].gold} oro.` });
    }
  });
}

startBot();
