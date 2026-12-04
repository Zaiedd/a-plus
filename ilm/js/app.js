/* ==========================================================================
   Ilm — Free Learning Platform
   All JavaScript for the Phase 1 front end, in one shared file.
   Sections: data, storage, helpers, navigation, home, catalog, course,
   quiz, dashboard, forms, boot.
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------ *
   * 1. Course data (fake test data only)
   * ------------------------------------------------------------------ */
  var COURSES = [
    {
      id: "python",
      title: "Python for Absolute Beginners",
      category: "Programming",
      level: "Beginner",
      instructor: "Hana Adel",
      instructorRole: "Senior Software Engineer · 12 years teaching",
      initials: "HA",
      rating: 4.9,
      reviews: 2140,
      learners: 18400,
      cover: "images/cover-python.svg",
      alt: "Teal cover with code brackets and a small amber circle",
      blurb: "From your first line of code to small real programs. No experience needed.",
      description: "A gentle, hands-on introduction to programming. You will write your first real program in the first ten minutes, then finish with three small projects you can show to anyone.",
      outcomes: [
        "Write and run your own Python programs",
        "Solve problems step by step, without panic",
        "Read error messages and fix your own code",
        "Build three small projects from scratch"
      ],
      lessons: [
        ["What is programming, really?", 9],
        ["Your first program", 12],
        ["Variables and values", 14],
        ["Making decisions with if", 16],
        ["Loops that do the work", 18],
        ["Functions: reusable magic", 15],
        ["Lists and dictionaries", 20],
        ["Your first mini project", 22]
      ],
      quiz: [
        {
          q: "Which symbol assigns a value to a variable in Python?",
          options: ["==", "=", ":=", "=>"],
          answer: 1,
          why: "One equals sign assigns a value. Two equals signs compare two values."
        },
        {
          q: "When does the code inside an if block run?",
          options: ["Always", "Only when its condition is true", "Only once per program", "Only inside a loop"],
          answer: 1,
          why: "An if block runs when its condition is true. Otherwise Python skips it."
        },
        {
          q: "Which line repeats a block of code?",
          options: ["if score > 10:", "for item in items:", "def greet():", "import math"],
          answer: 1,
          why: "A for loop repeats its block once for every item in the sequence."
        }
      ]
    },
    {
      id: "algebra",
      title: "Algebra That Finally Makes Sense",
      category: "Mathematics",
      level: "Beginner",
      instructor: "Omar Magdy",
      instructorRole: "Maths teacher · 9 years in classrooms",
      initials: "OM",
      rating: 4.8,
      reviews: 1680,
      learners: 12200,
      cover: "images/cover-algebra.svg",
      alt: "Amber cover with a grid, a circle and an inner diamond",
      blurb: "Visual, step-by-step algebra with instant practice and clear feedback.",
      description: "Algebra stops being a set of rules to memorise. You will see why each step works, practise it immediately, and build the confidence to solve problems on your own.",
      outcomes: [
        "Understand expressions, terms and equations",
        "Solve one-step and two-step equations",
        "Work confidently with brackets and negatives",
        "Turn word problems into equations"
      ],
      lessons: [
        ["Why letters in maths?", 11],
        ["Expressions and terms", 13],
        ["Solving one-step equations", 15],
        ["Two-step equations", 16],
        ["Working with brackets", 18],
        ["Negative numbers without fear", 14],
        ["Word problems, step by step", 17],
        ["Practice test with feedback", 20]
      ],
      quiz: [
        {
          q: "Solve x + 3 = 10.",
          options: ["x = 3", "x = 7", "x = 13", "x = 30"],
          answer: 1,
          why: "Subtract 3 from both sides: x = 10 − 3 = 7."
        },
        {
          q: "Solve 2x = 12.",
          options: ["x = 6", "x = 10", "x = 14", "x = 24"],
          answer: 0,
          why: "Divide both sides by 2: x = 12 ÷ 2 = 6."
        },
        {
          q: "Simplify 3(x + 2).",
          options: ["3x + 2", "3x + 6", "x + 6", "3x + 5"],
          answer: 1,
          why: "Multiply both terms inside the bracket by 3: 3x + 6."
        }
      ]
    },
    {
      id: "english",
      title: "English for the Workplace",
      category: "Languages",
      level: "Intermediate",
      instructor: "Laila Samir",
      instructorRole: "Communication coach · ex-HR lead",
      initials: "LS",
      rating: 4.9,
      reviews: 2410,
      learners: 15800,
      cover: "images/cover-english.svg",
      alt: "Dark blue cover with two speech bubbles, one cream and one teal",
      blurb: "Practical English for emails, meetings and interviews — built for real life.",
      description: "The English you actually need at work: writing emails people answer, speaking up in meetings, and walking into an interview prepared. Short lessons, real examples, no grammar drills for their own sake.",
      outcomes: [
        "Write clear emails that get replies",
        "Take part in meetings with confidence",
        "Answer common interview questions",
        "Write a short, strong CV"
      ],
      lessons: [
        ["Email that gets a reply", 12],
        ["Polite requests and follow-ups", 14],
        ["Meetings: opening and closing", 15],
        ["Speaking up in a meeting", 16],
        ["Interview questions, answered", 18],
        ["Writing a short CV", 20],
        ["Small talk that works", 13],
        ["Mock interview practice", 17]
      ],
      quiz: [
        {
          q: "Which subject line is clearest for a work email?",
          options: ["Hey", "Quick question about Friday's meeting", "Important!!!", "(no subject)"],
          answer: 1,
          why: "A specific subject tells the reader what the email is about before they open it."
        },
        {
          q: "Which sentence disagrees politely in a meeting?",
          options: ["You are wrong.", "That makes no sense.", "I see it differently because...", "No."],
          answer: 2,
          why: "Naming your view and giving a reason keeps the conversation respectful."
        },
        {
          q: "A strong CV is usually...",
          options: ["As long as possible", "One to two pages, clear and specific", "Written in long paragraphs", "The same for every job"],
          answer: 1,
          why: "Short, specific CVs are easier to read and easier to tailor to each role."
        }
      ]
    },
    {
      id: "data",
      title: "Introduction to Data Science",
      category: "Data",
      level: "Beginner",
      instructor: "Hana Adel",
      instructorRole: "Data analyst · teaches part-time",
      initials: "HA",
      rating: 4.8,
      reviews: 1240,
      learners: 9800,
      cover: "images/cover-data.svg",
      alt: "Deep teal cover with amber and cream bar charts and a line",
      blurb: "Ask better questions, clean messy data, and read charts honestly.",
      description: "A calm first step into data. You will learn how to look at a spreadsheet, spot what is wrong with it, and turn it into a chart that tells the truth instead of hiding it.",
      outcomes: [
        "Read and clean a simple dataset",
        "Choose the right chart for the question",
        "Spot outliers and misleading graphs",
        "Present a short, honest analysis"
      ],
      lessons: [
        ["What data can tell us", 10],
        ["Spreadsheets without fear", 14],
        ["Cleaning messy data", 16],
        ["Averages and outliers", 15],
        ["Charts that tell the truth", 18],
        ["Asking a question of data", 17],
        ["Your first analysis", 20],
        ["Presenting what you found", 19]
      ],
      quiz: [
        {
          q: "An outlier is a value that...",
          options: ["matches the average", "sits far from the rest of the data", "is always wrong", "appears most often"],
          answer: 1,
          why: "An outlier is unusually far from the other values, so it can distort an average."
        },
        {
          q: "Which chart best shows change over time?",
          options: ["Pie chart", "Line chart", "Word cloud", "Scatter plot"],
          answer: 1,
          why: "A line chart puts time on one axis, so trends are easy to see."
        },
        {
          q: "What is the first step with a messy dataset?",
          options: ["Delete half of it", "Understand and clean it", "Make a chart immediately", "Pick the biggest number"],
          answer: 1,
          why: "Understand the data and fix obvious problems before analysing or charting it."
        }
      ]
    },
    {
      id: "design",
      title: "Design Foundations: Layout and Colour",
      category: "Design",
      level: "Beginner",
      instructor: "Mariam Fouad",
      instructorRole: "Product designer · 8 years in studios",
      initials: "MF",
      rating: 4.7,
      reviews: 890,
      learners: 7600,
      cover: "images/cover-design.svg",
      alt: "Dark cover with overlapping teal, amber and cream circles",
      blurb: "Learn to see like a designer, then make pages that feel calm and clear.",
      description: "A practical introduction to visual design. You will learn the four choices behind almost every good layout, then use them to redesign a real page from scratch.",
      outcomes: [
        "Use space, alignment and contrast with intent",
        "Choose readable type and colour",
        "Lay out a page that guides the eye",
        "Redesign a real page and explain why"
      ],
      lessons: [
        ["Seeing like a designer", 10],
        ["Space, alignment, contrast", 15],
        ["Type that is easy to read", 16],
        ["Colour with purpose", 14],
        ["Layouts that guide the eye", 18],
        ["Designing for small screens", 17],
        ["Feedback and empty states", 13],
        ["Redesign a real page", 22]
      ],
      quiz: [
        {
          q: "Contrast mainly helps with...",
          options: ["readability and hierarchy", "making pages heavier", "adding more colours", "hiding content"],
          answer: 0,
          why: "Strong contrast separates text from background and shows what matters first."
        },
        {
          q: "White space is...",
          options: ["wasted space", "purposeful empty space that guides the eye", "always white", "only for print"],
          answer: 1,
          why: "Space is a design tool. It groups related things and gives the eye somewhere to rest."
        },
        {
          q: "Designing mobile-first means...",
          options: ["designing for small screens first", "ignoring desktop", "using only one column", "removing all images"],
          answer: 0,
          why: "Start with the smallest screen, then add complexity as space grows."
        }
      ]
    },
    {
      id: "web",
      title: "Build Your First Website",
      category: "Programming",
      level: "Intermediate",
      instructor: "Youssef Kamal",
      instructorRole: "Front-end developer · 7 years building for the web",
      initials: "YK",
      rating: 4.8,
      reviews: 1320,
      learners: 11300,
      cover: "images/cover-web.svg",
      alt: "Cream cover with a browser window, code lines and a teal button",
      blurb: "HTML, CSS and a little JavaScript — enough to publish a real page.",
      description: "Go from a blank file to a page you can share. You will learn how HTML gives a page structure, how CSS makes it readable, and how a little JavaScript adds behaviour.",
      outcomes: [
        "Structure a page with semantic HTML",
        "Style it with the CSS box model",
        "Make a layout work on a phone",
        "Publish your own page"
      ],
      lessons: [
        ["How a web page is built", 11],
        ["HTML: the skeleton", 16],
        ["CSS: the style", 18],
        ["The box model, clearly", 15],
        ["Links and navigation", 12],
        ["Making it responsive", 19],
        ["JavaScript: first events", 20],
        ["Publish your site", 14]
      ],
      quiz: [
        {
          q: "HTML mainly describes a page's...",
          options: ["structure", "colours", "server", "database"],
          answer: 0,
          why: "HTML marks up headings, paragraphs, links and other structure. CSS handles looks."
        },
        {
          q: "The CSS box model, from inside out, is...",
          options: ["margin, border, padding, content", "content, padding, border, margin", "border, content, margin, padding", "padding, margin, content, border"],
          answer: 1,
          why: "Content sits inside padding, then the border, then the margin."
        },
        {
          q: "A responsive layout...",
          options: ["adapts to the screen size", "only works on desktop", "loads faster on paper", "needs no CSS"],
          answer: 0,
          why: "Responsive layouts reflow so the same page works on phones, tablets and desktops."
        }
      ]
    }
  ];

  /* Turn the compact [title, minutes] pairs into objects. */
  COURSES.forEach(function (course) {
    course.lessons = course.lessons.map(function (pair) {
      return { title: pair[0], minutes: pair[1] };
    });
  });

  /* ------------------------------------------------------------------ *
   * 2. Storage helpers
   * ------------------------------------------------------------------ */
  var KEYS = {
    user: "ilm.user",
    enrolled: "ilm.enrolled",
    progress: "ilm.progress"
  };

  var store = {
    read: function (key, fallback) {
      try {
        var raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (error) {
        return fallback;
      }
    },
    write: function (key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (error) {
        return false;
      }
    },
    remove: function (key) {
      try {
        window.localStorage.removeItem(key);
      } catch (error) {
        /* Storage can be blocked; progress simply will not persist. */
      }
    }
  };

  /* ------------------------------------------------------------------ *
   * 3. Small helpers
   * ------------------------------------------------------------------ */
  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }

  function money(number) {
    return Number(number).toLocaleString("en-US");
  }

  function getCourse(id) {
    return COURSES.filter(function (course) { return course.id === id; })[0] || null;
  }

  function totalMinutes(course) {
    return course.lessons.reduce(function (sum, lesson) { return sum + lesson.minutes; }, 0);
  }

  function durationLabel(course) {
    var minutes = totalMinutes(course);
    var hours = Math.floor(minutes / 60);
    var rest = minutes % 60;
    if (!hours) return minutes + "m";
    return hours + "h" + (rest ? " " + rest + "m" : "");
  }

  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function scrollToElement(element) {
    if (!element) return;
    element.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  }

  var toastTimer = null;

  function toast(message) {
    var element = $("#toast");
    if (!element) {
      element = document.createElement("div");
      element.id = "toast";
      element.className = "toast";
      element.setAttribute("role", "status");
      element.setAttribute("aria-live", "polite");
      document.body.appendChild(element);
    }
    element.textContent = message;
    element.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      element.classList.remove("is-visible");
    }, 3200);
  }

  var ICON = {
    star: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 3 6.5 7 .9-5.2 4.7 1.4 7L12 17.8 5.8 21l1.4-7L2 9.4l7-.9z"/></svg>',
    arrow: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m20 6-11 11-5-5"/></svg>',
    play: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'
  };

  /* ------------------------------------------------------------------ *
   * 4. Progress model
   * ------------------------------------------------------------------ */
  function getUser() {
    return store.read(KEYS.user, null);
  }

  function getEnrolled() {
    var enrolled = store.read(KEYS.enrolled, []);
    return Array.isArray(enrolled) ? enrolled : [];
  }

  function getProgressAll() {
    var progress = store.read(KEYS.progress, {});
    return progress && typeof progress === "object" ? progress : {};
  }

  function courseProgress(id) {
    var course = getCourse(id);
    var all = getProgressAll();
    var record = all[id] || {};
    var done = Array.isArray(record.done) ? record.done : [];
    var total = course ? course.lessons.length : 0;
    var percent = total ? Math.round((done.length / total) * 100) : 0;
    return {
      done: done,
      total: total,
      percent: percent,
      quiz: record.quiz || null,
      enrolled: getEnrolled().indexOf(id) !== -1
    };
  }

  function saveProgress(id, patch) {
    var all = getProgressAll();
    all[id] = Object.assign({}, all[id] || {}, patch);
    store.write(KEYS.progress, all);
  }

  function ensureEnrolled(id) {
    var enrolled = getEnrolled();
    if (enrolled.indexOf(id) === -1) {
      enrolled.push(id);
      store.write(KEYS.enrolled, enrolled);
    }
  }

  /* ------------------------------------------------------------------ *
   * 5. Navigation and account state
   * ------------------------------------------------------------------ */
  function renderAuth() {
    var box = $("[data-auth]");
    if (!box) return;
    var user = getUser();

    if (user) {
      var firstName = user.firstName || String(user.name || "Learner").split(" ")[0];
      box.innerHTML =
        '<span class="nav-hello">Hi, ' + esc(firstName) + '</span>' +
        '<a href="dashboard.html" class="nav-login">My learning</a>' +
        '<button type="button" class="nav-login" data-signout>Sign out</button>';

      var signout = $("[data-signout]", box);
      if (signout) {
        signout.addEventListener("click", function () {
          store.remove(KEYS.user);
          renderAuth();
          toast("You have been signed out.");
        });
      }
    } else {
      box.innerHTML =
        '<a href="signin.html" class="nav-login">Sign in</a>' +
        '<a href="signup.html" class="btn btn-primary btn-sm">Join free</a>';
    }
  }

  function initNav() {
    var header = $(".site-header");
    var toggle = $(".nav-toggle");

    if (header && toggle) {
      var closeMenu = function () {
        header.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      };

      toggle.addEventListener("click", function () {
        var open = header.classList.toggle("nav-open");
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      });

      $$(".nav-menu a").forEach(function (link) {
        link.addEventListener("click", closeMenu);
      });

      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && header.classList.contains("nav-open")) {
          closeMenu();
          toggle.focus();
        }
      });

      document.addEventListener("click", function (event) {
        if (header.classList.contains("nav-open") && !header.contains(event.target)) closeMenu();
      });
    }

    var page = window.location.pathname.split("/").pop() || "index.html";
    $$(".nav-links a").forEach(function (link) {
      var href = link.getAttribute("href");
      if (href === page) link.setAttribute("aria-current", "page");
      if (page === "course.html" && href === "courses.html") link.setAttribute("aria-current", "page");
    });

    renderAuth();
  }

  function initFooterYear() {
    $$("[data-year]").forEach(function (element) {
      element.textContent = String(new Date().getFullYear());
    });
  }

  /* ------------------------------------------------------------------ *
   * 6. Home page
   * ------------------------------------------------------------------ */
  function courseCard(course) {
    return (
      '<article class="card">' +
        '<div class="card-cover">' +
          '<img src="' + course.cover + '" alt="' + esc(course.alt) + '" width="800" height="450" loading="lazy">' +
          '<span class="card-tag">' + esc(course.level) + '</span>' +
        '</div>' +
        '<div class="card-body">' +
          '<div class="card-cat">' + esc(course.category) + '</div>' +
          '<h3 class="card-title"><a href="course.html?id=' + course.id + '">' + esc(course.title) + '</a></h3>' +
          '<p class="card-desc">' + esc(course.blurb) + '</p>' +
          '<div class="card-meta">' +
            '<span>' + ICON.star + ' ' + course.rating.toFixed(1) + '</span>' +
            '<span>' + course.lessons.length + ' lessons</span>' +
            '<span>' + durationLabel(course) + '</span>' +
          '</div>' +
          '<div class="card-foot">' +
            '<span class="card-who"><span class="mini-av">' + esc(course.initials) + '</span>' + esc(course.instructor) + '</span>' +
            '<span class="badge badge-free">Free</span>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function renderContinueCard() {
    var container = $("#continue-card");
    if (!container) return;

    var enrolled = getEnrolled();
    var course = getCourse(enrolled[enrolled.length - 1]) || COURSES[0];
    var progress = courseProgress(course.id);
    var label = progress.percent > 0 ? "Continue" : progress.enrolled ? "Start here" : "Popular now";
    var action = progress.percent > 0 ? "Resume lesson" : "Open course";

    container.innerHTML =
      '<div class="hero-cover">' +
        '<img src="' + course.cover + '" alt="' + esc(course.alt) + '" width="800" height="450">' +
        '<span class="badge badge-free">' + label + '</span>' +
      '</div>' +
      '<h2>' + esc(course.title) + '</h2>' +
      '<div class="meta"><span>' + progress.done.length + ' of ' + progress.total + ' lessons</span><span>·</span><span>' +
        (progress.quiz ? "Best quiz " + progress.quiz.best + "/" + progress.quiz.total : "Quiz not tried yet") +
      '</span></div>' +
      '<div class="progress"><span style="width:' + progress.percent + '%"></span></div>' +
      '<div class="progress-row"><span>' + progress.percent + '% complete</span>' +
        '<a href="course.html?id=' + course.id + '">' + action + ' →</a></div>';
  }

  function animateCounter(element) {
    var target = Number(element.getAttribute("data-count")) || 0;
    var suffix = element.getAttribute("data-suffix") || "";

    if (reducedMotion) {
      element.textContent = target.toLocaleString("en-US") + suffix;
      return;
    }

    var start = null;
    var duration = 1100;

    function step(timestamp) {
      if (start === null) start = timestamp;
      var progress = Math.min(1, (timestamp - start) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = Math.round(target * eased).toLocaleString("en-US") + suffix;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        element.textContent = target.toLocaleString("en-US") + suffix;
      }
    }

    window.requestAnimationFrame(step);
  }

  function initCounters() {
    var counters = $$("[data-count]");
    if (!counters.length) return;

    if (!("IntersectionObserver" in window)) {
      counters.forEach(animateCounter);
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    counters.forEach(function (counter) { observer.observe(counter); });
  }

  function initHome() {
    var featured = $("#featured-grid");
    if (featured) {
      featured.innerHTML = ["python", "algebra", "english"].map(function (id) {
        return courseCard(getCourse(id));
      }).join("");
    }
    renderContinueCard();
  }

  /* ------------------------------------------------------------------ *
   * 7. Catalog page
   * ------------------------------------------------------------------ */
  function initCatalog() {
    var grid = $("#course-grid");
    if (!grid) return;

    var searchInput = $("#catalog-q");
    var chips = $$("[data-cat]");
    var levelSelect = $("#level-filter");
    var sortSelect = $("#sort-filter");
    var resultCount = $("#result-count");
    var emptyState = $("#catalog-empty");
    var clearButton = $("#clear-filters");
    var emptyClear = $("#empty-clear");
    var activeCategory = "All";

    var initialQuery = new URLSearchParams(window.location.search).get("q") || "";
    if (searchInput) searchInput.value = initialQuery;

    function applyFilters() {
      var query = searchInput ? searchInput.value.trim().toLowerCase() : "";
      var level = levelSelect ? levelSelect.value : "";
      var sort = sortSelect ? sortSelect.value : "recommended";

      var list = COURSES.filter(function (course) {
        var inCategory = activeCategory === "All" || course.category === activeCategory;
        var inLevel = !level || course.level === level;
        var haystack = (course.title + " " + course.category + " " + course.level + " " +
          course.instructor + " " + course.blurb).toLowerCase();
        var matchesQuery = !query || haystack.indexOf(query) !== -1;
        return inCategory && inLevel && matchesQuery;
      });

      if (sort === "short") {
        list.sort(function (a, b) { return totalMinutes(a) - totalMinutes(b); });
      } else if (sort === "rating") {
        list.sort(function (a, b) { return b.rating - a.rating; });
      } else if (sort === "title") {
        list.sort(function (a, b) { return a.title.localeCompare(b.title); });
      }

      grid.innerHTML = list.map(courseCard).join("");
      grid.hidden = list.length === 0;
      if (emptyState) emptyState.hidden = list.length !== 0;

      if (resultCount) {
        resultCount.innerHTML = "<b>" + list.length + "</b> " +
          (list.length === 1 ? "course" : "courses") + " found";
      }

      var params = new URLSearchParams(window.location.search);
      if (query) params.set("q", searchInput.value.trim());
      else params.delete("q");
      var nextUrl = window.location.pathname + (params.toString() ? "?" + params.toString() : "");
      try {
        window.history.replaceState(null, "", nextUrl);
      } catch (error) {
        /* Some browsers block history updates on file:// URLs; filtering still works. */
      }
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        activeCategory = chip.getAttribute("data-cat");
        chips.forEach(function (other) {
          other.setAttribute("aria-pressed", String(other === chip));
        });
        applyFilters();
      });
    });

    if (searchInput) searchInput.addEventListener("input", applyFilters);
    if (levelSelect) levelSelect.addEventListener("change", applyFilters);
    if (sortSelect) sortSelect.addEventListener("change", applyFilters);

    if (clearButton || emptyClear) {
      var resetFilters = function () {
        if (searchInput) searchInput.value = "";
        if (levelSelect) levelSelect.value = "";
        if (sortSelect) sortSelect.value = "recommended";
        activeCategory = "All";
        chips.forEach(function (chip) {
          chip.setAttribute("aria-pressed", String(chip.getAttribute("data-cat") === "All"));
        });
        applyFilters();
        if (searchInput) searchInput.focus();
      };

      if (clearButton) clearButton.addEventListener("click", resetFilters);
      if (emptyClear) emptyClear.addEventListener("click", resetFilters);
    }

    applyFilters();
  }

  /* ------------------------------------------------------------------ *
   * 8. Course detail page
   * ------------------------------------------------------------------ */
  function renderCourseHead(course) {
    var progress = courseProgress(course.id);
    var buttonLabel = !progress.enrolled
      ? "Enroll now — free"
      : progress.percent === 100
        ? "Review course"
        : progress.percent > 0
          ? "Resume learning"
          : "Start learning";

    return (
      '<div class="breadcrumb">' +
        '<a href="index.html">Home</a><span aria-hidden="true">/</span>' +
        '<a href="courses.html">Courses</a><span aria-hidden="true">/</span>' +
        '<span aria-current="page">' + esc(course.title) + '</span>' +
      '</div>' +
      '<div class="course-head">' +
        '<div>' +
          '<div class="course-tags">' +
            '<span class="badge badge-soft">' + esc(course.category) + '</span>' +
            '<span class="badge badge-soft">' + esc(course.level) + '</span>' +
            '<span class="badge badge-free">Free</span>' +
          '</div>' +
          '<h1>' + esc(course.title) + '</h1>' +
          '<p class="course-sub">' + esc(course.description) + '</p>' +
          '<div class="course-meta">' +
            '<span><b>' + course.rating.toFixed(1) + '</b> / 5 · ' + money(course.reviews) + ' reviews</span>' +
            '<span><b>' + money(course.learners) + '</b> learners</span>' +
            '<span><b>' + course.lessons.length + '</b> lessons</span>' +
            '<span><b>' + durationLabel(course) + '</b> total</span>' +
          '</div>' +
          '<div class="instructor">' +
            '<span class="av">' + esc(course.initials) + '</span>' +
            '<div><b>' + esc(course.instructor) + '</b><span>' + esc(course.instructorRole) + '</span></div>' +
          '</div>' +
        '</div>' +
        '<aside class="enroll-card" aria-label="Enrolment">' +
          '<div class="enroll-cover">' +
            '<img src="' + course.cover + '" alt="' + esc(course.alt) + '" width="800" height="450">' +
            '<div class="play"><span>' + ICON.play + '</span></div>' +
          '</div>' +
          '<div class="price"><b>Free</b><span>$120</span></div>' +
          '<p class="enroll-note">Lifetime access. No card, no trial.</p>' +
          '<button class="btn btn-primary btn-lg btn-block" id="enroll-btn" type="button">' + buttonLabel + '</button>' +
          '<ul class="enroll-list">' +
            '<li>' + ICON.check + course.lessons.length + ' lessons, lifetime access</li>' +
            '<li>' + ICON.check + 'Quizzes with saved scores</li>' +
            '<li>' + ICON.check + 'Progress tracking on this device</li>' +
            '<li>' + ICON.check + 'Certificate on completion</li>' +
          '</ul>' +
        '</aside>' +
      '</div>'
    );
  }

  function renderLessons(course) {
    var progress = courseProgress(course.id);
    var done = progress.done;

    return course.lessons.map(function (lesson, index) {
      var checked = done.indexOf(index) !== -1;
      var moduleNumber = Math.floor(index / 2) + 1;
      return (
        '<label class="lesson">' +
          '<input class="lesson-input" type="checkbox" data-lesson="' + index + '"' + (checked ? " checked" : "") + '>' +
          '<span class="lesson-box" aria-hidden="true"></span>' +
          '<span class="lesson-title">' + esc(lesson.title) +
            '<small>Module ' + moduleNumber + ' · Lesson ' + (index + 1) + '</small>' +
          '</span>' +
          '<span class="lesson-dur">' + lesson.minutes + ' min</span>' +
        '</label>'
      );
    }).join("");
  }

  function renderProgressPanel(course) {
    var progress = courseProgress(course.id);
    return (
      '<div class="side-card">' +
        '<h3>Your progress</h3>' +
        '<div class="progress progress-lg"><span data-progress-bar style="width:' + progress.percent + '%"></span></div>' +
        '<div class="progress-row">' +
          '<span data-progress-label>' + progress.percent + '% complete</span>' +
          '<span data-progress-count>' + progress.done.length + ' / ' + progress.total + '</span>' +
        '</div>' +
        '<button type="button" class="btn btn-ghost btn-block" data-resume>Resume learning</button>' +
      '</div>'
    );
  }

  function renderQuiz(course) {
    var progress = courseProgress(course.id);
    var best = progress.quiz ? progress.quiz.best + "/" + progress.quiz.total : "—";

    return (
      '<form class="quiz" id="quiz" novalidate aria-labelledby="quiz-title">' +
        '<div class="quiz-head">' +
          '<div><h2 id="quiz-title">Check your understanding</h2>' +
            '<p>Three questions. Your best score is saved on this device.</p></div>' +
          '<div class="quiz-best" data-quiz-best><b>' + best + '</b>best score</div>' +
        '</div>' +
        '<div id="quiz-questions">' +
          course.quiz.map(function (question, questionIndex) {
            return (
              '<fieldset class="quiz-q" data-q="' + questionIndex + '">' +
                '<legend>' + (questionIndex + 1) + '. ' + esc(question.q) + '</legend>' +
                '<div class="quiz-options">' +
                  question.options.map(function (option, optionIndex) {
                    return (
                      '<label class="quiz-option">' +
                        '<input type="radio" name="q' + questionIndex + '" value="' + optionIndex + '">' +
                        '<span class="quiz-dot" aria-hidden="true"></span>' +
                        '<span>' + esc(option) + '</span>' +
                      '</label>'
                    );
                  }).join("") +
                '</div>' +
                '<p class="quiz-feedback" data-feedback="' + questionIndex + '" hidden></p>' +
                '<p class="quiz-why" data-why="' + questionIndex + '" hidden>' + esc(question.why) + '</p>' +
              '</fieldset>'
            );
          }).join("") +
        '</div>' +
        '<p class="field-error" id="quiz-error" role="alert"></p>' +
        '<div class="quiz-actions">' +
          '<button class="btn btn-primary" type="submit">Check my answers</button>' +
          '<button class="btn btn-ghost" type="button" id="quiz-reset">Try again</button>' +
          '<span class="quiz-score" id="quiz-score"></span>' +
        '</div>' +
        '<div class="quiz-result" id="quiz-result" hidden aria-live="polite"></div>' +
      '</form>'
    );
  }

  function renderCourseBody(course) {
    return (
      '<div class="course-body">' +
        '<div>' +
          '<section id="lessons" aria-labelledby="lessons-title">' +
            '<h2 id="lessons-title">Course content</h2>' +
            '<p class="section-note">' + course.lessons.length + ' lessons · ' + durationLabel(course) +
              ' · tick each lesson as you finish it.</p>' +
            '<div class="lesson-list" id="lesson-list">' + renderLessons(course) + '</div>' +
          '</section>' +
          renderQuiz(course) +
        '</div>' +
        '<aside>' +
          renderProgressPanel(course) +
          '<div class="side-card">' +
            '<h3>What you will learn</h3>' +
            '<ul class="check-list">' +
              course.outcomes.map(function (outcome) {
                return '<li>' + ICON.check + '<span>' + esc(outcome) + '</span></li>';
              }).join("") +
            '</ul>' +
          '</div>' +
        '</aside>' +
      '</div>'
    );
  }

  function updateProgressUI(course) {
    var progress = courseProgress(course.id);

    $$("[data-progress-bar]").forEach(function (bar) {
      bar.style.width = progress.percent + "%";
    });
    $$("[data-progress-label]").forEach(function (label) {
      label.textContent = progress.percent + "% complete";
    });
    $$("[data-progress-count]").forEach(function (count) {
      count.textContent = progress.done.length + " / " + progress.total;
    });

    var resume = $("[data-resume]");
    if (resume) resume.textContent = progress.percent === 100 ? "Review lessons" : "Resume learning";

    var enrollButton = $("#enroll-btn");
    if (enrollButton) {
      enrollButton.textContent = !progress.enrolled
        ? "Enroll now — free"
        : progress.percent === 100
          ? "Review course"
          : progress.percent > 0
            ? "Resume learning"
            : "Start learning";
    }
  }

  function initQuiz(course) {
    var form = $("#quiz");
    if (!form) return;

    var questions = course.quiz;
    var resultBox = $("#quiz-result");
    var errorBox = $("#quiz-error");
    var scoreLabel = $("#quiz-score");

    function selectedAnswer(questionIndex) {
      var checked = form.querySelector('input[name="q' + questionIndex + '"]:checked');
      return checked ? Number(checked.value) : -1;
    }

    function clearMarks() {
      $$(".quiz-option", form).forEach(function (option) {
        option.classList.remove("is-correct", "is-wrong", "is-selected");
      });
      $$(".quiz-feedback", form).forEach(function (feedback) {
        feedback.hidden = true;
        feedback.textContent = "";
        feedback.className = "quiz-feedback";
      });
      $$(".quiz-why", form).forEach(function (why) { why.hidden = true; });
      resultBox.hidden = true;
      resultBox.className = "quiz-result";
      resultBox.innerHTML = "";
      scoreLabel.textContent = "";
      errorBox.textContent = "";
      errorBox.style.display = "none";
    }

    form.addEventListener("change", function (event) {
      var input = event.target;
      if (!input.matches('input[type="radio"]')) return;
      $$('input[name="' + input.name + '"]', form).forEach(function (peer) {
        peer.closest(".quiz-option").classList.toggle("is-selected", peer.checked);
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      errorBox.style.display = "none";

      var answers = questions.map(function (_, questionIndex) {
        return selectedAnswer(questionIndex);
      });
      var unanswered = answers.indexOf(-1);

      if (unanswered !== -1) {
        errorBox.textContent = "Please answer question " + (unanswered + 1) + " before checking.";
        errorBox.style.display = "block";
        var firstInput = form.querySelector('input[name="q' + unanswered + '"]');
        if (firstInput) firstInput.focus();
        return;
      }

      var score = 0;

      questions.forEach(function (question, questionIndex) {
        var optionLabels = $$('input[name="q' + questionIndex + '"]', form).map(function (input) {
          return input.closest(".quiz-option");
        });
        var feedback = form.querySelector('[data-feedback="' + questionIndex + '"]');
        var why = form.querySelector('[data-why="' + questionIndex + '"]');
        var chosen = answers[questionIndex];

        if (optionLabels[question.answer]) optionLabels[question.answer].classList.add("is-correct");

        if (chosen === question.answer) {
          score += 1;
          feedback.textContent = "Correct.";
          feedback.className = "quiz-feedback is-correct";
        } else {
          if (optionLabels[chosen]) optionLabels[chosen].classList.add("is-wrong");
          feedback.textContent = 'Not quite. The correct answer is "' + question.options[question.answer] + '".';
          feedback.className = "quiz-feedback is-wrong";
        }

        feedback.hidden = false;
        if (why) why.hidden = false;
      });

      ensureEnrolled(course.id);
      var previous = courseProgress(course.id).quiz;
      var best = previous ? Math.max(previous.best || previous.score, score) : score;
      saveProgress(course.id, {
        quiz: {
          score: score,
          total: questions.length,
          best: best,
          attempts: (previous ? previous.attempts || 0 : 0) + 1,
          lastAt: Date.now()
        }
      });

      var bestBox = $("[data-quiz-best]");
      if (bestBox) bestBox.innerHTML = "<b>" + best + "/" + questions.length + "</b>best score";

      var percent = Math.round((score / questions.length) * 100);
      var message = percent === 100
        ? "Perfect score. You clearly have this."
        : percent >= 60
          ? "Good work. Read the explanation for the one you missed."
          : "A solid start. Read each explanation, then try again.";

      resultBox.hidden = false;
      resultBox.className = "quiz-result" + (percent < 60 ? " is-low" : "");
      resultBox.innerHTML =
        "<h3>You scored " + score + " out of " + questions.length + "</h3>" +
        "<p>" + message + " Best score: " + best + "/" + questions.length + ".</p>";

      scoreLabel.textContent = "Latest score: " + score + "/" + questions.length;
      updateProgressUI(course);
    });

    var resetButton = $("#quiz-reset");
    if (resetButton) {
      resetButton.addEventListener("click", function () {
        form.reset();
        clearMarks();
      });
    }
  }

  function initCourse() {
    var root = $("#course-root");
    if (!root) return;

    var id = new URLSearchParams(window.location.search).get("id");
    var course = getCourse(id) || COURSES[0];

    document.title = course.title + " · Ilm";
    root.innerHTML = renderCourseHead(course) + renderCourseBody(course);

    var enrollButton = $("#enroll-btn");
    if (enrollButton) {
      enrollButton.addEventListener("click", function () {
        var wasEnrolled = courseProgress(course.id).enrolled;
        ensureEnrolled(course.id);
        updateProgressUI(course);
        if (!wasEnrolled) toast("You are enrolled. Progress is saved on this device.");
        scrollToElement($("#lessons"));
      });
    }

    $$("[data-resume]").forEach(function (button) {
      button.addEventListener("click", function () {
        scrollToElement($("#lessons"));
      });
    });

    var lessonList = $("#lesson-list");
    if (lessonList) {
      lessonList.addEventListener("change", function (event) {
        var input = event.target;
        if (!input.matches(".lesson-input")) return;

        var index = Number(input.getAttribute("data-lesson"));
        var done = courseProgress(course.id).done.slice();

        if (input.checked) {
          if (done.indexOf(index) === -1) done.push(index);
        } else {
          done = done.filter(function (value) { return value !== index; });
        }
        done.sort(function (a, b) { return a - b; });

        ensureEnrolled(course.id);
        saveProgress(course.id, { done: done });
        updateProgressUI(course);

        if (done.length === course.lessons.length) {
          toast("Course complete. Your progress is saved.");
        }
      });
    }

    initQuiz(course);
    updateProgressUI(course);

    if (window.location.hash === "#lessons") {
      window.setTimeout(function () { scrollToElement($("#lessons")); }, 80);
    }
  }

  /* ------------------------------------------------------------------ *
   * 9. Dashboard
   * ------------------------------------------------------------------ */
  function formatDate(timestamp) {
    try {
      return new Date(timestamp).toLocaleDateString("en-GB", {
        day: "numeric", month: "short", year: "numeric"
      });
    } catch (error) {
      return "—";
    }
  }

  function renderMyCourses(courses, allProgress) {
    return courses.map(function (course) {
      var progress = courseProgress(course.id);
      var state = progress.percent === 100 ? "Complete" : progress.percent > 0 ? "In progress" : "Not started";
      var quizText = progress.quiz
        ? "Best quiz " + progress.quiz.best + "/" + progress.quiz.total
        : "No quiz attempt yet";

      return (
        '<div class="my-course">' +
          '<div class="thumb"><img src="' + course.cover + '" alt="' + esc(course.alt) + '" width="800" height="450" loading="lazy"></div>' +
          '<div>' +
            '<h3><a href="course.html?id=' + course.id + '">' + esc(course.title) + '</a></h3>' +
            '<div class="meta">' + progress.done.length + ' of ' + progress.total + ' lessons · ' + quizText + '</div>' +
            '<div class="progress"><span style="width:' + progress.percent + '%"></span></div>' +
            '<div class="progress-row"><span>' + progress.percent + '%</span><span>' + state + '</span></div>' +
          '</div>' +
          '<div class="actions">' +
            '<a class="btn btn-primary btn-sm" href="course.html?id=' + course.id + '">' +
              (progress.percent > 0 ? "Continue" : "Start") + '</a>' +
            '<a class="btn btn-ghost btn-sm" href="course.html?id=' + course.id + '#lessons">View lessons</a>' +
          '</div>' +
        '</div>'
      );
    }).join("");
  }

  function renderScoreTable(courses, allProgress) {
    var rows = courses.filter(function (course) {
      return allProgress[course.id] && allProgress[course.id].quiz;
    });

    if (!rows.length) {
      return (
        '<div class="empty" style="padding:34px 20px">' +
          '<h2 style="font-size:19px">No quiz attempts yet</h2>' +
          '<p style="margin-bottom:0">Open a course, take its three-question quiz, and your best score will appear here.</p>' +
        '</div>'
      );
    }

    return (
      '<table class="score-table">' +
        '<thead><tr><th scope="col">Course</th><th scope="col">Best score</th><th scope="col">Attempts</th><th scope="col">Last try</th></tr></thead>' +
        '<tbody>' +
          rows.map(function (course) {
            var quiz = allProgress[course.id].quiz;
            return (
              '<tr>' +
                '<td><a href="course.html?id=' + course.id + '">' + esc(course.title) + '</a></td>' +
                '<td><span class="score-pill">' + quiz.best + '/' + quiz.total + '</span></td>' +
                '<td>' + (quiz.attempts || 1) + '</td>' +
                '<td>' + formatDate(quiz.lastAt) + '</td>' +
              '</tr>'
            );
          }).join("") +
        '</tbody>' +
      '</table>'
    );
  }

  function renderDashboardEmpty() {
    return (
      '<div class="empty">' +
        '<div class="ico"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg></div>' +
        '<h2>Your learning starts here</h2>' +
        '<p>You have not enrolled in a course yet. Pick one from the catalog and your progress will show up on this page.</p>' +
        '<a class="btn btn-primary" href="courses.html">Browse the catalog</a>' +
      '</div>'
    );
  }

  function initDashboard() {
    var root = $("#dash-root");
    if (!root) return;

    var user = getUser();
    var name = user ? (user.firstName || String(user.name || "Learner").split(" ")[0]) : "learner";
    var nameTarget = $("#dash-name");
    if (nameTarget) nameTarget.textContent = name;

    var enrolledIds = getEnrolled();
    var courses = COURSES.filter(function (course) {
      return enrolledIds.indexOf(course.id) !== -1;
    });
    var allProgress = getProgressAll();

    var lessonsDone = 0;
    var totalLessons = 0;
    var quizzes = [];

    courses.forEach(function (course) {
      var record = allProgress[course.id] || {};
      var done = Array.isArray(record.done) ? record.done : [];
      lessonsDone += done.length;
      totalLessons += course.lessons.length;
      if (record.quiz) quizzes.push(record.quiz);
    });

    var overall = totalLessons ? Math.round((lessonsDone / totalLessons) * 100) : 0;
    var averageScore = quizzes.length
      ? Math.round(quizzes.reduce(function (sum, quiz) {
          return sum + (quiz.score / quiz.total) * 100;
        }, 0) / quizzes.length)
      : 0;

    root.innerHTML =
      '<div class="dash-grid">' +
        '<div>' +
          '<div class="panel">' +
            '<div class="panel-head"><h2>Continue learning</h2><span>' +
              (courses.length ? courses.length + (courses.length === 1 ? " course" : " courses") : "Nothing yet") +
            '</span></div>' +
            (courses.length ? renderMyCourses(courses, allProgress) : renderDashboardEmpty()) +
          '</div>' +
          '<div class="panel">' +
            '<div class="panel-head"><h2>Quiz scores</h2><span>Saved on this device</span></div>' +
            renderScoreTable(courses, allProgress) +
          '</div>' +
        '</div>' +
        '<aside>' +
          '<div class="panel ring-card">' +
            '<div class="ring" style="--p:' + overall + '" role="img" aria-label="Overall progress ' + overall + ' percent">' +
              '<div><div class="ring-value">' + overall + '%</div><div class="ring-label">overall progress</div></div>' +
            '</div>' +
            '<p style="font-size:13.5px;color:var(--ink-soft)">' +
              (courses.length ? lessonsDone + " of " + totalLessons + " lessons finished." : "Enrol in a course to start tracking progress.") +
            '</p>' +
          '</div>' +
          '<div class="panel">' +
            '<div class="panel-head"><h2 style="font-size:19px">At a glance</h2></div>' +
            '<div class="stat-cards">' +
              '<div class="stat-card"><b>' + lessonsDone + '</b><span>Lessons done</span></div>' +
              '<div class="stat-card"><b>' + quizzes.length + '</b><span>Quizzes taken</span></div>' +
              '<div class="stat-card"><b>' + averageScore + '%</b><span>Average score</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="panel">' +
            '<div class="panel-head"><h2 style="font-size:19px">Progress data</h2></div>' +
            '<p style="font-size:13.5px;color:var(--ink-soft);margin-bottom:14px">This demo saves progress in your browser only. Resetting clears lessons, enrolment and quiz scores.</p>' +
            '<button type="button" class="btn btn-ghost btn-block" id="reset-progress">Reset my progress</button>' +
          '</div>' +
        '</aside>' +
      '</div>';

    var reset = $("#reset-progress");
    if (reset) {
      reset.addEventListener("click", function () {
        if (!window.confirm("Reset all lesson progress, enrolment and quiz scores? This cannot be undone.")) return;
        store.remove(KEYS.progress);
        store.remove(KEYS.enrolled);
        toast("Progress reset.");
        window.setTimeout(function () { window.location.reload(); }, 500);
      });
    }
  }

  /* ------------------------------------------------------------------ *
   * 10. Form validation
   * ------------------------------------------------------------------ */
  function fieldOf(input) {
    return input.closest(".field");
  }

  function setFieldError(input, message) {
    var field = fieldOf(input);
    if (!field) return;
    field.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");
    var error = field.querySelector(".field-error");
    if (error) error.textContent = message;
  }

  function clearFieldError(input) {
    var field = fieldOf(input);
    if (!field) return;
    field.classList.remove("is-invalid");
    input.removeAttribute("aria-invalid");
  }

  function validateName(value) {
    var name = value.trim();
    if (!name) return "Please enter your full name.";
    if (name.length < 2) return "Your name needs at least two letters.";
    if (!/^[\p{L}][\p{L}\s'.-]{1,59}$/u.test(name)) return "Use letters only, for example Nour Salem.";
    return "";
  }

  function validateEmail(value) {
    var email = value.trim();
    if (!email) return "Please enter your email address.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return "Enter a valid email like name@example.com.";
    return "";
  }

  function validatePassword(value) {
    if (!value) return "Please choose a password.";
    if (value.length < 8) return "Use at least 8 characters.";
    if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return "Include at least one letter and one number.";
    return "";
  }

  function validateGoal(value) {
    if (value === "") return "Tell us your weekly goal.";
    var goal = Number(value);
    if (!Number.isInteger(goal) || goal < 1 || goal > 40) return "Enter a whole number from 1 to 40.";
    return "";
  }

  function bindLiveValidation(input, validator) {
    if (!input) return;
    input.addEventListener("blur", function () {
      var message = validator(input.value);
      if (message) setFieldError(input, message);
      else clearFieldError(input);
    });
    input.addEventListener("input", function () {
      var field = fieldOf(input);
      if (field && field.classList.contains("is-invalid")) {
        var message = validator(input.value);
        if (!message) clearFieldError(input);
      }
    });
  }

  function bindPasswordToggles() {
    $$("[data-toggle-pass]").forEach(function (button) {
      button.addEventListener("click", function () {
        var input = document.getElementById(button.getAttribute("data-target"));
        if (!input) return;
        var show = input.type === "password";
        input.type = show ? "text" : "password";
        button.textContent = show ? "Hide" : "Show";
        button.setAttribute("aria-pressed", String(show));
        button.setAttribute("aria-label", (show ? "Hide" : "Show") + " password");
      });
    });
  }

  function setFormStatus(element, message, type) {
    if (!element) return;
    element.className = "form-status is-" + type;
    element.textContent = message;
  }

  function clearFormStatus(element) {
    if (!element) return;
    element.className = "form-status";
    element.textContent = "";
  }

  function initSignup() {
    var form = $("#signup-form");
    if (!form) return;

    var nameInput = $("#signup-name");
    var emailInput = $("#signup-email");
    var goalInput = $("#signup-goal");
    var passwordInput = $("#signup-password");
    var confirmInput = $("#signup-confirm");
    var termsInput = $("#signup-terms");
    var status = $("#signup-status");

    bindLiveValidation(nameInput, validateName);
    bindLiveValidation(emailInput, validateEmail);
    bindLiveValidation(goalInput, validateGoal);
    bindLiveValidation(passwordInput, validatePassword);

    if (confirmInput) {
      confirmInput.addEventListener("blur", function () {
        if (!confirmInput.value) setFieldError(confirmInput, "Please repeat your password.");
        else if (confirmInput.value !== passwordInput.value) setFieldError(confirmInput, "The two passwords do not match.");
        else clearFieldError(confirmInput);
      });
      confirmInput.addEventListener("input", function () {
        var field = fieldOf(confirmInput);
        if (field && field.classList.contains("is-invalid") && confirmInput.value === passwordInput.value) {
          clearFieldError(confirmInput);
        }
      });
    }

    bindPasswordToggles();

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearFormStatus(status);

      var checks = [
        [nameInput, validateName],
        [emailInput, validateEmail],
        [goalInput, validateGoal],
        [passwordInput, validatePassword]
      ];
      var firstInvalid = null;

      checks.forEach(function (pair) {
        var input = pair[0];
        var validator = pair[1];
        if (!input) return;
        var message = validator(input.value);
        if (message) {
          setFieldError(input, message);
          if (!firstInvalid) firstInvalid = input;
        } else {
          clearFieldError(input);
        }
      });

      if (confirmInput) {
        var confirmMessage = !confirmInput.value
          ? "Please repeat your password."
          : confirmInput.value !== passwordInput.value
            ? "The two passwords do not match."
            : "";
        if (confirmMessage) {
          setFieldError(confirmInput, confirmMessage);
          if (!firstInvalid) firstInvalid = confirmInput;
        } else {
          clearFieldError(confirmInput);
        }
      }

      if (termsInput && !termsInput.checked) {
        setFormStatus(status, "Please confirm that you understand how this demo stores your progress.", "error");
        if (!firstInvalid) firstInvalid = termsInput;
      }

      if (firstInvalid) {
        if (!status.textContent) setFormStatus(status, "Please fix the highlighted fields and try again.", "error");
        firstInvalid.focus();
        return;
      }

      var fullName = nameInput.value.trim().replace(/\s+/g, " ");
      var user = {
        name: fullName,
        firstName: fullName.split(" ")[0],
        email: emailInput.value.trim(),
        weeklyGoal: Number(goalInput.value),
        createdAt: new Date().toISOString()
      };
      store.write(KEYS.user, user);

      setFormStatus(status, "Account created. Taking you to your dashboard...", "success");
      window.setTimeout(function () { window.location.href = "dashboard.html"; }, 900);
    });
  }

  function initSignin() {
    var form = $("#signin-form");
    if (!form) return;

    var emailInput = $("#signin-email");
    var passwordInput = $("#signin-password");
    var status = $("#signin-status");

    bindLiveValidation(emailInput, validateEmail);
    bindLiveValidation(passwordInput, validatePassword);
    bindPasswordToggles();

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearFormStatus(status);

      var firstInvalid = null;
      [
        [emailInput, validateEmail],
        [passwordInput, validatePassword]
      ].forEach(function (pair) {
        var input = pair[0];
        var message = pair[1](input.value);
        if (message) {
          setFieldError(input, message);
          if (!firstInvalid) firstInvalid = input;
        } else {
          clearFieldError(input);
        }
      });

      if (firstInvalid) {
        setFormStatus(status, "Please check your email and password.", "error");
        firstInvalid.focus();
        return;
      }

      var email = emailInput.value.trim();
      var existing = getUser();
      var user = existing && existing.email === email
        ? existing
        : {
            name: email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, function (letter) {
              return letter.toUpperCase();
            }),
            firstName: email.split("@")[0].replace(/[._-]+/g, " ").split(" ")[0],
            email: email,
            createdAt: new Date().toISOString()
          };

      store.write(KEYS.user, user);
      setFormStatus(status, "Signed in. Taking you to your dashboard...", "success");
      window.setTimeout(function () { window.location.href = "dashboard.html"; }, 700);
    });
  }

  function initSocialDemo() {
    $$("[data-demo-social]").forEach(function (button) {
      button.addEventListener("click", function () {
        toast("Social sign-in is not part of this front-end demo.");
      });
    });
  }

  /* ------------------------------------------------------------------ *
   * 11. Boot
   * ------------------------------------------------------------------ */
  function boot() {
    initNav();
    initFooterYear();
    initHome();
    initCounters();
    initCatalog();
    initCourse();
    initDashboard();
    initSignup();
    initSignin();
    initSocialDemo();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
