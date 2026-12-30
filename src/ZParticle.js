import { Particle } from "./Particle.js"; 

// UN "Z" DE SOMMEIL quand la créature s'endort
export class ZParticle extends Particle {

  #x = 0; // décalage sur le côté
  #y = 0; // décalage vers le haut
  #angle = 0; // sert au balancement du Z

  constructor(position) {

// calc() fait un calcul : la position de la créature + 25 pixels à droite, et 130 de hauteur
    super("z", "calc(" + position + "% + 25px)", 130, 360); //360 images = environ 6 secondes
    this.element.textContent = "Z";
 }

deplacer() {
    super.deplacer(); // l'âge avance
    this.#y -= 0.28; // il monte un tout petit peu
    
    // Oscillation des Z 
    this.#angle += 0.05;
    this.#x = Math.sin(this.#angle) * 15;
  }

  afficher() {
    this.element.style.transform = "translate(" + this.#x + "px, " + this.#y + "px)";
    this.element.style.opacity = 1 - this.age / 360; // il s'efface petit à petit
  }
}
