/* ==========================================================================
   Projet 2 — Interactions JavaScript du restaurant Dar El Medina
   1. Menu hamburger responsive (ouverture/fermeture + touche Échap)
   2. Filtres par catégorie sur la carte des plats
   3. Validation complète du formulaire de réservation
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const btnHamburger = document.getElementById("btn-hamburger");
  const navPrincipale = document.getElementById("nav-principale");
  const boutonsFiltre = document.querySelectorAll(".btn-filtre");
  const cartesPlats = document.querySelectorAll(".carte-plat");
  const formulaire = document.getElementById("formulaire-reservation");
  const inputDate = document.getElementById("res-date");

  // --- 1. Menu hamburger mobile ---
  function definirEtatMenu(ouvert) {
    navPrincipale.classList.toggle("ouvert", ouvert);
    btnHamburger.classList.toggle("actif", ouvert);
    btnHamburger.setAttribute("aria-expanded", String(ouvert));
    btnHamburger.setAttribute("aria-label", ouvert ? "Fermer le menu" : "Ouvrir le menu");
  }

  btnHamburger.addEventListener("click", () => {
    const estOuvert = navPrincipale.classList.contains("ouvert");
    definirEtatMenu(!estOuvert);
  });

  navPrincipale.querySelectorAll("a").forEach((lien) => {
    lien.addEventListener("click", () => definirEtatMenu(false));
  });

  document.addEventListener("keydown", (evenement) => {
    if (evenement.key === "Escape") {
      definirEtatMenu(false);
    }
  });

  // --- 2. Filtre par catégorie sur la carte ---
  boutonsFiltre.forEach((bouton) => {
    bouton.addEventListener("click", () => {
      const categorie = bouton.dataset.categorie;

      boutonsFiltre.forEach((b) => {
        const actif = b === bouton;
        b.classList.toggle("actif", actif);
        b.setAttribute("aria-pressed", String(actif));
      });

      cartesPlats.forEach((carte) => {
        const visible = categorie === "tous" || carte.dataset.categorie === categorie;
        carte.classList.toggle("masque", !visible);
      });
    });
  });

  // --- 3. Date minimale = aujourd'hui ---
  function dateAujourdHuiISO() {
    const maintenant = new Date();
    const annee = maintenant.getFullYear();
    const mois = String(maintenant.getMonth() + 1).padStart(2, "0");
    const jour = String(maintenant.getDate()).padStart(2, "0");
    return `${annee}-${mois}-${jour}`;
  }

  const aujourdhui = dateAujourdHuiISO();
  if (inputDate) {
    inputDate.min = aujourdhui;
  }

  // --- 4. Validation du formulaire de réservation ---
  const champs = {
    nom: { el: document.getElementById("res-nom"), err: document.getElementById("err-res-nom") },
    tel: { el: document.getElementById("res-tel"), err: document.getElementById("err-res-tel") },
    date: { el: inputDate, err: document.getElementById("err-res-date") },
    heure: { el: document.getElementById("res-heure"), err: document.getElementById("err-res-heure") },
    personnes: { el: document.getElementById("res-personnes"), err: document.getElementById("err-res-personnes") }
  };
  const succes = document.getElementById("succes-reservation");

  function majErreur(champ, message) {
    champ.err.textContent = message;
    champ.el.classList.toggle("invalide", message !== "");
  }

  formulaire.addEventListener("submit", (evenement) => {
    evenement.preventDefault();
    succes.textContent = "";
    succes.classList.remove("visible");

    let valide = true;

    const nom = champs.nom.el.value.trim();
    if (nom.length < 2) {
      majErreur(champs.nom, "Veuillez saisir votre nom (au moins 2 caractères).");
      valide = false;
    } else {
      majErreur(champs.nom, "");
    }

    const chiffresTel = champs.tel.el.value.replace(/\D/g, "");
    if (chiffresTel.length < 8) {
      majErreur(champs.tel, "Veuillez saisir un numéro de téléphone valide (8 chiffres minimum).");
      valide = false;
    } else {
      majErreur(champs.tel, "");
    }

    const dateChoisie = champs.date.el.value;
    if (!dateChoisie) {
      majErreur(champs.date, "Veuillez sélectionner une date.");
      valide = false;
    } else if (dateChoisie < aujourdhui) {
      majErreur(champs.date, "La date ne peut pas être dans le passé.");
      valide = false;
    } else {
      majErreur(champs.date, "");
    }

    const heure = champs.heure.el.value;
    if (!heure) {
      majErreur(champs.heure, "Veuillez choisir un créneau horaire.");
      valide = false;
    } else {
      majErreur(champs.heure, "");
    }

    const nbPersonnes = Number(champs.personnes.el.value);
    if (!Number.isInteger(nbPersonnes) || nbPersonnes < 1 || nbPersonnes > 12) {
      majErreur(champs.personnes, "Indiquez un nombre entier entre 1 et 12 personnes.");
      valide = false;
    } else {
      majErreur(champs.personnes, "");
    }

    if (valide) {
      const dateFormatee = new Date(`${dateChoisie}T00:00:00`).toLocaleDateString("fr-FR");
      const motPersonne = nbPersonnes > 1 ? "personnes" : "personne";
      succes.textContent = `Merci ${nom} ! Votre demande pour ${nbPersonnes} ${motPersonne} le ${dateFormatee} à ${heure} est enregistrée (simulation).`;
      succes.classList.add("visible");
      formulaire.reset();
      champs.personnes.el.value = "2";
    }
  });
});
