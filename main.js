// FICHIER PRINCIPAL : ici on assemble tout le jeu
// On va chercher les classes rangés dans les autres fichiers
import { CircleCreature } from "./src/CircleCreature.js";
import { DiamondCreature } from "./src/DiamondCreature.js";
import { Food } from "./src/Food.js";

// Tableaux qui gardent les différents éléments
const creatures = [new CircleCreature(), new DiamondCreature()];
const aliments = [new Food("Baie", 25), new Food("Feuille", 25), new Food("Gâteau", 25)];

const message = document.querySelector("#message"); //sert à afficher des messages concernant les créatures 
let alimentChoisi = null; // null = on ne tient aucun aliment
// S'occuper de la créature au clavier
let selection = null; // la créature sélectionnée (null - aucune au début)
let effacement;           // l'effacement prévu du message 

// Deux zones : Nourriture (à gauche) et Recommencer (à droite)
const zoneNourriture = document.querySelector("#nourriture");
const zoneRecommencer = document.querySelector("#recommencer");

// "fieldset" = une case avec un cadre, "legend" = son titre
const caseNourriture = document.createElement("fieldset");
const titre = document.createElement("legend");
titre.textContent = "Nourriture";
caseNourriture.append(titre);
zoneNourriture.append(caseNourriture);

// Le nom de chaque état, pour l'écrire dans les fiches
const NOMS_ETATS = {
  IDLE: "Calme", HAPPY: "Heureux", SAD: "Triste", HUNGRY: "Affamé",
  EATING: "Mange", SLEEPING: "Dort", EXHAUSTED: "Épuisé", DEAD: "Mort",
};

// Affiche un message, puis l'efface après 3 secondes
function dire(texte) {
  message.textContent = texte;
  clearTimeout(effacement); // le nouveau message a droit à ses 3 secondes avant d'être effacé
  effacement = setTimeout(() => message.textContent = "", 3000);
}

// Prendre un aliment (ou le reposer avec null)
function prendre(aliment) {
  alimentChoisi = aliment;
  // On marque le bouton de l'aliment qu'on tient
  for (const b of caseNourriture.querySelectorAll("button")) {
    b.classList.toggle("pris", aliment !== null && b.dataset.aliment === aliment.nom);
  }
}

// Nourrir une créature, seulement si on tient un aliment
function nourrir(c) {
  if (alimentChoisi) dire(c.nourrir(alimentChoisi));
  else dire(c.nom + " est sélectionné. Prenez un aliment pour le nourrir.");
}
// Fabrique un bouton : où le mettre, son texte, et quoi faire au clic
function ajouterBouton(endroit, texte, action) {
  const bouton = document.createElement("button");
  bouton.textContent = texte;
  bouton.addEventListener("click", () => { // quand on clique :
    action(); // il fait ce qui est demandé
    rafraichir(); // puis l'écran est mis à jour
  });
  endroit.append(bouton);
  return bouton;
}

// Ajoute une ligne de texte dans un panneau, concernant chaque créature
function ajouterLigne(panneau, texte) {
  const ligne = document.createElement("div");
  ligne.textContent = texte;
  panneau.append(ligne);
  return ligne;
}

// Une statistique, avec une alerte rouge si elle est trop basse
function ajouterStat(panneau, c, nom, valeur, conseil) {
  // Math.ceil : « 0 » ne s'affichera que si la valeur est vraiment à zéro.
  const ligne = ajouterLigne(panneau, nom + " : " + Math.ceil(valeur) + " ");
  if (valeur < 30 && !c.morte) { 
    const alerte = document.createElement("span");
    alerte.className = "alerte";

// Si la valeur est à 0 (ou moins), c'est un DANGER
    alerte.textContent = valeur <= 0
      ? "DANGER ! " + c.tempsRestant + " s pour le sauver : " + conseil
      : "Attention, " + conseil;
    ligne.append(alerte); // l'alerte se place à côté de la statistique en question
  }
}

// Met l'écran à jour : l'apparence des créatures et leurs panneaux
function rafraichir() {
  const zone = document.querySelector("#panneaux");
  zone.textContent = ""; // on efface tout avant de réécrire
  for (const c of creatures) { // c = la créature dont on s'occupe
    c.afficher();
    const p = document.createElement("div"); // le panneau de la créature
    p.className = "panneau " + c.nom.toLowerCase();
    // Son nom, suivi de "mort", "dort", ou de rien, selon l'état
    ajouterLigne(p, c.nom).className = "nom";
    // L'étiquette d'état, de la même couleur que la créature
    const etat = c.element.dataset.etat;
    const etiquette = ajouterLigne(p, NOMS_ETATS[etat]);
    etiquette.className = "etat";
    etiquette.dataset.etat = etat;
    ajouterStat(p, c, "Satiété", c.satiete, "donnez-lui à manger");
    ajouterStat(p, c, "Énergie", c.energie, "faites-le dormir");
    ajouterStat(p, c, "Humeur", c.humeur, "faites-lui des câlins");
    zone.append(p);
  }
}

// Un bouton par aliment, rangé dans la case Nourriture
for (const aliment of aliments) {
  const bouton = ajouterBouton(caseNourriture, aliment.nom, () => {
    prendre(aliment); // on a l'aliment "en main"
    dire("Aliment choisi : " + aliment.nom);
  });
  bouton.dataset.aliment = aliment.nom; // pour la couleur du bouton
}

// Recommencer = on rouvre la page du jeu, en rechargeant la page. 
// Pour être sûrs que la bonne page se recharge on précise le nom de la page en question.
ajouterBouton(zoneRecommencer, "Recommencer", () => location.href = "/index.html");

