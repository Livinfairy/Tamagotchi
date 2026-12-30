import { ZParticle } from "./ZParticle.js";
import { SunParticle } from "./SunParticle.js";
const DELAI_MORT = 25; // secondes pour sauver la créature avant sa mort

// MACHINE À ÉTATS : la créature est toujours dans UN seul état.
//Les différents états que les créatures peuvent prendre
const ETAT_CALME   = "IDLE";
const ETAT_HEUREUX = "HAPPY";
const ETAT_TRISTE  = "SAD";
const ETAT_AFFAME  = "HUNGRY";
const ETAT_MANGE   = "EATING";
const ETAT_DORT    = "SLEEPING";
const ETAT_EPUISE  = "EXHAUSTED";
const ETAT_MORT    = "DEAD";
const DUREE_REPAS  = 1500; // en millisecondes

// LA CLASSE MÈRE : tout ce que les deux créatures ont en commun
export class Creature {
  #satiete = 70; // 0 = très faim, 100 = rassasié
  #energie = 80;
  #humeur = 60;
  #exces = 0; // repas "de trop"
  #detresse = 0; // secondes passées avec une statistique à zéro
  #angle = 0; // sert au saut
  #etatCourant = ETAT_CALME; // l'état actuel
  #debutRepas = 0; // l'heure du dernier repas

  // "reglages" regroupe tout ce qui change d'une créature à l'autre
  constructor(reglages) {
    this.reglages = reglages;
    this.nom = reglages.nom;
    this.element = document.createElement("div");
    this.element.className = "creature " + reglages.forme;
    this.element.innerHTML = '<div class="corps"><div class="forme"></div></div>';
    this.element.style.left = reglages.position + "%";
  }

