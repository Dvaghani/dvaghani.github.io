/* Everything the pages say that is not in content.js. `lang` on <html> picks the language. */
(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Words = api[root.document.documentElement.lang] || api.en;
})(typeof globalThis === "undefined" ? this : globalThis, function () {
  "use strict";

  return {
    en: {
      projects: "projects",
      experience: "experience",
      about: "about",
      contact: "contact",
      sections: "Sections",
      menu: "Menu",
      close: "Close",
      skip: "Skip to content",
      pause: "Pause animations",
      resume: "Play animations",
      scene: "A scaffold drawn in terminal characters. Near parts are dense and bright, far parts faint.",
      sceneCaption: "Depth map from my thesis",
      seeProjects: "See projects",
      nextProject: "Next project",
      work: "Work",
      education: "Education",
      timeline: "Work and education on a time scale",
      skills: "skills",
      basedIn: "Based in",
      focus: "Fields",
      status: "Status",
      invitation: "Hiring, or have a question about one of these projects? Write to me.",
      watch: "Watch video",
      copy: "Copy address",
      copied: "Copied",
      canCaption: "Left: raw CAN messages, with the engine speed in purple. Right: the same data as a readable value. Example data.",
      layoutAfter: "Design based on",
    },
    de: {
      projects: "projekte",
      experience: "erfahrung",
      about: "über-mich",
      contact: "kontakt",
      sections: "Abschnitte",
      menu: "Menü",
      close: "Schließen",
      skip: "Zum Inhalt springen",
      pause: "Animationen anhalten",
      resume: "Animationen abspielen",
      scene: "Ein Baugerüst aus Terminalzeichen. Nahe Teile sind dicht und hell, ferne schwach.",
      sceneCaption: "Tiefenkarte aus meiner Masterarbeit",
      seeProjects: "Projekte ansehen",
      nextProject: "Nächstes Projekt",
      work: "Beruf",
      education: "Ausbildung",
      timeline: "Beruf und Ausbildung auf einer Zeitachse",
      skills: "kenntnisse",
      basedIn: "Standort",
      focus: "Schwerpunkte",
      status: "Status",
      invitation: "Sie suchen Verstärkung oder haben eine Frage zu einem der Projekte? Schreiben Sie mir.",
      watch: "Video ansehen",
      copy: "Adresse kopieren",
      copied: "Kopiert",
      canCaption: "Links: rohe CAN-Botschaften, die Motordrehzahl in Violett. Rechts: dieselben Daten als lesbarer Wert. Beispieldaten.",
      layoutAfter: "Design nach",
    },
  };
});