// S'occuper de la créature à la souris (la même boucle marche pour les deux)
for (const c of creatures) {
  const forme = c.element; // forme de la créature
  document.querySelector("#monde").append(forme);

//Ce qui suit sert de "pense-bête" au jeu, pour ne pas que les actions s'entremêlent (exemple : clic de la caresse qui donnerait à manger à la créature)

  let distance = 0; // chemin parcouru par la souris, en pixels
  let aCaresse = false; // a-t-on frotté pendant ce clic ?
  let dernierCalin = 0; // moment du dernier câlin
  let ancienX = 0; // ancienne position de la souris axe horizontal
  let ancienY = 0; // ancienne position de la souris axe vertical
  let attente; // "vérifie" ce qui se passe après le premier clic (double clic = état dodo, clic + souris qui bouge = état caresse)

  //On clique avec la souris : on remet les compteurs à zéro
  //"e" contient les infos du geste (e.clientX = où est la souris)
  forme.addEventListener("pointerdown", (e) => {
    distance = 0;
    aCaresse = false;
    ancienX = e.clientX;
    ancienY = e.clientY;
  });

  //La souris bouge en restant appuyée : Caresse
  forme.addEventListener("pointermove", (e) => {
    if (e.buttons !== 1) return; // bouton non appuyé : on ne fait rien
    // Math.hypot donne la distance entre l'ancien et le nouveau point
    distance += Math.hypot(e.clientX - ancienX, e.clientY - ancienY);
    ancienX = e.clientX; // le nouveau point devient l'ancien
    ancienY = e.clientY;
    if (distance < 70) return; // pas encore assez frotté (~100px = largeur de la créature. Pour que la caresse compte, il faut qu'elle traverse presque la créature en entier, ou plusieurs petis aller-retours)
    aCaresse = true;
    // Un seul câlin par seconde (1000 millisecondes)
    if (Date.now() - dernierCalin < 1000) return;
    dernierCalin = Date.now();
    distance = 0;
    dire(c.caresser());
    rafraichir();
  });


  // Clic = choisir cet ami, et le nourrir si on tient un aliment
  forme.addEventListener("click", (e) => {
    clearTimeout(attente);
    if (aCaresse || e.detail > 1) return; //si caresse ou 2e clic on s'arrête ici, sinon on passe à la suite
    selection = c;
    attente = setTimeout(() => {
      nourrir(c);
      rafraichir();
    }, 300);
  });

  // Double-clic = dormir ou se réveiller
  forme.addEventListener("dblclick", () => {
    clearTimeout(attente);
    c.basculerSommeil(); // si révéillée, dort - si endormie, se réveille
    rafraichir();
  });
}

// Clic ailleurs que sur un ami ou un aliment : on repose la nourriture
document.addEventListener("click", (e) => {
  if (!e.target.closest(".creature, #nourriture button")) prendre(null);
});

// Toutes les 1000 millisecondes (1 seconde), le temps avance
setInterval(() => {
  for (const c of creatures) c.vivre();
  rafraichir();
}, 1000);

rafraichir();

// "keydown" = on appuie sur une touche
document.addEventListener("keydown", (e) => {
  // On ignore les raccourcis (ex : Ctrl + C) et les touches maintenues. Elles ne comptent pas.
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const touche = e.key.toLowerCase(); // Que la touche soit en majuscule ou minuscule, elle compte.

  // Choisir une créature (0 = la première de la liste, 1 = la deuxième) ou  la désélectionner
  if (touche.toLowerCase() === "v" || touche.toLowerCase() === "m") {

    const nouvelleSelection = touche.toLowerCase() === "v"
        ? creatures[0]
        : creatures[1];

    // Si la créature est déjà sélectionnée, on la désélectionne
    if (selection === nouvelleSelection) {
        selection = null;
        message.textContent = "Aucune créature sélectionnée.";
    } 
    // Sinon, on sélectionne la nouvelle créature
    else {
        selection = nouvelleSelection;
        message.textContent = selection.nom + " est sélectionnée.";
    }

    return;
  }

  // Choisir un aliment avec 1, 2 ou 3 (pavé numérique ou touches au-dessus des lettres)
  if (["Digit1", "Digit2", "Digit3", "Numpad1", "Numpad2", "Numpad3"].includes(e.code)) {
    const numero = Number(e.code.slice(-1));
    const newAliment = aliments[numero - 1];

    // Si cet aliment est déjà choisi, on le désélectionne
    if (alimentChoisi === newAliment) {
        alimentChoisi = null;
        dire("Aucun aliment sélectionné.");
    }
    // Sinon, on choisit le nouvel aliment
    else {
        prendre(newAliment);
        dire("Aliment choisi : " + alimentChoisi.nom);
    }

    return;
  }

  // Les actions ont besoin d'une créature sélectionnée
  if (!["n", "c", "d"].includes(touche)) return; // sinon, rien ne se passe
  if (!selection) { // Si aucune créature n'est choisie...
    dire("Appuyez d'abord sur V ou M pour sélectionner une créature.");
    return;
  }
  if (touche === "n") nourrir(selection);
  if (touche === "c") dire(selection.caresser());
  if (touche === "d") selection.basculerSommeil();
  rafraichir();
}); // fin du clavier

// La boucle du mouvement des créatures (EN DEHORS du clavier)
function animer() {
  for (const c of creatures) c.sauter();
  requestAnimationFrame(animer); // on recommence à l'image suivante
}
animer();
