/*
 * Everything the English page says. The German text is in content.de.js; change both together.
 * Mistakes are reported on the page, with the place to look at.
 */
window.PORTFOLIO = {
  name: "Dhruvit Vaghani",
  // Lower case, no spaces.
  handle: "dhruvit",
  role: "Automotive Software & AI Engineer",
  // The fields you work in, shown as labels under the headline.
  focus: ["Automotive software", "Edge AI", "System engineering", "Applied AI"],
  location: "Chemnitz, Germany (open to relocation)",
  // The first thing a visitor reads.
  headline: "I automate HiL tests, develop engineering tools for vehicles and bring AI onto embedded hardware, with more than three years at IAV and an M.Sc. in Automotive Software Engineering.",
  status: "Open to full-time roles",
  // Offered for download at the top. This copy has no phone number in it; keep it that way.
  resume: { label: "Résumé (PDF)", href: "media/dhruvit-vaghani-resume.pdf" },
  // The other language. Its pages are in de/.
  translation: { lang: "de", label: "Deutsch" },

  about: [
    "I hold an M.Sc. in Automotive Software Engineering from TU Chemnitz and spent more than three years at IAV, building HiL test automation, engineering tools in Python and C#, and data pipelines for autonomous driving.",
    "In my own projects I ship AI systems end to end: a German tutor you can talk to, a local assistant that answers from AUTOSAR specifications, and an open-source CAN decoder written in Rust.",
    "Away from the keyboard: football, cricket, hiking and PC gaming.",
  ],

  /*
   * Order matters: it is the order on the home page.
   * Every project gets its own page, named after its `slug`. `short` is the big title,
   * `result` its key number. Run `npm run pages` after adding one.
   * `preview` is the silent loop on the home page; with `crop` it fills its space and loses
   * its edges. `video`, `clip`, `photo`, `pipeline` and
   * `demo` belong to the project's own page. All of them are optional.
   */
  projects: [
    {
      slug: "stereo-depth",
      name: "Depth Map Generation Using Stereo-Vision Cameras",
      short: "Stereo Depth",
      result: { value: "2.3–4.9 mm", label: "RMS depth error of my stereo rig, from 0.75 to 6 m" },
      year: "2026",
      summary: "My master's thesis: a stereo camera rig that tells how far away each object is, running on NVIDIA Jetson boards.",
      detail: [
        { title: "Hardware and accuracy", text: "I built and calibrated the rig from two Logitech Brio webcams. Against a laser rangefinder it stays within 2.3 to 4.9 mm RMS error from 0.75 to 6 m." },
        { title: "Models", text: "Fine-tuned RAFT-Stereo reaches 1.80% D1 on KITTI and 3.74% on Middlebury. It is paired with a YOLO11s-seg detector trained on drone images with 11 construction-site classes." },
        { title: "Calibration and speed", text: "When the cameras shift, the rig notices and recalibrates itself without a checkerboard. With TensorRT the full pipeline runs at 8.97 FPS on a Jetson Orin NX." },
      ],
      stack: ["PyTorch", "TensorRT", "OpenCV", "RAFT-Stereo", "YOLO", "Jetson"],
      links: [{ label: "Code", href: "https://github.com/Dvaghani/stereo-depth" }],
      preview: {
        src: "media/rig-sweep.mp4",
        crop: true,
        poster: "media/rig-sweep.jpg",
        width: 960,
        height: 540,
        caption: "My rig in front of a scaffold: the picture changes between the camera and the depth map.",
      },
      video: {
        src: "media/thesis.mp4",
        length: "1:47",
        poster: "media/thesis.jpg",
        width: 1344,
        height: 782,
        caption: "Top: camera image with the distance to each object. Bottom: the depth map behind it.",
        credit: { label: "Street footage: KITTI dataset, CC BY-NC-SA 3.0", href: "https://www.cvlibs.net/datasets/kitti/" },
      },
      // Plays silently in a loop.
      clip: {
        src: "media/rig-walk.mp4",
        poster: "media/rig-walk.jpg",
        width: 1600,
        height: 450,
        caption: "My rig in front of a scaffold, stepping back from 0.6 to 6 m. Left: the camera. Right: the depth map.",
      },
      photo: {
        src: "media/rig.jpg",
        width: 1200,
        height: 840,
        alt: "Two black Logitech Brio webcams mounted side by side on an aluminium rail, on a wooden table.",
        caption: "The rig: two webcams on an aluminium rail I drilled for three camera distances, 110, 160 and 280 mm.",
      },
      // The steps from camera to result, drawn by pipeline.js.
      pipeline: {
        title: "From two cameras to a distance",
        device: "NVIDIA Jetson",
        inputs: [{ name: "Left camera" }, { name: "Right camera" }],
        prepare: { name: "Rectify", note: "Lines up both images" },
        branches: [
          { name: "RAFT-Stereo", note: "Depth for every pixel" },
          { name: "YOLO11s-seg", note: "A box around every object" },
        ],
        output: { name: "Distance per object", note: "Median depth in each box, from the pixels the model is sure about" },
      },
    },
    {
      slug: "ai-german-tutor",
      name: "AI German Tutor",
      short: "German Tutor",
      result: { value: "Public beta", label: "a spoken German lesson you can try now" },
      year: "2026",
      summary: "Learn German by talking to a tutor that listens, corrects and remembers your mistakes.",
      detail: [
        { title: "Lesson and grading", text: "Code runs the lesson and the grading. The language model only does the talking, within the vocabulary taught so far." },
        { title: "Pronunciation check", text: "A phoneme model checks what you actually said. When it is unsure, the tutor asks \"did you mean...?\" instead of marking you wrong." },
        { title: "Where it runs", text: "In public beta on GCP and Vercel." },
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
        caption: "A spoken lesson: the tutor hears the wrong article and asks again.",
      },
      video: {
        src: "media/german-tutor.mp4",
        length: "0:43",
        poster: "media/german-tutor.jpg",
        width: 1280,
        height: 720,
        caption: "With sound: the tutor hears the wrong article, explains it and asks again. The learner is a synthetic voice.",
      },
    },
    {
      slug: "autospec-assistant",
      name: "Autospec Assistant",
      short: "Autospec",
      result: { value: "52 → 100%", label: "retrieval hit@5 on my AUTOSAR evaluation questions" },
      year: "2026",
      summary: "Ask questions about AUTOSAR specifications and get answers with the exact page.",
      detail: [
        { title: "Fully local", text: "Runs fully locally with Qwen 2.5 7B. Works as an MCP server for Claude and as a LangGraph agent that also reads HiL test logs." },
        { title: "Finding the right page", text: "Keyword and vector search plus reranking raised retrieval hit@5 from 52% to 100% on my evaluation questions." },
      ],
      stack: ["LangGraph", "MCP", "Qdrant", "Ollama", "Docker"],
      links: [{ label: "Code", href: "https://github.com/Dvaghani/autospec-assistant" }],
      preview: {
        src: "media/autospec-preview.mp4",
        poster: "media/autospec.jpg",
        width: 1074,
        height: 604,
        caption: "A terminal session: the assistant reads a test log and cites the AUTOSAR page.",
      },
      video: {
        src: "media/autospec.mp4",
        length: "0:40",
        poster: "media/autospec.jpg",
        width: 1074,
        height: 604,
        caption: "Claude uses the assistant to read a test log and look up the matching AUTOSAR rule.",
      },
    },
    {
      slug: "polars-can",
      name: "polars-can",
      short: "polars-can",
      result: { value: "49×", label: "faster CAN decoding than a per-frame cantools loop" },
      year: "2026",
      summary: "A Polars plugin in Rust that turns raw CAN frames into physical signal values.",
      detail: [
        { title: "Speed", text: "Decodes about 2.9 million frames per second, 49 times faster than a per-frame cantools loop." },
        { title: "Open source", text: "Open source, with ready-made wheels for Linux, macOS and Windows. Tested against cantools." },
      ],
      stack: ["Rust", "PyO3", "Polars", "Python"],
      demo: "can",
      links: [
        { label: "PyPI", href: "https://pypi.org/project/polars-can/" },
        { label: "Code", href: "https://github.com/Dvaghani/polars-can" },
      ],
    },
  ],

  // Newest first.
  experience: [
    {
      from: "07/2023",
      to: "09/2026",
      role: "Software Developer",
      org: "IAV GmbH",
      summary: "Stollberg (Chemnitz), Germany",
      groups: [
        {
          title: "HiL toolchain and test automation",
          items: [
            "Integrated the OpenAI API into ECU-TEST to check HiL camera outputs against ground-truth references, and benchmarked prompts to make the checks more reliable.",
            "Built a C# (WPF/MVVM) editor for an undocumented XML test-case format, with xUnit tests that prove files survive a round trip unchanged.",
            "Automated the processing and interactive plotting of HiL test runs with Python and Plotly, replacing manual inspection.",
            "Developed a PyQt5 diff tool for CAN messages and signals in DBC files, and automated syncing between Excel, test management and ticketing.",
          ],
        },
        {
          title: "Autonomous driving, communication and data",
          items: [
            "Engineered a two-way WebRTC audio and video link between an autonomous shuttle and its control center, and an MQTT dashboard that detects unusual sounds.",
            "Recorded time-synchronized camera, IMU, CAN and LiDAR data on autonomous test drives.",
          ],
        },
      ],
    },
    {
      from: "09/2020",
      to: "09/2022",
      role: "Freelance Software Developer",
      org: "Self-employed",
      summary: "Surat, India",
      detail: ["Designed and delivered an inventory management application covering stock, invoicing and reporting."],
    },
    {
      from: "04/2020",
      to: "07/2020",
      role: "Embedded Android Developer Intern",
      org: "VIHA IT Solution",
      summary: "Surat, India",
      detail: ["Developed Android apps that talk to IoT hardware, with unit and instrumentation tests for the device communication."],
    },
  ],

  // Newest first.
  education: [
    {
      from: "10/2022",
      to: "10/2026",
      role: "M.Sc. Automotive Software Engineering",
      org: "TU Chemnitz",
      summary: "Chemnitz, Germany",
      detail: ["Master's thesis: \"Depth Map Generation Using Stereo-Vision Cameras\"."],
    },
    {
      from: "06/2016",
      to: "08/2020",
      role: "B.E. Computer Engineering",
      org: "Gujarat Technological University",
      summary: "Surat, India",
      detail: ["Selected for the Smart India Hackathon 2020 (Hardware). Award at the Design Engineering Fair 2019 (SSASIT)."],
    },
  ],

  skills: [
    { group: "Programming", items: ["Python", "C#", "C++", "Rust", "TypeScript", "SQL"] },
    { group: "LLMs, RAG and speech", items: ["Hybrid RAG", "Reranking", "LangGraph", "MCP", "Ollama", "LLM evaluation", "Whisper", "wav2vec2", "TTS"] },
    { group: "Computer vision and edge AI", items: ["PyTorch", "ONNX", "TensorRT", "OpenCV", "RAFT-Stereo", "YOLO", "NVIDIA Jetson"] },
    { group: "Automotive and testing", items: ["HiL/SiL", "ECU-TEST", "CAN / DBC", "AUTOSAR", "pytest", "xUnit"] },
    { group: "Backend and data", items: ["FastAPI", "React", "REST APIs", "SQLite", "Polars", "WPF/MVVM", "PyQt5", "WebRTC", "MQTT"] },
    { group: "Cloud and tools", items: ["Docker", "Linux", "GCP", "Azure", "Git", "GitHub Actions", "GitLab CI", "Claude Code", "T3 Code"] },
    { group: "Languages", items: ["English (C1)", "German (B1, working toward B2)"] },
  ],

  // The first entry is used for the main contact link.
  contact: [
    { label: "email", text: "dhruvitkvaghani@gmail.com", href: "mailto:dhruvitkvaghani@gmail.com" },
    { label: "github", text: "Dvaghani", href: "https://github.com/Dvaghani" },
    { label: "linkedin", text: "dhruvit-vaghani", href: "https://www.linkedin.com/in/dhruvit-vaghani" },
    { label: "xing", text: "Dhruvit_Vaghani063408", href: "https://www.xing.com/profile/Dhruvit_Vaghani063408" },
  ],
};
