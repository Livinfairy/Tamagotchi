import { Particle } from "./Particle.js";

// UN SOLEIL pour symboliser la joie d'être caressé
// Zone d'apparition de nos trois soleils. 
// Les 3 places autour de la tête : à gauche, en haut, à droite.
const PLACES = [[-38, 112], [0, 140], [38, 118]];

// Cette fonction nous donne un nombre au hasard entre -5 et +5.
// On l'ajoute à une PLACE, pour que le soleil bouge un tout petit peu, et n'apparaisse pas toujours exactement au même endroit.
//Il reste quand même proche de la tête du personnage
// Étape 1 : Math.random() donne un nombre au hasard entre 0 et 1.
// Étape 2 : "* 10" (multiplié par 10) donne un nombre entre 0 et 10.
// Étape 3 : "- 5" (on enlève 5) donne un nombre entre -5 et +5.
function hasard() {
  return Math.random() * 10 - 5;
}

// UN PETIT SOLEIL (il hérite de Particle)
// position = où se trouve notre créature (en %)
// numero = quel soleil : 0, 1 ou 2 (0 est le premier, 1 deuxième, 2 troisième) 

export class SunParticle extends Particle {
  #taille = 0.2; // 1 = taille normale
  #opacite = 0;  // 0 = invisible, 1 = visible
  
  constructor(position, numero) {
    const [decalage, hauteur] = PLACES[numero]; // on lit les 2 nombres qui correspondent à notre const PLACES
    // Notre soleil mesure 36 pixels : on le recule de 18 (la moitié) pour pouvoir le centrer
    const x = "calc(" + position + "% + " + (decalage + hasard() - 18) + "px)"; //On définit où se place le soleil, en fonction de la position de la créature
    super("soleil", x, hauteur + hasard(), 120); //On demande à la classe mère, Particle, de créer le soleil avec 3 informations : son nom de style, sa position x et sa hauteur.
    this.element.innerHTML = this.dessinerSoleil();
    this.afficher(); // invisible dès le départ
  }

  deplacer() {
    super.deplacer();
    this.#taille += 0.01; // il grossit
    if (this.age < 24) this.#opacite = this.age / 24; // il apparaît
    else if (this.age > 90) this.#opacite = (120 - this.age) / 30; // il s'efface
    else this.#opacite = 1; // bien visible
  } 

afficher() {
    this.element.style.transform = "scale(" + this.#taille + ")";
    this.element.style.opacity = this.#opacite;
  }

  dessinerSoleil() {
    let rayons = "";
    // Un tour complet = 360 degrés. Un rayon tous les 45 degrés = 8 rayons.
    //On commence à 0 et on avance de 45 en 45 : 0, 45, 90, 135, 180, 225, 270, 315 = 8 rayons.
    for (let angle = 0; angle < 360; angle += 45) {
      // "d" trace un petit "~", "rotate" le fait tourner autour du centre
      // M10 0    : on pose le crayon à droite du centre
      // q2 -3 4 0 : une petite bosse vers le haut
      // t4 0     : la bosse inverse, vers le bas (ça fait "~")
      // rotate   : on tourne le "~" autour du centre
      // "+=" veut dire "ajoute à la suite"
      rayons += '<path d="M10 0 q2 -3 4 0 t4 0" transform="rotate(' + angle + ')"/>';
    }
    // circle = le rond du milieu (r = son rayon)
    return '<svg viewBox="-20 -20 40 40" fill="none" stroke="#f2a900" stroke-width="2">'
      + '<circle r="7" fill="#ffd95a"/>' + rayons + '</svg>';
  }
}
