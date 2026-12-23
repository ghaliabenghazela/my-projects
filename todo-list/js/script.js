/* ==========================================================================
   Projet 3 — Application To-Do List avec localStorage
   Fonctionnalités : ajout, suppression, validation (barré), compteur,
   sauvegarde persistante, filtres (toutes / actives / terminées),
   modification en ligne et suppression groupée des tâches terminées.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const CLE_STOCKAGE = "esen_tp_todo_taches";

  const formulaire = document.getElementById("formulaire-tache");
  const champTache = document.getElementById("champ-tache");
  const messageErreur = document.getElementById("message-erreur");
  const listeEl = document.getElementById("liste-taches");
  const compteurEl = document.getElementById("compteur-taches");
  const etatVideEl = document.getElementById("etat-vide");
  const boutonsFiltre = document.querySelectorAll(".btn-filtre");
  const btnEffacerTerminees = document.getElementById("btn-effacer-terminees");

  let taches = chargerTaches();
  let filtreActif = "toutes";
  let idEnEdition = null;

  function chargerTaches() {
    try {
      const brut = localStorage.getItem(CLE_STOCKAGE);
      if (!brut) {
        return [];
      }
      const parsed = JSON.parse(brut);
      return Array.isArray(parsed) ? parsed : [];
    } catch (erreur) {
      return [];
    }
  }

  function sauvegarderTaches() {
    try {
      localStorage.setItem(CLE_STOCKAGE, JSON.stringify(taches));
    } catch (erreur) {
      // Stockage local indisponible (navigation privée stricte, quota, etc.)
    }
  }

  function afficherErreur(texte) {
    messageErreur.textContent = texte;
    champTache.classList.toggle("champ-erreur", texte !== "");
  }

  function creerId() {
    return `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  }

  function obtenirTachesFiltrees() {
    if (filtreActif === "actives") {
      return taches.filter((t) => !t.terminee);
    }
    if (filtreActif === "terminees") {
      return taches.filter((t) => t.terminee);
    }
    return taches;
  }

  function mettreAJourCompteur() {
    const restantes = taches.filter((t) => !t.terminee).length;
    const terminees = taches.length - restantes;
    const libelle = restantes <= 1 ? "tâche restante" : "tâches restantes";
    compteurEl.textContent = `${restantes} ${libelle} (sur ${taches.length})`;
    btnEffacerTerminees.disabled = terminees === 0;
  }

  function afficherTaches() {
    listeEl.innerHTML = "";
    const filtrees = obtenirTachesFiltrees();

    if (filtrees.length === 0) {
      etatVideEl.classList.remove("cache");
      if (taches.length === 0) {
        etatVideEl.textContent = "Aucune tâche pour le moment. Ajoutez-en une ci-dessus !";
      } else if (filtreActif === "actives") {
        etatVideEl.textContent = "Bravo, aucune tâche active restante !";
      } else {
        etatVideEl.textContent = "Aucune tâche terminée pour l'instant.";
      }
    } else {
      etatVideEl.classList.add("cache");
    }

    filtrees.forEach((tache) => {
      const li = document.createElement("li");
      li.className = tache.terminee ? "element-tache terminee" : "element-tache";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "case-tache";
      checkbox.checked = Boolean(tache.terminee);
      checkbox.setAttribute("aria-label", `Marquer « ${tache.texte} » comme terminée`);
      checkbox.addEventListener("change", () => basculerTache(tache.id));
      li.appendChild(checkbox);

      if (idEnEdition === tache.id) {
        const inputEdition = document.createElement("input");
        inputEdition.type = "text";
        inputEdition.className = "champ-edition";
        inputEdition.value = tache.texte;
        inputEdition.maxLength = 140;
        inputEdition.setAttribute("aria-label", "Modifier le texte de la tâche");

        const sauvegarderEdition = () => {
          const nouveauTexte = inputEdition.value.trim();
          if (!nouveauTexte) {
            afficherErreur("Le texte d'une tâche ne peut pas être vide.");
            inputEdition.focus();
            return;
          }
          tache.texte = nouveauTexte;
          idEnEdition = null;
          afficherErreur("");
          sauvegarderTaches();
          afficherTaches();
        };

        inputEdition.addEventListener("keydown", (evenement) => {
          if (evenement.key === "Enter") {
            evenement.preventDefault();
            sauvegarderEdition();
          } else if (evenement.key === "Escape") {
            idEnEdition = null;
            afficherErreur("");
            afficherTaches();
          }
        });

        const groupeActions = document.createElement("div");
        groupeActions.className = "actions-tache";

        const btnEnregistrer = document.createElement("button");
        btnEnregistrer.type = "button";
        btnEnregistrer.className = "btn-action btn-enregistrer";
        btnEnregistrer.textContent = "Enregistrer";
        btnEnregistrer.addEventListener("click", sauvegarderEdition);

        const btnAnnuler = document.createElement("button");
        btnAnnuler.type = "button";
        btnAnnuler.className = "btn-action";
        btnAnnuler.textContent = "Annuler";
        btnAnnuler.addEventListener("click", () => {
          idEnEdition = null;
          afficherErreur("");
          afficherTaches();
        });

        groupeActions.appendChild(btnEnregistrer);
        groupeActions.appendChild(btnAnnuler);

        li.appendChild(inputEdition);
        li.appendChild(groupeActions);
        listeEl.appendChild(li);
        inputEdition.focus();
      } else {
        const spanTexte = document.createElement("span");
        spanTexte.className = "texte-tache";
        spanTexte.textContent = tache.texte;
        li.appendChild(spanTexte);

        const groupeActions = document.createElement("div");
        groupeActions.className = "actions-tache";

        const btnModifier = document.createElement("button");
        btnModifier.type = "button";
        btnModifier.className = "btn-action btn-modifier";
        btnModifier.textContent = "Modifier";
        btnModifier.setAttribute("aria-label", `Modifier la tâche « ${tache.texte} »`);
        btnModifier.addEventListener("click", () => {
          idEnEdition = tache.id;
          afficherTaches();
        });

        const btnSupprimer = document.createElement("button");
        btnSupprimer.type = "button";
        btnSupprimer.className = "btn-action btn-supprimer";
        btnSupprimer.textContent = "Supprimer";
        btnSupprimer.setAttribute("aria-label", `Supprimer la tâche « ${tache.texte} »`);
        btnSupprimer.addEventListener("click", () => supprimerTache(tache.id));

        groupeActions.appendChild(btnModifier);
        groupeActions.appendChild(btnSupprimer);
        li.appendChild(groupeActions);
        listeEl.appendChild(li);
      }
    });

    mettreAJourCompteur();
  }

  function ajouterTache(texte) {
    taches.unshift({
      id: creerId(),
      texte,
      terminee: false
    });
    sauvegarderTaches();
    afficherTaches();
  }

  function basculerTache(id) {
    const cible = taches.find((t) => t.id === id);
    if (cible) {
      cible.terminee = !cible.terminee;
      sauvegarderTaches();
      afficherTaches();
    }
  }

  function supprimerTache(id) {
    taches = taches.filter((t) => t.id !== id);
    if (idEnEdition === id) {
      idEnEdition = null;
    }
    sauvegarderTaches();
    afficherTaches();
  }

  formulaire.addEventListener("submit", (evenement) => {
    evenement.preventDefault();
    const texte = champTache.value.trim();

    if (!texte) {
      afficherErreur("Veuillez saisir une tâche avant d'ajouter.");
      champTache.focus();
      return;
    }

    afficherErreur("");
    ajouterTache(texte);
    champTache.value = "";
    champTache.focus();
  });

  champTache.addEventListener("input", () => {
    if (champTache.value.trim() !== "") {
      afficherErreur("");
    }
  });

  boutonsFiltre.forEach((bouton) => {
    bouton.addEventListener("click", () => {
      filtreActif = bouton.dataset.filtre;
      boutonsFiltre.forEach((b) => {
        const actif = b === bouton;
        b.classList.toggle("actif", actif);
        b.setAttribute("aria-pressed", String(actif));
      });
      afficherTaches();
    });
  });

  btnEffacerTerminees.addEventListener("click", () => {
    taches = taches.filter((t) => !t.terminee);
    sauvegarderTaches();
    afficherTaches();
  });

  afficherTaches();
});
