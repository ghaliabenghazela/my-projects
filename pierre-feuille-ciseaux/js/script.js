/* ==========================================================================
   Projet 5 — Jeu Pierre-Feuille-Ciseaux contre l'ordinateur
   Fonctionnalités : tirage aléatoire, calcul du gagnant, scores,
   mode premier à 5 points / partie libre, historique des manches,
   animations CSS et raccourcis clavier (P / F / C / R).
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const COUPS = ["pierre", "feuille", "ciseaux"];
  const LIBELLES = {
    pierre: "Pierre",
    feuille: "Feuille",
    ciseaux: "Ciseaux"
  };
  const REGLES = {
    pierre: { bat: "ciseaux", message: "La pierre casse les ciseaux." },
    feuille: { bat: "pierre", message: "La feuille enveloppe la pierre." },
    ciseaux: { bat: "feuille", message: "Les ciseaux coupent la feuille." }
  };

  const boutonsCoup = document.querySelectorAll(".btn-coup");
  const modeJeuSelect = document.getElementById("mode-jeu");
  const scoreJoueurEl = document.getElementById("score-joueur");
  const scoreEgaliteEl = document.getElementById("score-egalite");
  const scoreOrdiEl = document.getElementById("score-ordi");
  const affichageJoueur = document.getElementById("affichage-joueur");
  const affichageOrdi = document.getElementById("affichage-ordi");
  const carteJoueur = document.getElementById("carte-joueur");
  const carteOrdi = document.getElementById("carte-ordi");
  const bandeauResultat = document.getElementById("bandeau-resultat");
  const texteResultat = document.getElementById("texte-resultat");
  const detailResultat = document.getElementById("detail-resultat");
  const btnReinitialiser = document.getElementById("btn-reinitialiser");
  const listeHistorique = document.getElementById("liste-historique");
  const historiqueVide = document.getElementById("historique-vide");

  let scoreJoueur = 0;
  let scoreOrdi = 0;
  let scoreEgalite = 0;
  let numeroManche = 0;
  let partieTerminee = false;

  function choisirCoupOrdinateur() {
    const index = Math.floor(Math.random() * COUPS.length);
    return COUPS[index];
  }

  function relancerAnimation(element) {
    element.classList.remove("animation-manche");
    void element.offsetWidth;
    element.classList.add("animation-manche");
  }

  function mettreAJourScores() {
    scoreJoueurEl.textContent = String(scoreJoueur);
    scoreEgaliteEl.textContent = String(scoreEgalite);
    scoreOrdiEl.textContent = String(scoreOrdi);
  }

  function definirEtatBoutons(desactive) {
    boutonsCoup.forEach((btn) => {
      btn.disabled = desactive;
    });
  }

  function ajouterHistorique(coupJoueur, coupOrdi, issue) {
    historiqueVide.classList.add("cache");

    const li = document.createElement("li");
    li.className = `ligne-historique ${issue}`;

    const etiquetteIssue = issue === "gagne" ? "Gagné" : issue === "perdu" ? "Perdu" : "Égalité";
    const gauche = document.createElement("span");
    gauche.textContent = `Manche ${numeroManche} : ${LIBELLES[coupJoueur]} vs ${LIBELLES[coupOrdi]}`;

    const droite = document.createElement("strong");
    droite.textContent = etiquetteIssue;

    li.appendChild(gauche);
    li.appendChild(droite);
    listeHistorique.prepend(li);
  }

  function jouerManche(coupJoueur) {
    if (partieTerminee) {
      return;
    }

    const coupOrdi = choisirCoupOrdinateur();
    numeroManche += 1;

    affichageJoueur.textContent = LIBELLES[coupJoueur];
    affichageOrdi.textContent = LIBELLES[coupOrdi];
    carteJoueur.classList.remove("gagnant", "perdant");
    carteOrdi.classList.remove("gagnant", "perdant");
    bandeauResultat.classList.remove("neutre", "gagne", "perdu", "egalite");

    let issue = "egalite";
    let messagePrincipal = "Égalité !";
    let explication = `Vous avez tous les deux choisi ${LIBELLES[coupJoueur].toLowerCase()}.`;

    if (coupJoueur === coupOrdi) {
      scoreEgalite += 1;
    } else if (REGLES[coupJoueur].bat === coupOrdi) {
      issue = "gagne";
      scoreJoueur += 1;
      messagePrincipal = "Gagné !";
      explication = REGLES[coupJoueur].message;
      carteJoueur.classList.add("gagnant");
      carteOrdi.classList.add("perdant");
    } else {
      issue = "perdu";
      scoreOrdi += 1;
      messagePrincipal = "Perdu !";
      explication = REGLES[coupOrdi].message;
      carteOrdi.classList.add("gagnant");
      carteJoueur.classList.add("perdant");
    }

    mettreAJourScores();
    ajouterHistorique(coupJoueur, coupOrdi, issue);

    const objectif = Number(modeJeuSelect.value);
    if (objectif > 0 && (scoreJoueur >= objectif || scoreOrdi >= objectif)) {
      partieTerminee = true;
      definirEtatBoutons(true);
      if (scoreJoueur >= objectif) {
        messagePrincipal = `Victoire finale ! (${scoreJoueur} - ${scoreOrdi})`;
        explication = "Bravo, vous avez atteint 5 points le premier. Cliquez sur « Rejouer / Réinitialiser ».";
      } else {
        messagePrincipal = `Défaite finale (${scoreJoueur} - ${scoreOrdi})`;
        explication = "L'ordinateur a atteint 5 points. Prenez votre revanche !";
      }
    }

    bandeauResultat.classList.add(issue);
    texteResultat.textContent = messagePrincipal;
    detailResultat.textContent = explication;
    relancerAnimation(bandeauResultat);
    relancerAnimation(carteJoueur);
    relancerAnimation(carteOrdi);
  }

  function reinitialiserPartie() {
    scoreJoueur = 0;
    scoreOrdi = 0;
    scoreEgalite = 0;
    numeroManche = 0;
    partieTerminee = false;

    mettreAJourScores();
    definirEtatBoutons(false);

    affichageJoueur.textContent = "—";
    affichageOrdi.textContent = "—";
    carteJoueur.classList.remove("gagnant", "perdant");
    carteOrdi.classList.remove("gagnant", "perdant");

    bandeauResultat.classList.remove("gagne", "perdu", "egalite");
    bandeauResultat.classList.add("neutre");
    texteResultat.textContent = "Faites votre premier choix pour lancer la partie !";
    detailResultat.textContent = "";

    listeHistorique.innerHTML = "";
    historiqueVide.classList.remove("cache");
  }

  boutonsCoup.forEach((btn) => {
    btn.addEventListener("click", () => {
      jouerManche(btn.dataset.coup);
    });
  });

  btnReinitialiser.addEventListener("click", reinitialiserPartie);
  modeJeuSelect.addEventListener("change", reinitialiserPartie);

  // Raccourcis clavier (P, F, C pour jouer ; R pour réinitialiser)
  document.addEventListener("keydown", (evenement) => {
    if (evenement.ctrlKey || evenement.metaKey || evenement.altKey) {
      return;
    }
    const baliseActive = evenement.target.tagName;
    if (baliseActive === "INPUT" || baliseActive === "SELECT" || baliseActive === "TEXTAREA") {
      return;
    }
    const touche = evenement.key.toLowerCase();
    if (touche === "p") {
      jouerManche("pierre");
    } else if (touche === "f") {
      jouerManche("feuille");
    } else if (touche === "c") {
      jouerManche("ciseaux");
    } else if (touche === "r") {
      reinitialiserPartie();
    }
  });
});
