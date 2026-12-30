// Le tableau de toutes les particules (comme "bulles" dans le TP)
let particules = [];

export class Particle {
  #age = 0; // nombre d'images déjà dessinées
  #duree;   // durée de vie, en images (60 images = environ 1 seconde)

  // classeStyle = son apparence, x = position à gauche, bas = hauteur en pixels
  constructor(classeStyle, x, bas, duree) {
    this.#duree = duree;
    this.element = document.createElement("div"); 
    this.element.className = classeStyle; // on lui donne son style, "soleil" ou "z"
    this.element.style.left = x; // distance en partant de la gauche
    this.element.style.bottom = bas + "px"; // hauteur en partant du bas
    document.querySelector("#monde").append(this.element); // on l'affiche dans le décor
    particules.push(this); // on range la particule dans le tableau
  }

  get age() { return this.#age; }
  get finie() { return this.#age >= this.#duree; }

  deplacer() { this.#age += 1; } // Devient plus "âgée" d'une image, les classes filles complètent le reste du déplacement
  afficher() {}

  // Nettoyage mémoire : on enlève l'élément de la page
  detruire() {
    this.element.remove();
  }
}

// La boucle : elle recommence à chaque image
function dessiner() {
  for (const p of particules) {
    p.deplacer();
    p.afficher();
    if (p.finie) p.detruire(); // Si sa durée de vie est terminée, elle disparaît de la page
  }
  particules = particules.filter((p) => !p.finie); // on garde les autres
  requestAnimationFrame(dessiner); // On relance la boucle à l'image suivante
}
requestAnimationFrame(dessiner);
