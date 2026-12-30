import { Creature } from "./Creature.js";

// VIOLET : il hérite de tout ce que sait faire Creature
export class CircleCreature extends Creature {
  constructor() {
    // faim, fatigue, ennui = points perdus par seconde
    // calin = points d'humeur gagnés par caresse
    super({ nom: "Violet", forme: "cercle", position: 28,
            adore: "Baie", deteste: "Feuille", faim: 0.6, fatigue: 0.2, ennui: 0.8, calin: 3, rebond: 0.02 }); // VIOLET a moins vite faim, il se fatigue pas trop vite, a besoin de beaucoup d'attention (caresses), rebond lent car il est calme 
  }

  // POLYMORPHISME : même nom de méthode, résultat différent
  // VIOLET étant plus calme, ses phrases gardent un ton calme
  phraseCalin() {
    const phrases = ["se détend doucement.", "se laisse bercer par les caresses.", "resterait bien là toute la journée.", "se sent bien en votre compagnie."];
  // Un numéro au hasard parmi les phrases (Math.floor enlève la virgule)
    const numero = Math.floor(Math.random() * phrases.length);
    return phrases[numero];
    }
}
