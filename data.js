/* Everything you are likely to edit lives in this file. */
const SITE = {
  email: "shouvikargha6529@gmail.com",
  github: "Skyborg141",

  /* Scrolling banner */
  ticker: ["Full-stack developer", "AI and machine learning", "Breaks things on purpose", "Builds games too", "Rajshahi, Bangladesh"],

  /* The neurons in the brain. One region per area: [area, colour, [[skill, [projects that use it], logo, optional note], ...]].
     The note is shown when a skill has no project here.
     Logos are files in img/tech.
     A neuron grows with the number of projects. Project names must match "projects" or "papers" below. */
  orbits: [
    ["Languages", "#d9861f", [
      ["Python", ["Quattro AI", "Varisight", "Wave Equation Simulator", "Heart Disease Prediction", "Attn-GAN", "Bangla sentiment"], "python"],
      ["JavaScript", ["Jatrify", "Quattro AI", "Nouka: Boat Simulator", "Stochastoshi", "SecureNestBD", "AuroraWeather"], "javascript"],
      ["HTML and CSS", ["Jatrify", "Sipnook", "Quattro AI", "Nouka: Boat Simulator", "Stochastoshi", "SecureNestBD", "AuroraWeather"], "html5 css3"],
      ["PHP", ["SecureNestBD"], "php"],
      ["TypeScript", ["Sipnook"], "typescript"],
    ]],
    ["AI and machine learning", "#d6589f", [
      ["Scikit-learn", ["Heart Disease Prediction", "Bangla sentiment"], "scikitlearn"],
      ["PyTorch", ["Attn-GAN"], "pytorch"],
      ["Ollama", ["Quattro AI"], "ollama"],
      ["TensorFlow", ["Bangla sentiment"], "tensorflow"],
      ["ChromaDB", ["Quattro AI"], "database"],
      ["Transformers", ["Bangla sentiment"], "huggingface"],
      ["OpenCV", [], "opencv"],
    ]],
    ["Web and 3D", "#2a8fe6", [
      ["React", ["Jatrify", "Sipnook"], "react"],
      ["Next.js", ["Sipnook"], "nextjs"],
      ["Vite", ["Jatrify", "Nouka: Boat Simulator", "AuroraWeather"], "vitejs"],
      ["FastAPI", ["Quattro AI"], "fastapi"],
      ["Three.js", ["Nouka: Boat Simulator"], "threejs"],
      ["Express", ["Jatrify"], "express"],
      ["Bootstrap", ["SecureNestBD"], "bootstrap"],
      ["Blender", ["Nouka: Boat Simulator"], "blender"],
      ["OpenGL", [], "opengl", "OpenGL drew the scenes in my Computer Graphics labs at BRAC University."],
      ["Flask", [], "flask"],
      ["Laravel", [], "laravel"],
      ["Angular", [], "angular"],
      ["Vue", [], "vuejs"],
    ]],
    ["Data and databases", "#1fa463", [
      ["NumPy", ["Varisight", "Wave Equation Simulator", "Heart Disease Prediction", "Attn-GAN", "Bangla sentiment"], "numpy"],
      ["MongoDB", ["Jatrify"], "mongodb"],
      ["PostgreSQL", ["Sipnook"], "postgresql"],
      ["pandas", ["Varisight", "Heart Disease Prediction", "Attn-GAN", "Bangla sentiment"], "pandas"],
      ["Streamlit", ["Varisight", "Wave Equation Simulator"], "streamlit"],
      ["Matplotlib", ["Varisight", "Wave Equation Simulator", "Heart Disease Prediction", "Attn-GAN", "Bangla sentiment"], "matplotlib"],
      ["Firebase", ["Jatrify"], "firebase"],
      ["Plotly", ["Varisight", "Wave Equation Simulator"], "plotly"],
      ["MySQL", ["SecureNestBD"], "mysql"],
    ]],
    ["Tools and testing", "#a9b4c4", [
      ["pytest", ["Wave Equation Simulator"], "pytest"],
      ["Postman", [], "postman", "Postman tested 32 API requests during my SQA internship at B-Trac Solutions."],
      ["Git", [], "git", "Git tracks the code behind the projects on this page."],
      ["GitHub", [], "github", "GitHub hosts the code behind the projects on this page."],
      ["Linux", [], "linux", "Linux comes from my Raspberry Pi robot project and my Operating Systems labs."],
    ]],
  ],
  papers: ["Attn-GAN", "Bangla sentiment"],

  projects: [
    { name: "Jatrify", img: "jatrify", kind: "Full-stack · Maps · Realtime", line: "A ride-hailing platform for Dhaka. Search to the house, drag the map to set a pickup, and follow your driver live.", metrics: [["4", "connected apps"], ["2", "languages"], ["Live", "GPS tracking"]], tags: ["React", "Express", "MongoDB"], about: "An Uber-style platform where riders book and track trips live, drivers accept them by GPS, owners register vehicles and admins approve requests.", points: ["Search down to the house, or drag the map to set pickup and drop-off", "Live tracking, surge and intercity pricing, chat, calls and an SOS button", "Rider, driver, fleet-owner and admin apps in English and Bangla"], stack: "React, Express, MongoDB, Firebase Auth, WebRTC", repo: "Jatrify", demo: "https://jatrify.vercel.app", note: "" },
    { name: "Sipnook", img: "sipnook", kind: "Full-stack · Maps · Reviews", line: "Find a café that suits how you work. It opens on a map around you and filters by Wi-Fi, outlets, noise and seating.", metrics: [["4", "café filters"], ["20", "cafés per search"], ["Live", "Google data"]], tags: ["Next.js", "PostgreSQL", "Google Maps"], about: "A café finder that opens on a full-screen Google map centred on you, with filters built from visitors' own reviews.", points: ["Detects your location on arrival, or search any area by name", "Filters by Wi-Fi, outlets, noise and seating, which Google doesn't rate", "Accounts with saved cafés and one editable review per café"], stack: "Next.js, TypeScript, PostgreSQL, Drizzle ORM, Google Maps and Places", repo: "Sipnook", demo: "https://sipnook-app.vercel.app", note: "" },
    { name: "Quattro AI", img: "quattro-ai", kind: "Local LLM · RAG", line: "A private AI chatbot that runs entirely on your own computer. It reads your documents and images, writes code and builds PDF reports.", metrics: [["10", "document types"], ["4", "modes, picked for you"], ["0", "data sent to the cloud"]], tags: ["FastAPI", "Ollama", "ChromaDB"], about: "A chatbot that runs entirely on local models, so nothing you type or upload goes to the cloud.", points: ["Answers questions about your own documents and cites its sources", "Works out whether you want a chat, an image, a PDF report or code", "Reads images, writes code and streams replies as they are generated"], stack: "Python, FastAPI, Ollama, ChromaDB, ReportLab", repo: "Quattro-AI", demo: "", note: "" },
    { name: "Nouka: Boat Simulator", img: "nouka", kind: "3D game · WebGL", line: "Steer a wooden engine boat down an endless Bengal river, past villages, paddy fields, bamboo forest and open water.", metrics: [["5", "live weathers"], ["3", "camera views"], ["24h", "day and night cycle"]], tags: ["Three.js", "GLSL", "Vite"], about: "A 3D river game that runs in the browser, with a smuggling campaign or free roam.", points: ["The river is generated as you travel, so it never repeats", "Five live weathers and a full day and night cycle", "Outrun patrol boats, crocodiles and tornadoes, or just cruise"], stack: "Three.js, GLSL, JavaScript, Vite, Web Audio", repo: "Nouka-Boat-Simulator", demo: "https://nouka-boat-simulator.vercel.app", note: "" },
    { name: "Stochastoshi", img: "stochastoshi", kind: "Finance · Monte Carlo", line: "Thousands of possible futures for a crypto price, from models fitted to live data and tested against what really happened.", metrics: [["6", "price models"], ["160+", "currencies"], ["1,000", "paths per run"]], tags: ["JavaScript", "Canvas", "Web Workers"], about: "A Monte Carlo simulator that fits six models to live market data, then tests them against what prices really did.", points: ["Six models, from geometric Brownian motion to GARCH and jump diffusion", "Backtests show how often each forecast range was right", "Value at risk, expected shortfall and drawdown"], stack: "JavaScript, Canvas, Web Workers, CoinGecko API", repo: "Stochastoshi", demo: "https://stochastoshi.vercel.app", note: "" },
    { name: "Varisight", img: "varisight", kind: "Finance · Analytics", line: "Pick your stocks, set the weights, and see the return and the risk against the market on one page.", metrics: [["8", "stocks at once"], ["7", "risk measures"], ["2", "rebalancing modes"]], tags: ["Python", "pandas", "Plotly"], about: "Choose up to eight stocks, set the weights and compare the result with the market on one page.", points: ["Volatility, Sharpe, Sortino, Calmar, beta, value at risk and drawdown", "Correlations and risk against return, all interactive", "Daily rebalancing or buy and hold, with CSV export"], stack: "Python, pandas, NumPy, Plotly, Streamlit", repo: "Varisight", demo: "https://varisight.streamlit.app", note: "The screenshot shows the app's simulated prices." },
    { name: "Wave Equation Simulator", img: "wave-equation", kind: "Physics · Numerical methods", line: "A vibrating drum skin, solved from scratch and drawn in 3D, with a live plot of the energy draining away.", metrics: [["<0.005", "maximum error"], ["161²", "grid points"], ["2", "drum shapes"]], tags: ["NumPy", "Matplotlib", "Streamlit"], about: "The damped 2D wave equation solved on a grid and drawn as a 3D surface, with a live plot of the energy draining away.", points: ["Finite differences in NumPy, with unstable settings refused", "Tested against exact solutions", "Circle or square drums, adjustable damping and strike position"], stack: "Python, NumPy, Matplotlib, Plotly, Streamlit", repo: "wave-equation-simulator", demo: "https://wave-drum.streamlit.app", note: "" },
    { name: "SecureNestBD", img: "securenestbd", kind: "E-commerce · PHP", line: "An online store for cameras, safes and security packages, with per-day rental pricing and an admin panel.", metrics: [["15+", "products"], ["3", "demo payment options"], ["1", "admin panel"]], tags: ["PHP 8", "MySQL", "Bootstrap 5"], about: "A full shop for home and office security, from browsing to checkout.", points: ["Search, categories, cart and checkout", "A demo bKash, Nagad and Rocket payment page", "An admin panel for products, orders and customers"], stack: "PHP 8, MySQL, Bootstrap 5, JavaScript", repo: "SecureNestBD", demo: "https://securenestbd.page.gd", note: "" },
    { name: "AuroraWeather", img: "auroraweather", kind: "Web app · Live API", line: "The forecast for any city, with the sun rising and setting across the page. Built without a framework.", metrics: [["7-day", "forecast"], ["6", "live readings"], ["0", "frameworks"]], tags: ["JavaScript", "CSS", "Vite"], about: "A weather app for any city or your current location, built without a framework.", points: ["Hourly and seven-day forecasts", "Humidity, wind, pressure, visibility and UV index", "Animated sunrise and sunset"], stack: "JavaScript, HTML and CSS, Vite, OpenWeatherMap API", repo: "Auroraweather", demo: "https://skyborg141.github.io/Auroraweather/", note: "" },
    { name: "Heart Disease Prediction", img: "heart-disease", kind: "Machine learning · Health", line: "Which clinical signs point to heart disease? Several classifiers, compared on the same held-out patients.", metrics: [["303", "patient records"], ["13", "clinical features"], ["91", "held-out patients"]], tags: ["Scikit-learn", "pandas", "Seaborn"], about: "Classification models trained on the UCI Cleveland dataset. A study project, not medical advice.", points: ["Explores how each clinical feature relates to the diagnosis", "Covers cleaning, scaling, training and evaluation", "Compares several classifiers on the same held-out patients"], stack: "Python, Scikit-learn, pandas, Seaborn", repo: "Heart-Disease-Prediction", demo: "", note: "" }
  ],

  /* Answers for the "Ask about me" box: [words that trigger it, answer]. First match wins. */
  answers: [
    [["best", "strongest", "favourite", "favorite", "proud", "flagship"], "Start with Jatrify. It covers the most ground: four connected apps, live GPS, pricing, chat and calls, deployed and in two languages. For AI work, look at Quattro AI and the Attn-GAN research."],
    [["research", "paper", "thesis", "gan", "ct ", "scan", "sentiment", "bangla", "publish"], "Two papers are being prepared for conferences. One uses an attention-guided GAN to clear noise from low-dose brain CT scans. The other sorts Bangla restaurant reviews by sentiment."],
    [["contact", "email", "hire", "reach", "available", "freelance", "linkedin", "talk"], "The best way is email: shouvikargha6529@gmail.com. He is also on LinkedIn, linked at the bottom of this page. Ask him directly about availability."],
    [["experience", "job", "work", "intern", "qa", "test", "b-trac", "company"], "Shouvik was an SQA Engineering Intern at B-Trac Solutions from February to May 2026. He wrote 77 test cases across eight app modules and built a Postman suite covering 32 API requests, with JWT automation, Newman and CI/CD."],
    [["study", "degree", "education", "university", "brac", "cgpa", "gpa", "graduate"], "He has a BSc in Computer Science from BRAC University (2020 to 2025), with a CGPA of 3.39."],
    [["skill", "stack", "tech", "language", "framework", "know", "tools"], "Mostly Python and JavaScript. React, Next.js, Node and Express on the web; PyTorch, TensorFlow and Scikit-learn for machine learning; Postman and pytest for testing."],
    [["ai", "ml", "machine", "llm", "rag", "model"], "Quattro AI is a private chatbot that runs on local models and answers from your own documents. He has also trained GANs for CT scans and sentiment models for Bangla text. Right now he is going deeper into LLMs, agents and transformers."],
    [["game", "nouka", "boat", "3d"], "Nouka is a 3D boat game set on an endless Bengal river. It runs in the browser with Three.js, and you can play it from the projects section."],
    [["sipnook", "cafe", "caf ", "coffee"], "Sipnook is a café finder. It opens on a Google map around you and filters cafés by Wi-Fi, outlets, noise and seating, using reviews from people who have been there. You can try it from the projects section."],
    [["project", "built", "portfolio", "app"], "Ten projects are on this page, and eight of them have live demos. They cover ride-hailing, a café finder, a private AI chatbot, a 3D game, finance tools, a store and more."],
    [["where", "live", "based", "location", "city", "from"], "He is based in Rajshahi, Bangladesh."],
    [["hobby", "hobbies", "fun", "free time", "music", "photo", "movie"], "Gaming, music, photography and movies."],
    [["who", "about", "shouvik", "hello", "hi", "hey"], "Shouvik is a full-stack developer who builds with AI and machine learning. He is a Computer Science graduate from BRAC University, based in Rajshahi, Bangladesh."],
  ],

  suggestions: ["What's his strongest project?", "Has he worked in a company?", "What is he researching?", "How do I reach him?"],

  /* One-line descriptions for the repository cards */
  repoNotes: {
    "Sipnook": "A café finder on Google Maps, with filters for Wi-Fi, outlets, noise and seating.",
    "Nouka-Boat-Simulator": "A 3D boat game on an endless Bengal river, drawn in real time in the browser.",
    "Varisight": "Portfolio returns, risk, drawdowns and correlations, measured against the market.",
    "Jatrify": "Ride-hailing for Dhaka with live tracking, surge pricing, chat and SOS.",
    "wave-equation-simulator": "The damped 2D wave equation on a drum skin, solved with finite differences.",
    "Stochastoshi": "Monte Carlo crypto price paths from six models, backtested on real prices.",
    "SecureNestBD": "An online store for home and office security products, with an admin panel.",
    "Quattro-AI": "A private chatbot on local models, with document search, vision and code."
  },

  /* Shown until live GitHub data loads, or if it can't. Taken 29 Dec 2026. */
  snapshot: {
    user: { public_repos: 25 },
    repos: [["Nouka-Boat-Simulator","JavaScript",1],["Varisight","Python",0],["Jatrify","JavaScript",0],["wave-equation-simulator","Python",0],["Stochastoshi","JavaScript",0],["SecureNestBD","PHP",0],["Assasins-Creed-Website","HTML",0],["Quattro-AI","Python",0],["Heart-Disease-Prediction","Jupyter Notebook",0],["Auroraweather","CSS",0],["Computer_Graphics","Python",0],["Compiler-Design","C",0],["Computer-Networks","Python",0],["Operating-Systems---C-Programming","C",0],["Numerical_Method","Jupyter Notebook",0],["Data_Structures","Jupyter Notebook",0],["Algorithm","Jupyter Notebook",0],["CYK_Algorithm","Jupyter Notebook",0]],
    contributions: {"asOf":"2026-12-29","days":{"2022-12-16":1,"2023-09-24":2,"2023-09-25":20,"2023-12-14":3,"2024-02-25":1,"2024-02-26":1,"2024-03-13":4,"2024-03-14":5,"2024-03-28":3,"2024-04-23":1,"2024-05-01":1,"2024-10-18":3,"2025-02-09":2,"2026-04-21":2,"2026-04-26":6,"2026-05-26":4,"2026-05-27":3,"2026-05-30":4,"2026-06-01":5,"2026-06-02":4,"2026-06-11":2,"2026-06-12":2,"2026-06-13":1,"2026-06-26":1,"2026-07-14":7,"2026-07-31":5,"2026-08-02":3,"2026-09-07":1,"2026-10-03":1,"2026-10-26":1,"2026-11-01":1,"2026-11-28":1,"2026-11-29":2,"2026-11-30":7,"2026-12-02":1,"2026-12-03":18,"2026-12-04":5,"2026-12-05":2,"2026-12-08":15,"2026-12-10":19,"2026-12-11":8,"2026-12-15":24,"2026-12-16":9,"2026-12-17":5,"2026-12-18":11,"2026-12-21":2,"2026-12-28":3,"2026-12-29":1}}
  }
};
