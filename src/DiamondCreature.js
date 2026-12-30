import { Creature } from "./Creature.js";

// MENTHE : il hérite de tout ce que sait faire Creature
export class DiamondCreature extends Creature {
  constructor() {
    super({ nom: "Menthe", forme: "losange", position: 72,
            adore: "Feuille", deteste: "Gâteau",
            faim: 1, fatigue: 0.7, ennui: 0.5, calin: 8 });
  }

 // POLYMORPHISME : Menthe fait un câlin "amélioré", car il adore ça
  caresser() {
    // On vérifie d'abord qu'il peut recevoir un câlin
    if (!this.morte && !this.dort) this.modifier(0, 3, 0); // +3 d'énergie
    return super.caresser(); // puis le câlin normal de la classe mère
  }

  // Choisit une phrase au hasard à chaque câlin
  // MENTHE étant plus énergique, ses phrases ont un ton plus joyeux
  phraseCalin() {
    const phrases = [
      "frétille de joie !",
      "pétille de bonheur !",
      "en redemande déjà !",
      "ne tient plus en place !"
    ];
    // Un numéro au hasard entre nos différents phrases
    const numero = Math.floor(Math.random() * phrases.length);
    return phrases[numero];
  }
}
