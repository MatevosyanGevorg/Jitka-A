(() => {
  const cosmos = "https://www.cosmos.so/";
  const pangram = "https://pangrampangram.com/";
  const profile = "https://www.saatchiart.com/anlaufova";
  const guide = "https://cms.saatchiart.com/stories/26artists";
  const privateSite = { url: "https://jitka-anlaufova-portfolio.politehawthorn16.chatgpt.site", title: "Открыть приватную версию", note: "ChatGPT Sites · доступ владельца" };
  const reference = (src, caption) => ({ src: "media/" + src, caption, ar: "64/37", contain: true });
  const cosmosImage = reference("cosmos.png", "Cosmos · первый экран");
  const brandListImage = reference("cosmos-brands.png", "Cosmos · Shop from brands like");
  const pangramImage = reference("pangram.png", "Pangram Pangram · шрифтовая витрина");
  const sources = [
    { url: profile, title: "Jitka Anlaufova", note: "Биография и работы на Saatchi Art" },
    { url: guide, title: "26 Artists in 2026", note: "Кураторская подборка Saatchi Art" },
    { url: "https://www.jitkaanlaufova.com/biography/", title: "Биография Йитки Анлауфовой", note: "Официальный сайт художницы" },
    { url: "https://www.galeriexxl.cz/profil-autora/?filtr01=46", title: "Йитка в мастерской", note: "Снимок художницы за работой · Galerie XXL" }
  ];
  const selection = [
    ["orchid","Orchid",2025],
    ["abstract-flower-form","Abstract Flower Form",2025],
    ["place","Place",2004],
    ["mushrooms","Mushrooms",2023],
    ["yellow-flower","Yellow Flower",2026],
    ["poppy","Poppy",2020],
    ["horizontal-landscape","Horizontal Landscape",2017],
    ["blue-orchid","Blue Orchid",2025],
    ["wild-roses","Wild Roses",2019],
    ["herbal","Herbal",2021],
    ["water-surface","Water Surface",2015],
    ["chicory","Chicory",2026],
    ["spring","Spring",2012],
    ["flowers","Flowers",2014],
    ["white-roses","White Roses",2023]
  ];
  const works = selection.map(([id, caption, year]) => ({
    src: "media/works/" + id + ".webp", caption, note: ["Jitka Anlaufova", year].filter(Boolean).join(" · "), contain: true, ar: "4/3"
  }));
  const portfolioScreens = [
    { src: "media/jitka-desktop.png", caption: "Первый экран · 1440 × 900", ar: "16/10", contain: true },
    { src: "media/jitka-mobile.png", caption: "Первый экран · 390 × 844", ar: "16/10", contain: true }
  ];
  const steps = [
    {
      id: "brief", nav: "Исходный бриф", kicker: "Начало проекта · 25 ноября 2026", title: "Собрали первую версию портфолио",
      body: ["Первую версию собрали для Arthur Harutyunov. Из этого этапа сохранились структура галереи, типографика и идея движущихся картин вокруг имени.",
        { quote: "я себе представляю то, что вот работы этого человека будут вот так вот крутиться на первом блоке.", cite: "Из сообщения заказчика" }],
      side: { title: "Первый экран", links: [{ artifact: "motion" }] }
    },
    {
      id: "references", nav: "Референсы", kicker: "Визуальное исследование", title: "Разобрали первый экран Cosmos",
      body: ["У Cosmos маленькие изображения меняют положение, угол и видимый размер на светлом фоне. Центральный заголовок и поиск находятся в отдельном слое. В присланном фрагменте HTML виден canvas и расположенные над ним элементы интерфейса.",
        { images: [cosmosImage, pangramImage], columns: 2 }],
      side: { title: "Визуальные источники", links: [{ artifact: "motion" }, { tab: "library", section: "references", title: "Открыть референсы" }] }
    },
    {
      id: "structure", nav: "Маршрут", kicker: "Структура портфолио", title: "Связали подборку, просмотр и биографию",
      body: ["После первого экрана зритель выбирает картину, рассматривает её целиком и переходит к следующей. Из биографии можно открыть профиль художницы и кураторскую публикацию."],
      side: { title: "Проектирование", links: [{ artifact: "wireframes" }, { artifact: "route" }] }
    },
    {
      id: "facts", nav: "Выбор художницы", kicker: "Уточнение заказчика", title: "Перенесли портфолио на Йитку Анлауфову",
      body: ["По уточнённому брифу сайт посвящён Йитке Анлауфовой. На Saatchi Art она подписана Jitka Anlaufova, на своём сайте — Jitka Anlaufová. Художница живёт и работает в Праге. В её живописи природные формы соединяются с геометрической абстракцией.",
        "Saatchi Art включил Йитку в кураторский гид «26 Artists in 2026»."],
      side: { title: "Первоисточники", links: sources }
    },
    {
      id: "portfolio", nav: "Первая подборка", kicker: "Портфолио · Йитка Анлауфова", title: "Показали работы Йитки в движении",
      body: ["В первую подборку вошли 15 работ Йитки с 2004 по 2026 год, в том числе Orchid и диптих White Roses. Полотна на первом экране движутся по спирали вокруг её имени.",
        { images: portfolioScreens, columns: 2 }],
      side: { title: "Материалы первой версии", links: [{ tab: "art", section: "selection", title: "Первые 15 работ" }, { artifact: "detail" }] }
    },
    {
      id: "archive", nav: "Архив и мотивы", kicker: "Расширение галереи", title: "Расширили подборку до ста работ",
      body: ["В архиве 100 произведений 2002–2026 годов. Поиск работает по названию, году и технике. На каждой полной странице галереи — двенадцать работ.",
        "В Motifs in focus шесть мотивов живописи Йитки, по три работы в каждом. При смене мотива рядом с названием раскрывается миниатюра, а справа появляются соответствующие картины. На телефоне они расположены под списком. Нажатие на название закрепляет выбор, а на картину — открывает просмотр.",
        { images: [
          { src: "media/motifs-1440.png", caption: "Motifs in focus · компьютер", ar: "16/9", contain: true },
          { src: "media/motifs-390.png", caption: "Motifs in focus · телефон", ar: "16/9", contain: true }
        ], columns: 2 },
        "На первом экране прокрутка ненадолго ускоряет движение картин. В конце страницы Surprise me открывает случайную работу.",
        { button: { file: "../../site/dist/index.html", title: "Открыть актуальное портфолио" } }],
      side: { title: "Смотреть", links: [privateSite, { artifact: "demo" }, { artifact: "footer" }, { tab: "library", section: "references", title: "Референс списка Cosmos" }] }
    },
    {
      id: "hover", nav: "Наведение", kicker: "Текущая версия", title: "Заменили подчёркивание плавной сменой цвета",
      body: ["Ссылки и подписи картин при наведении за 200 мс переходят в тёплый серый. Так же реагируют названия Instagram, Facebook и Pinterest. При нажатии зритель остаётся на странице.",
        "Кнопки Pause motion и Pause preview убрали. Прокрутка по-прежнему ускоряет вращение картин на первом экране. В разделе Motifs in focus наведение, касание или выбор с клавиатуры выводит картины нужного мотива."],
      side: { title: "Смотреть", links: [privateSite, { artifact: "demo" }] }
    },
    {
      id: "repository", nav: "Репозиторий", kicker: "Передача проекта", title: "Собрали проект в приватном репозитории Jitka A.",
      body: ["В GitHub собраны сайт со всеми репродукциями, рабочий канвас и материалы проектирования. В README есть команда для локального просмотра портфолио."],
      side: { title: "Исходный код", links: [{ url: "https://github.com/MatevosyanGevorg/Jitka-A", title: "Jitka A. на GitHub", note: "Приватный репозиторий" }] }
    },
    {
      id: "cloudflare", nav: "Публикация", kicker: "25 ноября 2026", title: "Опубликовали портфолио на Cloudflare",
      body: ["По публичной ссылке доступны все 100 картин. На компьютере можно найти работу по названию и открыть её в полном размере. На телефоне зритель может выбрать мотив и листать картины касанием."],
      side: { title: "Портфолио", links: [{ url: "https://artbymate.cfto.workers.dev/", title: "Открыть опубликованный сайт", note: "artbymate.cfto.workers.dev" }] }
    }
  ];
  window.CANVAS = {
    brand: "Anlaufova", subtitle: "Йитка · рабочий канвас портфолио", version: "9",
    tabs: [
      { id: "process", type: "process", title: "Путь проекта", heading: "Портфолио Йитки Анлауфовой", lead: "От референсов и проверки источников до галереи работ.", steps },
      { id: "art", type: "gallery", title: "Первая подборка", heading: "Первые 15 работ", lead: "С этих картин начиналось портфолио Йитки Анлауфовой.", groups: [
        { id: "selection", nav: "Работы 2004–2026", title: "Работы 2004–2026", columns: 3, images: works,
          body: [{ button: { file: "../../site/dist/index.html#works", title: "Открыть полный архив из 100 работ" } }] }
      ] },
      { id: "library", type: "library", title: "Референсы", groups: [
        { id: "references", nav: "Визуальные источники", title: "Визуальные источники", columns: 2, cards: [
          { title: "Cosmos", small: "Композиция и движение", image: cosmosImage, meta: [{ label: "Наблюдение", text: "Маленькие изображения движутся на разных планах вокруг крупного заголовка. Центральное пространство остаётся читаемым." }], links: [{ url: cosmos, title: "Открыть Cosmos" }] },
          { title: "Shop from brands like", small: "Смена изображений по выбранной строке", image: brandListImage, meta: [{ label: "Наблюдение", text: "В активной строке раскрывается миниатюра, справа меняются три фотографии. Когда курсор находится вдали от списка, новая подборка появляется каждые три секунды." }], links: [{ url: cosmos, title: "Открыть Cosmos" }] },
          { title: "Pangram Pangram", small: "Масштаб и типографика", image: pangramImage, meta: [{ label: "Наблюдение", text: "Крупный шрифтовой образец становится центром композиции. Навигация заметно мельче и сохраняет ровный ритм." }], links: [{ url: pangram, title: "Открыть Pangram Pangram" }] }
        ] }
      ] },
      { id: "materials", type: "materials", title: "Материалы", groups: [
        { id: "product", nav: "Проект", title: "Проект", files: [{ artifact: "demo" }, { artifact: "motion" }, { artifact: "wireframes" }, { artifact: "route" }] },
        { id: "evidence", nav: "Источники", title: "Источники об авторе", files: sources },
        { id: "skills", nav: "Навыки", title: "Навыки из брифа", files: [
          { url: "https://www.skills.sh/vercel-labs/skills/find-skills", title: "Find Skills", note: "Поиск подходящих инструментов" },
          { url: "https://www.skills.sh/anthropics/skills/frontend-design", title: "Frontend Design", note: "Типографика и композиция вокруг реального содержания" },
          { url: "https://github.com/leonxlnx/taste-skill", title: "Taste Skill", note: "Единый ритм, реальные изображения и проверка в браузере" }
        ] }
      ] }
    ],
    artifacts: {
      demo: { title: "Jitka Anlaufova — Selected Works", kind: "Портфолио", file: "../site/dist/index.html" },
      detail: { title: "Orchid в просмотрщике", kind: "Снимок экрана", file: "media/jitka-detail.png" },
      footer: { title: "Surprise me в конце страницы", kind: "Снимок экрана", file: "media/archive-footer.png" },
      motion: { title: "Как движутся картины", kind: "Разбор", file: "docs/motion.html" },
      wireframes: { title: "Каркасы первой версии", kind: "Доска", file: "../product/wireframes.html" },
      route: { title: "Маршрут зрителя", kind: "Карта переходов", file: "docs/route.html", source: "../product/IA.md" }
    }
  };
})();