  // Les "get" nous permettent de LIRE les valeurs privées, sans pouvoir les CHANGER
  get satiete() { return this.#satiete; }
  get energie() { return this.#energie; }
  get humeur()  { return this.#humeur; }
  get dort()    { return this.#etatCourant === ETAT_DORT; }
  get morte()   { return this.#etatCourant === ETAT_MORT; }
  // Math.min donne le plus petit des 3 nombres
  get enDanger() { return Math.min(this.#satiete, this.#energie, this.#humeur) <= 0; }
   get tempsRestant() { return DELAI_MORT - this.#detresse; } // secondes qu'il reste au joueur pour réagir

  // Garde un nombre entre 0 et 100 (ex : 120 devient 100, -5 devient 0)
  limiter(v) {
    return Math.max(0, Math.min(100, v));
  }

  // Ajoute des points aux statistiques (un nombre négatif en enlève)
  modifier(satiete, energie, humeur) {
    this.#satiete = this.limiter(this.#satiete + satiete);
    this.#energie = this.limiter(this.#energie + energie);
    this.#humeur  = this.limiter(this.#humeur + humeur);
  }

  // "aliment" est un objet "Food". La méthode renvoie une phrase à afficher.
  nourrir(aliment) {
    if (this.morte) return this.nom + " est mort.";
    if (this.dort) return this.nom + " dort.";

    // Ventre déjà plein : c'est un excès. Au 3e, la créature meurt d'avoir trop mangé.
    if (this.#satiete >= 90) {
      this.#exces += 1; // ajoute 1
      this.afficherBulle("Indigestion !");
      if (this.#exces >= 3) {
        this.#etatCourant = ETAT_MORT; // transition vers MORT
        return this.nom + " a trop mangé et il est mort.";
      }
      return this.nom + " a le ventre plein ! Arrêtez (" + this.#exces + "/3)";
    }

    let humeur = 0; // aliment moyen : l'humeur ne change pas
    let reaction = "trouve ça correct.";
    if (aliment.nom === this.reglages.adore) {
      humeur = 15;
      reaction = "adore ça !"; // aliment préféré : l'humeur augmente
    } else if (aliment.nom === this.reglages.deteste) {
      humeur = -15;
      reaction = "déteste ça !"; // aliment détesté : l'humeur diminue
    }
    this.modifier(aliment.nutrition, 0, humeur);

// Transition vers MANGE
    this.#etatCourant = ETAT_MANGE;
    this.#debutRepas = Date.now(); // comme millis()
    setTimeout(() => this.afficher(), DUREE_REPAS); // on actualise à la fin
    return this.nom + " " + reaction;
  }

  caresser() {
    if (this.morte) return this.nom + " est mort.";
    if (this.dort) return this.nom + " dort.";
    this.modifier(0, 0, this.reglages.calin);
    // 3 soleils, un toutes les 800 millisecondes (i vaut 0, puis 1, puis 2)
    for (let i = 0; i < 3; i++) {
      setTimeout(() => new SunParticle(this.reglages.position, i), i * 800);
    }
    return this.nom + " " + this.phraseCalin();
  }

  // Chaque classe fille remplace cette phrase par la sienne
  phraseCalin() {
    return "aime les câlins.";
  }

  basculerSommeil() {
    switch (this.#etatCourant) {
      case ETAT_MORT: // une créature morte ne peut pas dormir
        break;
      case ETAT_DORT: // la créature dort : on la réveille
        this.#etatCourant = ETAT_CALME;
        break;
      default: // tous les autres états : il s'endort
        this.#etatCourant = ETAT_DORT;
    }
  }

  // Appelée une fois par seconde : le temps passe, les niveaux des états de la créature diminuent avec le temps
  vivre() {
    if (this.morte) return; // Si la créature est morte, on s'arrête : plus rien ne change dans les états de la créature
    const r = this.reglages;

    if (this.dort) {
      // En dormant : +5 d'énergie, et la faim diminue 2 fois moins vite (/ 2)
      this.modifier(-r.faim / 2, 5, 0);
      new ZParticle(r.position);
      if (this.#energie >= 100) this.#etatCourant = ETAT_CALME; // réveil
    } else {
      this.modifier(-r.faim, -r.fatigue, -r.ennui); // "-" = on enlève
    }

    // Une statistique à zéro trop longtemps = mort
    if (this.enDanger) {
      this.#detresse += 1;
    if (this.#detresse > DELAI_MORT) this.#etatCourant = ETAT_MORT; // ">" : la créature meurt seulement après que le compteur soit arrivé à 0
    } else {
      this.#detresse = 0; // sauvé !
    }

    if (this.#satiete < 70) this.#exces = 0; // on oublie les excès
  }

  // Une bulle de texte qui reste visible pendant 2 secondes
  afficherBulle(texte) {
    const bulle = document.createElement("div");
    bulle.className = "bulle";
    bulle.textContent = texte;
    bulle.style.left = this.reglages.position + "%";
    document.querySelector("#monde").append(bulle);
    setTimeout(() => bulle.remove(), 2000);
  }

  // Le saut de joie, appelé à chaque image
  sauter() {
    const corps = this.element.firstElementChild; // Le "corps" de la créature
    if (this.element.dataset.etat !== "HAPPY") { // pas heureux -> on reste au sol
      this.#angle = 0;
      corps.style.transform = "";
      return;
    }
    this.#angle += this.reglages.rebond; // grand nombre = saut rapide
    // Math.sin fait monter et descendre ; Math.abs garde le nombre positif
    const hauteur = Math.abs(Math.sin(this.#angle)) * 25; // 25 pixels maximum
    corps.style.transform = "translateY(" + -hauteur + "px)"; // "-" = vers le haut
  }

  // Choisit l'état d'après les statistiques (le premier "return" gagne)
  etatSelonBesoins() {
    if (this.enDanger) return ETAT_EPUISE;
    if (this.#satiete < 30) return ETAT_AFFAME;
    if (this.#humeur < 30) return ETAT_TRISTE;
    if (this.#humeur >= 75) return ETAT_HEUREUX;
    return ETAT_CALME;
  }

  // Les transitions
  mettreAJourEtat() {
    switch (this.#etatCourant) {
      case ETAT_MORT: // définitif
      case ETAT_DORT: // seul le réveil peut changer l'état
        return;
      case ETAT_MANGE: // mange sa nourriture pendant un certain temps
        if (!this.enDanger && Date.now() - this.#debutRepas < DUREE_REPAS) return; // créature non en danger et temps (temps actuel - temps "début de repas" est inférieur à durée repas -> état "mange")
        break;
    }
    this.#etatCourant = this.etatSelonBesoins();
  }

  afficher() {
    this.mettreAJourEtat();
    this.element.dataset.etat = this.#etatCourant;
  }
}  
