/*
 * Deutscher Text der Seite. Das englische Original steht in content.js.
 * Beide Dateien bei jeder Änderung gemeinsam pflegen.
 */
window.PORTFOLIO = {
  name: "Dhruvit Vaghani",
  handle: "dhruvit",
  role: "Softwareentwickler für Automotive & KI",
  focus: ["Automotive-Software", "Edge-KI", "Systems Engineering", "Angewandte KI"],
  location: "Chemnitz, Deutschland (umzugsbereit)",
  headline: "Ich automatisiere HiL-Tests, entwickle Engineering-Tools für die Fahrzeugentwicklung und bringe KI auf Embedded-Hardware. Mein Hintergrund: mehr als drei Jahre bei der IAV und ein M.Sc. in Automotive Software Engineering.",
  status: "Offen für Vollzeitstellen",
  // Ohne Telefonnummer; das soll so bleiben.
  resume: { label: "Lebenslauf (PDF)", href: "media/dhruvit-vaghani-lebenslauf.pdf" },
  translation: { lang: "en", label: "English" },

  about: [
    "Ich habe meinen M.Sc. in Automotive Software Engineering an der TU Chemnitz abgeschlossen und war mehr als drei Jahre bei der IAV. Dort habe ich HiL-Testautomatisierung, Engineering-Tools in Python und C# sowie Datenpipelines für das autonome Fahren entwickelt.",
    "In eigenen Projekten setze ich KI-Systeme komplett selbst um: einen Sprachtutor für Deutsch, mit dem man sich unterhalten kann, einen lokalen Assistenten, der Fragen anhand von AUTOSAR-Spezifikationen beantwortet, und einen Open-Source-CAN-Decoder in Rust.",
    "In meiner Freizeit: Fußball, Cricket, Wandern und PC-Spiele.",
  ],

  projects: [
    {
      slug: "stereo-depth",
      name: "Erstellung von Tiefenkarten mit Stereo-Vision-Kameras",
      short: "Stereo-Tiefe",
      result: { value: "2,3–4,9 mm", label: "RMS-Tiefenfehler meiner Stereokamera zwischen 0,75 und 6 m" },
      year: "2026",
      summary: "Meine Masterarbeit: ein Stereo-Kamerasystem, das die Entfernung zu jedem Objekt bestimmt und auf NVIDIA-Jetson-Boards läuft.",
      detail: [
        { title: "Hardware und Genauigkeit", text: "Das System habe ich aus zwei Logitech-Brio-Webcams aufgebaut und kalibriert. Im Vergleich mit einem Laser-Entfernungsmesser liegt der RMS-Fehler zwischen 0,75 und 6 m bei 2,3 bis 4,9 mm." },
        { title: "Modelle", text: "Nach dem Fine-Tuning erreicht RAFT-Stereo 1,80 % D1 auf KITTI und 3,74 % auf Middlebury. Dazu kommt ein YOLO11s-seg-Detektor, trainiert auf Drohnenaufnahmen mit 11 Baustellenklassen." },
        { title: "Kalibrierung und Geschwindigkeit", text: "Verschieben sich die Kameras, erkennt das System die Abweichung und kalibriert sich ohne Schachbrett neu. Mit TensorRT läuft die gesamte Pipeline mit 8,97 FPS auf einem Jetson Orin NX." },
      ],
      stack: ["PyTorch", "TensorRT", "OpenCV", "RAFT-Stereo", "YOLO", "Jetson"],
      links: [{ label: "Code", href: "https://github.com/Dvaghani/stereo-depth" }],
      preview: {
        src: "media/rig-sweep.mp4",
        crop: true,
        poster: "media/rig-sweep.jpg",
        width: 960,
        height: 540,
        caption: "Mein Kamerasystem vor einem Baugerüst: Das Bild wechselt zwischen Kamera und Tiefenkarte.",
      },
      video: {
        src: "media/thesis.mp4",
        length: "1:47",
        poster: "media/thesis.jpg",
        width: 1344,
        height: 782,
        caption: "Oben: Kamerabild mit der Entfernung zu jedem Objekt. Unten: die zugehörige Tiefenkarte.",
        credit: { label: "Straßenaufnahmen: KITTI-Datensatz, CC BY-NC-SA 3.0", href: "https://www.cvlibs.net/datasets/kitti/" },
      },
      clip: {
        src: "media/rig-walk.mp4",
        poster: "media/rig-walk.jpg",
        width: 1600,
        height: 450,
        caption: "Mein Kamerasystem an einem Baugerüst, beim Zurückgehen von 0,6 auf 6 m. Links: die Kamera. Rechts: die Tiefenkarte.",
      },
      photo: {
        src: "media/rig.jpg",
        width: 1200,
        height: 840,
        alt: "Zwei schwarze Logitech-Brio-Webcams nebeneinander auf einer Aluminiumschiene, auf einem Holztisch.",
        caption: "Der Aufbau: zwei Webcams auf einer Aluminiumschiene, in die ich Löcher für drei Kameraabstände gebohrt habe (110, 160 und 280 mm).",
      },
      pipeline: {
        title: "Von zwei Kameras zur Entfernung",
        device: "NVIDIA Jetson",
        inputs: [{ name: "Linke Kamera" }, { name: "Rechte Kamera" }],
        prepare: { name: "Rektifizieren", note: "Richtet beide Bilder aus" },
        branches: [
          { name: "RAFT-Stereo", note: "Tiefe für jedes Pixel" },
          { name: "YOLO11s-seg", note: "Box um jedes Objekt" },
        ],
        output: { name: "Entfernung pro Objekt", note: "Mediantiefe je Box aus den Pixeln, bei denen das Modell sicher ist" },
      },
    },
    {
      slug: "ai-german-tutor",
      name: "KI-Deutschtutor",
      short: "Deutschtutor",
      result: { value: "Öffentliche Beta", label: "eine gesprochene Deutschlektion, sofort ausprobierbar" },
      year: "2026",
      summary: "Deutsch lernen im Gespräch mit einem Tutor, der zuhört, korrigiert und sich Ihre Fehler merkt.",
      detail: [
        { title: "Lektion und Bewertung", text: "Ablauf und Bewertung der Lektion steuert der Code. Das Sprachmodell übernimmt nur das Gespräch und bleibt dabei beim bisher behandelten Wortschatz." },
        { title: "Aussprache", text: "Ein Phonemmodell prüft, was Sie tatsächlich gesagt haben. Ist es unsicher, fragt der Tutor „Meinten Sie …?“, statt die Antwort als falsch zu werten." },
        { title: "Betrieb", text: "Läuft als öffentliche Beta auf GCP und Vercel." },
      ],
      stack: ["FastAPI", "React", "wav2vec2", "ONNX", "GCP"],
      links: [
        { label: "Live demo", href: "https://deutsch-sprechen-ai.vercel.app" },
        { label: "Code", href: "https://github.com/Dvaghani/deutsch-sprechen-ai" },
      ],
      preview: {
        src: "media/german-tutor-preview.mp4",
        crop: true,
        poster: "media/german-tutor.jpg",
        width: 1280,
        height: 720,
        caption: "Eine gesprochene Lektion: Der Tutor hört den falschen Artikel und fragt noch einmal.",
      },
      video: {
        src: "media/german-tutor.mp4",
        length: "0:43",
        poster: "media/german-tutor.jpg",
        width: 1280,
        height: 720,
        caption: "Mit Ton: Der Tutor hört den falschen Artikel, erklärt ihn und fragt noch einmal. Die Stimme des Lernenden ist synthetisch.",
      },
    },
    {
      slug: "autospec-assistant",
      name: "Autospec Assistant",
      short: "Autospec",
      result: { value: "52 → 100 %", label: "Retrieval-hit@5 bei meinen AUTOSAR-Evaluationsfragen" },
      year: "2026",
      summary: "Fragen zu AUTOSAR-Spezifikationen stellen und Antworten mit genauer Seitenangabe erhalten.",
      detail: [
        { title: "Komplett lokal", text: "Läuft vollständig lokal mit Qwen 2.5 7B. Nutzbar als MCP-Server für Claude und als LangGraph-Agent, der auch HiL-Testlogs liest." },
        { title: "Die richtige Seite finden", text: "Durch Stichwort- und Vektorsuche mit Reranking stieg hit@5 im Retrieval bei meinen Evaluationsfragen von 52 % auf 100 %." },
      ],
      stack: ["LangGraph", "MCP", "Qdrant", "Ollama", "Docker"],
      links: [{ label: "Code", href: "https://github.com/Dvaghani/autospec-assistant" }],
      preview: {
        src: "media/autospec-preview.mp4",
        poster: "media/autospec.jpg",
        width: 1074,
        height: 604,
        caption: "Eine Terminalsitzung: Der Assistent liest ein Testlog und nennt die AUTOSAR-Seite.",
      },
      video: {
        src: "media/autospec.mp4",
        length: "0:40",
        poster: "media/autospec.jpg",
        width: 1074,
        height: 604,
        caption: "Claude liest mit dem Assistenten ein Testlog und sucht die passende AUTOSAR-Regel heraus.",
      },
    },
    {
      slug: "polars-can",
      name: "polars-can",
      short: "polars-can",
      result: { value: "49×", label: "schnellere CAN-Dekodierung als eine cantools-Schleife pro Frame" },
      year: "2026",
      summary: "Ein Polars-Plugin in Rust, das rohe CAN-Frames in physikalische Signalwerte umwandelt.",
      detail: [
        { title: "Geschwindigkeit", text: "Dekodiert rund 2,9 Millionen Frames pro Sekunde, 49-mal schneller als eine cantools-Schleife pro Frame." },
        { title: "Open Source", text: "Open Source, mit fertigen Wheels für Linux, macOS und Windows. Gegen cantools getestet." },
      ],
      stack: ["Rust", "PyO3", "Polars", "Python"],
      demo: "can",
      links: [
        { label: "PyPI", href: "https://pypi.org/project/polars-can/" },
        { label: "Code", href: "https://github.com/Dvaghani/polars-can" },
      ],
    },
  ],

  experience: [
    {
      from: "07/2023",
      to: "09/2026",
      role: "Software Developer",
      org: "IAV GmbH",
      summary: "Stollberg (Chemnitz), Deutschland",
      groups: [
        {
          title: "HiL-Toolchain und Testautomatisierung",
          items: [
            "Integration der OpenAI-API in ECU-TEST zum Abgleich von HiL-Kameraausgaben mit Ground-Truth-Referenzen. Benchmarking der Prompts für zuverlässigere Prüfungen.",
            "Entwicklung eines Editors in C# (WPF/MVVM) für ein undokumentiertes XML-Testfallformat, inkl. xUnit-Tests, die belegen, dass Dateien nach Einlesen und Speichern unverändert bleiben.",
            "Automatisierte Verarbeitung und interaktive Visualisierung von HiL-Testläufen mit Python und Plotly anstelle manueller Sichtung.",
            "Entwicklung eines PyQt5-Tools zum Vergleich von CAN-Botschaften und -Signalen in DBC-Dateien sowie automatisierter Abgleich zwischen Excel, Testmanagement und Ticketsystem.",
          ],
        },
        {
          title: "Autonomes Fahren, Kommunikation und Datenerfassung",
          items: [
            "Umsetzung einer bidirektionalen Audio- und Videoverbindung (WebRTC) zwischen einem autonomen Shuttle und der Leitstelle sowie eines MQTT-Dashboards, das auffällige Geräusche erkennt.",
            "Zeitsynchrone Aufzeichnung von Kamera-, IMU-, CAN- und LiDAR-Daten bei autonomen Testfahrten.",
          ],
        },
      ],
    },
    {
      from: "09/2020",
      to: "09/2022",
      role: "Freiberuflicher Softwareentwickler",
      org: "Selbstständig",
      summary: "Surat, Indien",
      detail: ["Konzeption und Umsetzung einer Anwendung zur Lagerverwaltung mit Bestandsführung, Rechnungsstellung und Reporting."],
    },
    {
      from: "04/2020",
      to: "07/2020",
      role: "Praktikant, Embedded-Android-Entwicklung",
      org: "VIHA IT Solution",
      summary: "Surat, Indien",
      detail: ["Entwicklung von Android-Apps, die mit IoT-Hardware kommunizieren, inkl. Unit- und Instrumentierungstests für die Geräteanbindung."],
    },
  ],

  education: [
    {
      from: "10/2022",
      to: "10/2026",
      role: "M.Sc. Automotive Software Engineering",
      org: "TU Chemnitz",
      summary: "Chemnitz, Deutschland",
      detail: ["Masterarbeit: „Erstellung von Tiefenkarten mit Stereo-Vision-Kameras“."],
    },
    {
      from: "06/2016",
      to: "08/2020",
      role: "B.E. Computer Engineering",
      org: "Gujarat Technological University",
      summary: "Surat, Indien",
      detail: ["Auswahl für den Smart India Hackathon 2020 (Hardware). Auszeichnung auf der Design Engineering Fair 2019 (SSASIT)."],
    },
  ],

  skills: [
    { group: "Programmierung", items: ["Python", "C#", "C++", "Rust", "TypeScript", "SQL"] },
    { group: "LLMs, RAG und Sprachverarbeitung", items: ["Hybrid-RAG", "Reranking", "LangGraph", "MCP", "Ollama", "LLM-Evaluierung", "Whisper", "wav2vec2", "TTS"] },
    { group: "Computer Vision und Edge-KI", items: ["PyTorch", "ONNX", "TensorRT", "OpenCV", "RAFT-Stereo", "YOLO", "NVIDIA Jetson"] },
    { group: "Automotive und Test", items: ["HiL/SiL", "ECU-TEST", "CAN / DBC", "AUTOSAR", "pytest", "xUnit"] },
    { group: "Backend und Daten", items: ["FastAPI", "React", "REST-APIs", "SQLite", "Polars", "WPF/MVVM", "PyQt5", "WebRTC", "MQTT"] },
    { group: "Cloud und Tools", items: ["Docker", "Linux", "GCP", "Azure", "Git", "GitHub Actions", "GitLab CI", "Claude Code", "T3 Code"] },
    { group: "Sprachen", items: ["Englisch (C1)", "Deutsch (B1, auf dem Weg zu B2)"] },
  ],

  contact: [
    { label: "e-mail", text: "dhruvitkvaghani@gmail.com", href: "mailto:dhruvitkvaghani@gmail.com" },
    { label: "github", text: "Dvaghani", href: "https://github.com/Dvaghani" },
    { label: "linkedin", text: "dhruvit-vaghani", href: "https://www.linkedin.com/in/dhruvit-vaghani" },
    { label: "xing", text: "Dhruvit_Vaghani063408", href: "https://www.xing.com/profile/Dhruvit_Vaghani063408" },
  ],
};
