/* ==========================================================================
   Projet 4 — Convertisseur d'unités et de devises
   Catégories : longueur, masse, température, devises (taux indicatifs).
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // Définitions des unités et facteurs par rapport à l'unité de base
  const DONNEES_CONVERSION = {
    longueur: {
      defautDepart: "m",
      defautArrivee: "cm",
      unites: {
        km: { libelle: "Kilomètre (km)", facteur: 1000 },
        m: { libelle: "Mètre (m)", facteur: 1 },
        cm: { libelle: "Centimètre (cm)", facteur: 0.01 },
        mm: { libelle: "Millimètre (mm)", facteur: 0.001 },
        mi: { libelle: "Mile (mi)", facteur: 1609.344 },
        ft: { libelle: "Pied (ft)", facteur: 0.3048 },
        in: { libelle: "Pouce (in)", facteur: 0.0254 }
      }
    },
    masse: {
      defautDepart: "kg",
      defautArrivee: "g",
      unites: {
        t: { libelle: "Tonne (t)", facteur: 1000 },
        kg: { libelle: "Kilogramme (kg)", facteur: 1 },
        g: { libelle: "Gramme (g)", facteur: 0.001 },
        mg: { libelle: "Milligramme (mg)", facteur: 0.000001 },
        lb: { libelle: "Livre (lb)", facteur: 0.45359237 },
        oz: { libelle: "Once (oz)", facteur: 0.028349523125 }
      }
    },
    temperature: {
      defautDepart: "C",
      defautArrivee: "F",
      unites: {
        C: { libelle: "Degré Celsius (°C)", symbole: "°C" },
        F: { libelle: "Degré Fahrenheit (°F)", symbole: "°F" },
        K: { libelle: "Kelvin (K)", symbole: "K" }
      }
    },
    devises: {
      defautDepart: "EUR",
      defautArrivee: "TND",
      // Taux indicatifs saisis manuellement (valeur de 1 unité exprimée en TND).
      // À actualiser librement dans cet objet si besoin.
      unites: {
        TND: { libelle: "Dinar tunisien (TND)", facteur: 1 },
        EUR: { libelle: "Euro (EUR)", facteur: 3.38 },
        USD: { libelle: "Dollar américain (USD)", facteur: 3.12 },
        GBP: { libelle: "Livre sterling (GBP)", facteur: 3.96 },
        CAD: { libelle: "Dollar canadien (CAD)", facteur: 2.27 },
        MAD: { libelle: "Dirham marocain (MAD)", facteur: 0.31 }
      }
    }
  };

  const boutonsCategorie = document.querySelectorAll(".btn-categorie");
  const formulaire = document.getElementById("formulaire-conversion");
  const inputValeur = document.getElementById("valeur-entree");
  const selectDepart = document.getElementById("unite-depart");
  const selectArrivee = document.getElementById("unite-arrivee");
  const btnInverser = document.getElementById("btn-inverser");
  const btnReset = document.getElementById("btn-reinitialiser");
  const messageErreur = document.getElementById("message-erreur");
  const resultatPrincipal = document.getElementById("resultat-principal");
  const tauxDetail = document.getElementById("taux-detail");
  const noteDevises = document.getElementById("note-devises");
  const listeHistorique = document.getElementById("liste-historique");
  const historiqueVide = document.getElementById("historique-vide");
  const btnViderHistorique = document.getElementById("btn-vider-historique");

  let categorieActive = "longueur";
  let historique = [];

  function formaterNombre(nombre, estDevise) {
    if (Object.is(nombre, -0) || Math.abs(nombre) < 1e-12) {
      return "0";
    }
    if (estDevise) {
      return new Intl.NumberFormat("fr-FR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(nombre);
    }
    const valeurAbs = Math.abs(nombre);
    if (valeurAbs >= 1e9 || valeurAbs < 0.0001) {
      return nombre.toExponential(4).replace(".", ",");
    }
    return new Intl.NumberFormat("fr-FR", {
      maximumFractionDigits: 4
    }).format(nombre);
  }

  function symboleUnite(categorie, code) {
    if (categorie === "temperature") {
      return DONNEES_CONVERSION.temperature.unites[code].symbole;
    }
    return code;
  }

  function convertirValeur(valeur, categorie, depart, arrivee) {
    if (categorie === "temperature") {
      let celsius = valeur;
      if (depart === "F") {
        celsius = (valeur - 32) * (5 / 9);
      } else if (depart === "K") {
        celsius = valeur - 273.15;
      }

      if (celsius < -273.15001) {
        return { erreur: "La température saisie est inférieure au zéro absolu (-273,15 °C)." };
      }

      let resultat = celsius;
      if (arrivee === "F") {
        resultat = celsius * (9 / 5) + 32;
      } else if (arrivee === "K") {
        resultat = celsius + 273.15;
      }
      return { valeur: resultat };
    }

    const unites = DONNEES_CONVERSION[categorie].unites;
    const enBase = valeur * unites[depart].facteur;
    const resultat = enBase / unites[arrivee].facteur;
    return { valeur: resultat };
  }

  function remplirSelects(categorie) {
    const config = DONNEES_CONVERSION[categorie];
    selectDepart.innerHTML = "";
    selectArrivee.innerHTML = "";

    Object.entries(config.unites).forEach(([code, info]) => {
      const opt1 = document.createElement("option");
      opt1.value = code;
      opt1.textContent = info.libelle;
      selectDepart.appendChild(opt1);

      const opt2 = document.createElement("option");
      opt2.value = code;
      opt2.textContent = info.libelle;
      selectArrivee.appendChild(opt2);
    });

    selectDepart.value = config.defautDepart;
    selectArrivee.value = config.defautArrivee;
    noteDevises.classList.toggle("cache", categorie !== "devises");
  }

  function calculer(enregistrerDansHistorique) {
    const brut = inputValeur.value.trim().replace(",", ".");
    messageErreur.textContent = "";
    inputValeur.classList.remove("invalide");

    if (brut === "") {
      resultatPrincipal.textContent = "—";
      tauxDetail.textContent = "";
      messageErreur.textContent = "Veuillez saisir une valeur numérique à convertir.";
      inputValeur.classList.add("invalide");
      return;
    }

    const nombre = Number(brut);
    if (!Number.isFinite(nombre)) {
      resultatPrincipal.textContent = "—";
      tauxDetail.textContent = "";
      messageErreur.textContent = "La saisie doit être un nombre valide (ex. 25 ou 12,5).";
      inputValeur.classList.add("invalide");
      return;
    }

    const depart = selectDepart.value;
    const arrivee = selectArrivee.value;
    const conversion = convertirValeur(nombre, categorieActive, depart, arrivee);

    if (conversion.erreur) {
      resultatPrincipal.textContent = "—";
      tauxDetail.textContent = "";
      messageErreur.textContent = conversion.erreur;
      inputValeur.classList.add("invalide");
      return;
    }

    const estDevise = categorieActive === "devises";
    const symDepart = symboleUnite(categorieActive, depart);
    const symArrivee = symboleUnite(categorieActive, arrivee);
    const texteResultat = `${formaterNombre(nombre, false)} ${symDepart} = ${formaterNombre(conversion.valeur, estDevise)} ${symArrivee}`;
    resultatPrincipal.textContent = texteResultat;

    if (categorieActive !== "temperature") {
      const unitaire = convertirValeur(1, categorieActive, depart, arrivee).valeur;
      tauxDetail.textContent = `Équivalence unitaire : 1 ${symDepart} = ${formaterNombre(unitaire, estDevise)} ${symArrivee}`;
    } else {
      tauxDetail.textContent = "Formule exacte (échelle Celsius / Fahrenheit / Kelvin).";
    }

    if (enregistrerDansHistorique) {
      historique.unshift(texteResultat);
      if (historique.length > 5) {
        historique.pop();
      }
      afficherHistorique();
    }
  }

  function afficherHistorique() {
    listeHistorique.innerHTML = "";
    if (historique.length === 0) {
      historiqueVide.classList.remove("cache");
      return;
    }
    historiqueVide.classList.add("cache");
    historique.forEach((ligne) => {
      const li = document.createElement("li");
      li.textContent = ligne;
      listeHistorique.appendChild(li);
    });
  }

  boutonsCategorie.forEach((bouton) => {
    bouton.addEventListener("click", () => {
      categorieActive = bouton.dataset.categorie;
      boutonsCategorie.forEach((b) => {
        const actif = b === bouton;
        b.classList.toggle("actif", actif);
        b.setAttribute("aria-pressed", String(actif));
      });
      remplirSelects(categorieActive);
      calculer(false);
    });
  });

  inputValeur.addEventListener("input", () => calculer(false));
  selectDepart.addEventListener("change", () => calculer(false));
  selectArrivee.addEventListener("change", () => calculer(false));

  btnInverser.addEventListener("click", () => {
    const temp = selectDepart.value;
    selectDepart.value = selectArrivee.value;
    selectArrivee.value = temp;
    calculer(false);
  });

  formulaire.addEventListener("submit", (evenement) => {
    evenement.preventDefault();
    calculer(true);
  });

  btnReset.addEventListener("click", () => {
    inputValeur.value = "";
    messageErreur.textContent = "";
    inputValeur.classList.remove("invalide");
    resultatPrincipal.textContent = "—";
    tauxDetail.textContent = "";
    inputValeur.focus();
  });

  btnViderHistorique.addEventListener("click", () => {
    historique = [];
    afficherHistorique();
  });

  // Initialisation
  remplirSelects(categorieActive);
  calculer(false);
});
