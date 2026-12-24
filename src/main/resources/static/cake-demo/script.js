/* ==========================================================================
   Crème & Crumb — Interactive & Scroll Choreography Script
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Cake & Menu Catalog Data
     ------------------------------------------------------------------------ */
  const CAKES = {
    strawberry: {
      id: "strawberry",
      name: "Strawberry Rose Champagne",
      tag: "Bestseller · Floral & Fruit",
      image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856920/zdrfijovko67qb6a0lks.jpg",
      desc: "Velvety vanilla bean chiffon delicately brushed with pink rosé syrup, layered with roasted wild strawberry compote and cloud-light mascarpone buttercream.",
      notes: ["Wild Strawberry", "Damask Rose", "GF Option", "Nut-Free"],
      sizes: [
        { label: '6" Classic (8–10)', price: 68 },
        { label: '8" Gathering (16–20)', price: 104 },
        { label: "Two-Tier (30+)", price: 215 }
      ]
    },
    pistachio: {
      id: "pistachio",
      name: "Sicilian Pistachio & Raspberry",
      tag: "Chef's Pick · Nutty & Rich",
      image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856919/fg8fwhxdm6iyiqyb9taw.jpg",
      desc: "Stone-ground Bronte pistachio sponge filled with tart ruby raspberry preserves and finished in pale sage pistachio Swiss meringue buttercream.",
      notes: ["Bronte Pistachio", "Ruby Raspberry", "GF Option", "Contains Tree Nuts"],
      sizes: [
        { label: '6" Classic (8–10)', price: 74 },
        { label: '8" Gathering (16–20)', price: 112 },
        { label: "Two-Tier (30+)", price: 228 }
      ]
    },
    lemon: {
      id: "lemon",
      name: "Honey Lemon Elderflower",
      tag: "Bright & Zesty · Floral & Fruit",
      image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856918/fsvluxdb3xl2td0tf5uu.jpg",
      desc: "Zesty Amalfi lemon curd folded between elderflower-infused sponge layers and crowned with silky wildflower honey cream cheese frosting.",
      notes: ["Amalfi Lemon", "GF Option", "Nut-Free", "Vegan Option"],
      sizes: [
        { label: '6" Classic (8–10)', price: 64 },
        { label: '8" Gathering (16–20)', price: 98 },
        { label: "Two-Tier (30+)", price: 205 }
      ]
    },
    lavender: {
      id: "lavender",
      name: "Earl Grey & Lavender Berry",
      tag: "Seasonal · Floral & Fruit",
      image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856917/zstxglih2wdxrg4qdbzz.jpg",
      desc: "Fragrant bergamot tea sponge steeped overnight, paired with crushed blackberry jam and whisper-soft lilac vanilla bean buttercream.",
      notes: ["Bergamot Earl Grey", "Blackberry Jam", "Nut-Free", "Vegan Option"],
      sizes: [
        { label: '6" Classic (8–10)', price: 70 },
        { label: '8" Gathering (16–20)', price: 108 },
        { label: "Two-Tier (30+)", price: 220 }
      ]
    },
    chocolate: {
      id: "chocolate",
      name: "White Chocolate Praline",
      tag: "Indulgent · Nutty & Rich",
      image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856917/gaikto0vdjlsfgh8taeg.jpg",
      desc: "Toasted almond sponge with crispy caramelized Piedmont hazelnut praline feuilletine and a glossy ivory Valrhona white chocolate ganache drip.",
      notes: ["Ivory Valrhona", "Hazelnut Praline", "GF Option", "Contains Hazelnuts"],
      sizes: [
        { label: '6" Classic (10–12)', price: 76 },
        { label: '8" Gathering (18–22)', price: 116 },
        { label: "Two-Tier (35+)", price: 235 }
      ]
    },
    wedding: {
      id: "wedding",
      name: "Botanical Garden Tiered",
      tag: "Signature Celebration · Three-Tier",
      image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856921/imesy7vxphwq2j6zgrlh.jpg",
      desc: "An heirloom three-tier celebration cake finished in palette-knife ivory & blush buttercream and hand-pressed organic edible garden flowers.",
      notes: ["Pressed Edible Blooms", "GF / NF / Vegan Tailorable", "Venue Delivery"],
      sizes: [
        { label: "Two-Tier (30–40)", price: 220 },
        { label: "Three-Tier (65–80)", price: 390 },
        { label: "Grand Four-Tier (110+)", price: 560 }
      ]
    },
    tasting: {
      id: "tasting",
      name: "Seasonal 6-Flavor Tasting Box",
      tag: "Atelier Sampler",
      image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856922/roer7l6fbdl18df8uylo.jpg",
      desc: "Six generously sliced pastel cakes boxed with tasting cards so you can sample our signature flavors at home.",
      notes: ["6 Signature Slices", "Tasting Notes Card", "Ribbon Hatbox"],
      sizes: [{ label: "6-Slice Sampler Box", price: 42 }]
    }
  };

  const PATISSERIE_MENU = {
    slices: [
      {
        id: "slice-strawberry",
        categoryLabel: "Cake Slices & Petit Gâteaux",
        name: "Strawberry Rose Champagne",
        desc: "Three-layer vanilla chiffon, wild strawberry compote, and whipped mascarpone buttercream.",
        price: 10,
        tags: ["GF", "NF"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856920/zdrfijovko67qb6a0lks.jpg",
        sizes: [
          { label: "Single Slice", price: 10 },
          { label: "Duo Box (2 Slices)", price: 19 },
          { label: '6" Whole Cake', price: 68 }
        ]
      },
      {
        id: "slice-pistachio",
        categoryLabel: "Cake Slices & Petit Gâteaux",
        name: "Sicilian Pistachio & Raspberry",
        desc: "Roasted Bronte pistachio crumb, tart ruby raspberry jam, and crushed pistachio crown.",
        price: 11,
        tags: ["GF"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856919/fg8fwhxdm6iyiqyb9taw.jpg",
        sizes: [
          { label: "Single Slice", price: 11 },
          { label: "Duo Box (2 Slices)", price: 21 },
          { label: '6" Whole Cake', price: 74 }
        ]
      },
      {
        id: "slice-lemon",
        categoryLabel: "Cake Slices & Petit Gâteaux",
        name: "Honey Lemon Elderflower",
        desc: "Bright Amalfi lemon curd layered with elderflower sponge and wildflower honey cream.",
        price: 9,
        tags: ["GF", "NF", "V"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856918/fsvluxdb3xl2td0tf5uu.jpg",
        sizes: [
          { label: "Single Slice", price: 9 },
          { label: "Duo Box (2 Slices)", price: 17 },
          { label: '6" Whole Cake', price: 64 }
        ]
      },
      {
        id: "slice-lavender",
        categoryLabel: "Cake Slices & Petit Gâteaux",
        name: "Earl Grey & Lavender Berry",
        desc: "Steeped bergamot sponge, crushed blackberry preserves, and lilac vanilla bean frosting.",
        price: 10,
        tags: ["NF", "V"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856917/zstxglih2wdxrg4qdbzz.jpg",
        sizes: [
          { label: "Single Slice", price: 10 },
          { label: "Duo Box (2 Slices)", price: 19 },
          { label: '6" Whole Cake', price: 70 }
        ]
      },
      {
        id: "slice-chocolate",
        categoryLabel: "Cake Slices & Petit Gâteaux",
        name: "White Chocolate Praline",
        desc: "Individual glazed ivory ganache dome over crunchy hazelnut feuilletine and almond sponge.",
        price: 12,
        tags: ["GF"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856917/gaikto0vdjlsfgh8taeg.jpg",
        sizes: [
          { label: "Petit Gâteau", price: 12 },
          { label: "Duo Box (2)", price: 23 },
          { label: '6" Whole Cake', price: 76 }
        ]
      },
      {
        id: "slice-millefeuille",
        categoryLabel: "Cake Slices & Petit Gâteaux",
        name: "Vanilla Bean Mille-Feuille",
        desc: "Caramelized inverted puff pastry layered to order with silky Tahitian vanilla diplomat cream.",
        price: 11,
        tags: ["NF"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856929/wl9mbfenhxjqqcytgm9p.jpg",
        sizes: [
          { label: "Individual Pastry", price: 11 },
          { label: "Box of 2", price: 21 },
          { label: "Box of 4", price: 40 }
        ]
      },
      {
        id: "slice-blush-tier",
        categoryLabel: "Cake Slices & Petit Gâteaux",
        name: "Rose Macaron Celebration",
        desc: "Signature blush vanilla buttercream tier crowned with garden roses, macarons, and gold leaf.",
        price: 14,
        tags: ["GF"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856922/roer7l6fbdl18df8uylo.jpg",
        sizes: [
          { label: "Celebration Slice", price: 14 },
          { label: '6" Petite Cake', price: 82 },
          { label: "Two-Tier Showpiece", price: 235 }
        ]
      },
      {
        id: "slice-botanical",
        categoryLabel: "Cake Slices & Petit Gâteaux",
        name: "Pressed Flower Botanical",
        desc: "Palette-knife ivory & blush sponge adorned with hand-pressed organic edible blooms.",
        price: 13,
        tags: ["GF", "NF", "V"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856921/imesy7vxphwq2j6zgrlh.jpg",
        sizes: [
          { label: "Tasting Slice", price: 13 },
          { label: '6" Celebration Cake', price: 86 },
          { label: "Three-Tier Centerpiece", price: 390 }
        ]
      }
    ],
    pastries: [
      {
        id: "pastry-rose-croissant",
        categoryLabel: "Morning Pastries",
        name: "Pistachio Rose Croissant",
        desc: "Flaky cultured-butter croissant filled with pistachio frangipane and dried Damascus rose petals.",
        price: 7,
        tags: [],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856923/hviatsnwapxx2z8i8max.jpg",
        sizes: [
          { label: "Single Croissant", price: 7 },
          { label: "Box of 4", price: 26 },
          { label: "Morning Box of 6", price: 38 }
        ]
      },
      {
        id: "pastry-cardamom",
        categoryLabel: "Morning Pastries",
        name: "Cardamom & Berry Platter",
        desc: "Warm honey cardamom morning bun, flaky berry mascarpone danish, and caramelized kouign-amann.",
        price: 18,
        tags: ["NF"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856930/th8mcfs3qxs6iph4dtsf.jpg",
        sizes: [
          { label: "Trio Plate (3 pcs)", price: 18 },
          { label: "Sharing Box (6 pcs)", price: 35 },
          { label: "Office Platter (12 pcs)", price: 66 }
        ]
      },
      {
        id: "pastry-kouign",
        categoryLabel: "Morning Pastries",
        name: "Vanilla Bean Kouign-Amann",
        desc: "Crisp caramelized Breton pastry with a tender salted-butter crumb and vanilla sugar crust.",
        price: 6,
        tags: ["NF"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856929/wl9mbfenhxjqqcytgm9p.jpg",
        sizes: [
          { label: "Single Pastry", price: 6 },
          { label: "Box of 4", price: 22 },
          { label: "Box of 6", price: 32 }
        ]
      },
      {
        id: "pastry-platter",
        categoryLabel: "Morning Pastries",
        name: "Atelier Morning Pipe Box",
        desc: "Fresh-piped morning brioche & seasonal tartlets boxed in blush satin ribbon straight from the counter.",
        price: 36,
        tags: ["NF"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856916/ntyi9gr9tdrxcqtzgavc.jpg",
        sizes: [
          { label: "Box of 6", price: 36 },
          { label: "Box of 12", price: 68 }
        ]
      }
    ],
    cupcakes: [
      {
        id: "cup-quartet",
        categoryLabel: "Cupcakes & Macarons",
        name: "Pastel Cupcake Quartet",
        desc: "Four tall-piped cupcakes: Strawberry Rose, Lemon Elderflower, Pistachio, and Lilac Vanilla Bean.",
        price: 22,
        tags: ["GF"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856924/pyeetptuw2mrj31ksrf3.jpg",
        sizes: [
          { label: "Quartet (4 Cupcakes)", price: 22 },
          { label: "Half Dozen (6)", price: 32 },
          { label: "Celebration Dozen (12)", price: 60 }
        ]
      },
      {
        id: "cup-macaron-6",
        categoryLabel: "Cupcakes & Macarons",
        name: "Pastel Macaron Ribbon Box",
        desc: "Delicate almond meringue shells filled with rose lychee, pistachio, lavender, and salted honey.",
        price: 21,
        tags: ["GF"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856927/gflufubofdwd62b6ppeo.jpg",
        sizes: [
          { label: "Box of 6", price: 21 },
          { label: "Ribbon Box of 12", price: 39 },
          { label: "Grand Gift Box of 24", price: 74 }
        ]
      },
      {
        id: "cup-mini-dozen",
        categoryLabel: "Cupcakes & Macarons",
        name: "Mini Celebration Cupcakes",
        desc: "Bite-sized pastel swirls topped with organic edible chamomile blossoms and pearl sprinkles.",
        price: 32,
        tags: ["NF", "V"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856924/pyeetptuw2mrj31ksrf3.jpg",
        sizes: [
          { label: "Dozen Minis (12)", price: 32 },
          { label: "Party Tray (24)", price: 60 }
        ]
      },
      {
        id: "cup-tartlet",
        categoryLabel: "Cupcakes & Macarons",
        name: "Chamomile Lemon Tartlet",
        desc: "Crisp sweet shortcrust shell filled with tangy citrus curd and torched meringue peaks.",
        price: 9,
        tags: ["NF"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856918/fsvluxdb3xl2td0tf5uu.jpg",
        sizes: [
          { label: "Individual Tartlet", price: 9 },
          { label: "Box of 4 Tartlets", price: 34 }
        ]
      }
    ],
    seasonal: [
      {
        id: "seas-yule-log",
        categoryLabel: "Winter & Holiday",
        name: "Ivory Velvet Winter Yule Log",
        desc: "Snowy white-chocolate chestnut mousse rolled in vanilla chiffon with sugared cranberries & rosemary.",
        price: 68,
        tags: ["NF"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856925/jfzgatb9tu9wmgygf9ti.jpg",
        sizes: [
          { label: "Petite Log (6–8 guests)", price: 68 },
          { label: "Grand Table Log (12–16)", price: 96 }
        ]
      },
      {
        id: "seas-holiday-tin",
        categoryLabel: "Winter & Holiday",
        name: "Holiday Macaron & Cookie Tin",
        desc: "Ships nationwide! 18 spiced shortbreads, pistachio snowballs, and blush winter macarons.",
        price: 54,
        tags: ["GF"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856927/gflufubofdwd62b6ppeo.jpg",
        sizes: [
          { label: "Keepsake Tin (18 pcs)", price: 54 },
          { label: "Grand Family Tin (36 pcs)", price: 98 }
        ]
      },
      {
        id: "seas-pear-cake",
        categoryLabel: "Winter & Holiday",
        name: "Spiced Pear Brown Butter",
        desc: "Poached Anjou pears, warm cardamom sponge, and whipped mascarpone buttercream.",
        price: 72,
        tags: ["NF"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856917/gaikto0vdjlsfgh8taeg.jpg",
        sizes: [
          { label: '6" Cake (8–10)', price: 72 },
          { label: '8" Gathering (16–20)', price: 108 }
        ]
      },
      {
        id: "seas-cranberry-tart",
        categoryLabel: "Winter & Holiday",
        name: "Ruby Cranberry Blossom Tart",
        desc: "Velvety cranberry curd in almond sablé crust crowned with candied blood orange.",
        price: 48,
        tags: ["GF"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856920/zdrfijovko67qb6a0lks.jpg",
        sizes: [
          { label: '8" Tart (8–10)', price: 48 },
          { label: '10" Feast Tart (12–14)', price: 64 }
        ]
      }
    ],
    drinks: [
      {
        id: "drink-rose-latte",
        categoryLabel: "Coffee & Botanical Teas",
        name: "Rose Cardamom Oat Latte",
        desc: "Double-shot single-origin espresso with house-steeped damask rose syrup and creamy oat milk.",
        price: 7,
        tags: ["GF", "V", "NF"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856926/zy9pavgcvcslcwrx3ape.jpg",
        sizes: [
          { label: "12 oz Hot / Iced", price: 7 },
          { label: "16 oz Large", price: 8 },
          { label: "Carafe (Serves 4)", price: 24 }
        ]
      },
      {
        id: "drink-matcha",
        categoryLabel: "Coffee & Botanical Teas",
        name: "Ceremonial Uji Matcha Cloud",
        desc: "Stone-milled first-harvest matcha whisked over milk with whipped Madagascar vanilla cold foam.",
        price: 7,
        tags: ["GF", "NF"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856928/hvzdv5a5egxeryl5on20.jpg",
        sizes: [
          { label: "12 oz Iced Cloud", price: 7 },
          { label: "16 oz Large", price: 8 },
          { label: "Oat Milk Plant-Based", price: 8 }
        ]
      },
      {
        id: "drink-lavender",
        categoryLabel: "Coffee & Botanical Teas",
        name: "Honey Lavender Cortado",
        desc: "Velvety espresso balanced with culinary lavender blossom infusion and wildflower honey.",
        price: 6,
        tags: ["GF", "NF"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856926/zy9pavgcvcslcwrx3ape.jpg",
        sizes: [
          { label: "6 oz Classic Cortado", price: 6 },
          { label: "12 oz Latte Style", price: 7 }
        ]
      },
      {
        id: "drink-earl-grey",
        categoryLabel: "Coffee & Botanical Teas",
        name: "Blue-Flower Earl Grey Tea",
        desc: "Loose-leaf bergamot black tea dotted with cornflower petals, served with lemon & honey.",
        price: 6,
        tags: ["GF", "V", "NF"],
        image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856928/hvzdv5a5egxeryl5on20.jpg",
        sizes: [
          { label: "Pot for One", price: 6 },
          { label: "Tea Tin (50g Loose Leaf)", price: 18 }
        ]
      }
    ]
  };

  // Curated 16-item 4x4 showcase (one unique bespoke photo per tile!)
  const ALL_MENU_16 = [
    PATISSERIE_MENU.slices[0],   // Strawberry Rose Champagne
    PATISSERIE_MENU.slices[1],   // Sicilian Pistachio & Raspberry
    PATISSERIE_MENU.slices[2],   // Honey Lemon Elderflower
    PATISSERIE_MENU.slices[3],   // Earl Grey & Lavender Berry
    PATISSERIE_MENU.slices[4],   // White Chocolate Praline
    PATISSERIE_MENU.slices[5],   // Vanilla Bean Mille-Feuille
    PATISSERIE_MENU.slices[6],   // Rose Macaron Celebration
    PATISSERIE_MENU.slices[7],   // Pressed Flower Botanical
    PATISSERIE_MENU.pastries[0], // Pistachio Rose Croissant
    PATISSERIE_MENU.pastries[1], // Cardamom & Berry Platter
    PATISSERIE_MENU.pastries[3], // Atelier Morning Pipe Box
    PATISSERIE_MENU.cupcakes[0], // Pastel Cupcake Quartet
    PATISSERIE_MENU.cupcakes[1], // Pastel Macaron Ribbon Box
    PATISSERIE_MENU.seasonal[0], // Ivory Velvet Winter Yule Log
    PATISSERIE_MENU.drinks[0],   // Rose Cardamom Oat Latte
    PATISSERIE_MENU.drinks[1]    // Ceremonial Uji Matcha Cloud
  ];

  /* ------------------------------------------------------------------------
     Multi-Tenant Backend & Local Fallback Bridge
     When served over HTTP/HTTPS (so the browser sends the Origin header),
     automatically syncs with multi-tenet-backend just like Secure-Vista.
     Falls back cleanly to localStorage if opened via file:// or offline.
     ------------------------------------------------------------------------ */
  const DEMO_CLIENT_ID = Number(window.CLIENT_DATA?.id ?? 0);
  const CLIENT_BRAND_NAME = window.CLIENT_DATA?.businessName || "Crème & Crumb";
  const STORE_API_BASE = `/api/demo-cake/${DEMO_CLIENT_ID}`;
  const CAN_USE_REMOTE = location.protocol === "http:" || location.protocol === "https:";
  let _remoteMenuCache = null;
  let _remoteMenuLoaded = false;
  let _remoteCategoriesCache = null;
  let _storeBusiness = null;
  let _storeSettings = {
    catering: null,
    customCake: null,
    faqs: null,
    socials: null,
    cakeBox: null
  };

  const DEFAULT_SEASONAL_CAKES = [
    {
      id: "slice-strawberry",
      name: "Strawberry Rose Champagne",
      desc: "Velvety vanilla chiffon soaked in rosé syrup, wild strawberry compote, and whipped mascarpone buttercream.",
      price: 10,
      wholePrice: 68,
      tags: ["GF", "NF"],
      image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856920/zdrfijovko67qb6a0lks.jpg",
      seasonalCake: true,
      seasonalType: "floral",
      servings: "Serves 8–10",
      badgeText: "Bestseller",
      sizes: CAKES.strawberry.sizes
    },
    {
      id: "slice-pistachio",
      name: "Sicilian Pistachio & Raspberry",
      desc: "Roasted Bronte pistachio sponge layered with tart raspberry jam, pale sage pistachio cream, and rose petals.",
      price: 11,
      wholePrice: 74,
      tags: ["GF"],
      image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856919/fg8fwhxdm6iyiqyb9taw.jpg",
      seasonalCake: true,
      seasonalType: "nutty",
      servings: "Serves 8–10",
      badgeText: "Chef's Pick",
      sizes: CAKES.pistachio.sizes
    },
    {
      id: "slice-lemon",
      name: "Honey Lemon Elderflower",
      desc: "Amalfi lemon curd folded between elderflower-brushed sponge, finished in whipped wildflower honey frosting.",
      price: 9,
      wholePrice: 64,
      tags: ["GF", "NF", "V"],
      image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856918/fsvluxdb3xl2td0tf5uu.jpg",
      seasonalCake: true,
      seasonalType: "floral",
      servings: "Serves 8–10",
      badgeText: "Bright & Zesty",
      sizes: CAKES.lemon.sizes
    },
    {
      id: "slice-lavender",
      name: "Earl Grey & Lavender Berry",
      desc: "Bergamot tea-infused layers paired with crushed blackberry compote and whisper-light lilac vanilla bean cream.",
      price: 10,
      wholePrice: 70,
      tags: ["NF", "V"],
      image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856917/zstxglih2wdxrg4qdbzz.jpg",
      seasonalCake: true,
      seasonalType: "floral",
      servings: "Serves 8–10",
      badgeText: "Seasonal",
      sizes: CAKES.lavender.sizes
    },
    {
      id: "slice-chocolate",
      name: "White Chocolate Praline",
      desc: "Caramelized Piedmont hazelnut crunch tucked inside toasted almond sponge with ivory Valrhona ganache drip.",
      price: 12,
      wholePrice: 76,
      tags: ["GF"],
      image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856917/gaikto0vdjlsfgh8taeg.jpg",
      seasonalCake: true,
      seasonalType: "nutty",
      servings: "Serves 10–12",
      badgeText: "Indulgent",
      sizes: CAKES.chocolate.sizes
    },
    {
      id: "slice-botanical",
      name: "Botanical Garden Tiered",
      desc: "Our signature pressed-flower multi-tier centerpiece tailored in your chosen pastel palette and seasonal fillings.",
      price: 13,
      wholePrice: 220,
      tags: ["GF", "NF", "V"],
      image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856921/imesy7vxphwq2j6zgrlh.jpg",
      seasonalCake: true,
      seasonalType: "celebration",
      servings: "Serves 35–45",
      badgeText: "Three-Tier",
      sizes: CAKES.wedding.sizes
    }
  ];

  // Clean up any legacy localStorage menu/business keys from earlier local preview mode
  try {
    ["cc_store_orders_v1", "cc_store_menu_v1", "cc_store_business_v1", "cc_store_subscribers_v1", "cc_admin_api_mode"]
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore storage errors
  }

  async function recordStoreOrder(orderData) {
    const payload = {
      type: orderData.type || "Cake Box",
      customerName: orderData.customerName || "Online Guest",
      email: orderData.email || "",
      phone: orderData.phone || "",
      eventDate: orderData.eventDate || new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
      total: Number(orderData.total) || 0,
      items: (orderData.items || []).map((i) => ({
        menuItemId: typeof i.id === "number" ? i.id : (Number.isInteger(Number(i.id)) ? Number(i.id) : null),
        name: i.name,
        sizeLabel: i.sizeLabel || "Standard",
        qty: i.qty || 1,
        price: Number(i.price) || 0
      })),
      notes: orderData.notes || ""
    };

    if (!CAN_USE_REMOTE) {
      throw new Error("Open the storefront over HTTP(S) to place live orders.");
    }

    const res = await fetch(STORE_API_BASE + "/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      let msg = `Order submission failed (${res.status})`;
      try {
        const err = await res.json();
        if (err?.message) msg = err.message;
      } catch { /* ignore */ }
      throw new Error(msg);
    }
    const saved = await res.json().catch(() => null);
    return saved?.orderCode || saved?.id || "CONFIRMED";
  }

  async function recordSubscriber(email) {
    if (!email || !CAN_USE_REMOTE) return;
    await fetch(STORE_API_BASE + "/subscribers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });
  }

  function getLiveMenuSource() {
    if (_remoteMenuLoaded && Array.isArray(_remoteMenuCache)) {
      return _remoteMenuCache;
    }
    return null;
  }

  function itemMatchesDietary(item, dietaryCode) {
    if (!dietaryCode || dietaryCode === "all") return true;
    const normalized = (item.tags || []).map((t) => String(t).trim().toLowerCase());
    return normalized.includes(dietaryCode.toLowerCase());
  }

  function getMenuItems(categoryKey, dietaryCode = "all") {
    const source = getLiveMenuSource();
    let list;
    if (Array.isArray(source)) {
      const visible = source.filter((m) => m.available !== false);
      if (categoryKey === "all") {
        if (dietaryCode && dietaryCode !== "all") {
          const matching = visible.filter((m) => itemMatchesDietary(m, dietaryCode));
          const featured = matching.filter((m) => m.featuredIn4x4);
          list = featured.length ? featured : matching;
        } else {
          const featured = visible.filter((m) => m.featuredIn4x4);
          list = featured.length ? featured : visible;
        }
      } else {
        list = visible.filter((m) => m.category === categoryKey);
      }
    } else if (categoryKey === "all") {
      if (dietaryCode && dietaryCode !== "all") {
        const allFallback = Object.values(PATISSERIE_MENU).flat();
        list = allFallback.filter((m) => itemMatchesDietary(m, dietaryCode)).slice(0, 16);
      } else {
        list = ALL_MENU_16;
      }
    } else {
      list = PATISSERIE_MENU[categoryKey] || [];
    }
    return list.filter((m) => itemMatchesDietary(m, dietaryCode));
  }

  function getSeasonalCakeItems() {
    const source = getLiveMenuSource();
    if (Array.isArray(source)) {
      return source.filter((m) => m.available !== false && Boolean(m.seasonalCake));
    }
    return DEFAULT_SEASONAL_CAKES;
  }

  function applyBusinessObject(biz) {
    if (!biz) return;
    _storeBusiness = biz;

    const promoBarEl = document.getElementById("promoBar");
    const promoTextEl = document.getElementById("storePromoText");
    if (promoBarEl && biz.promoEnabled === false) {
      promoBarEl.classList.add("is-dismissed");
    } else if (promoBarEl && biz.promoEnabled === true) {
      promoBarEl.classList.remove("is-dismissed");
    }
    if (promoTextEl && biz.promoText) {
      promoTextEl.textContent = biz.promoText;
    }

    const aboutEl = document.getElementById("storeAboutText");
    if (aboutEl && biz.aboutSubtitle) aboutEl.textContent = biz.aboutSubtitle;

    const igEl = document.getElementById("storeInstagram");
    if (igEl && biz.instagram) {
      const cleanIg = String(biz.instagram).trim().replace(/^@/, "");
      igEl.textContent = `Instagram @${cleanIg}`;
      igEl.href = /^https?:\/\//i.test(biz.instagram) ? biz.instagram : `https://instagram.com/${cleanIg}`;
    }

    const phoneEl = document.getElementById("storePhone");
    if (phoneEl && biz.phone) {
      phoneEl.textContent = biz.phone;
      phoneEl.href = `tel:${biz.phone.replace(/[^\d+]/g, "")}`;
    }
    syncDeliveryCallButton();
    if (_storeSettings.socials) applySocialSettings(_storeSettings.socials);

    const addrEl = document.getElementById("storeAddress");
    if (addrEl && (biz.addressLine1 || biz.addressLine2)) {
      addrEl.innerHTML = `${biz.addressLine1 || ""}<br />${biz.addressLine2 || ""}`;
    }

    const hoursEl = document.getElementById("storeHours");
    if (hoursEl && (biz.weekdayHours || biz.weekendHours)) {
      hoursEl.innerHTML = [biz.weekdayHours, biz.weekendHours, biz.closedNote]
        .filter(Boolean)
        .join("<br />");
    }

    const footerMetaEl = document.getElementById("storeFooterMeta");
    if (footerMetaEl && biz.email) {
      footerMetaEl.textContent = `© 2026 ${biz.businessName || CLIENT_BRAND_NAME} · Accessibility Committed · Careers: ${biz.email}`;
    }

    const deliveryNoteEl = document.getElementById("storeDeliveryNote");
    if (deliveryNoteEl && biz.deliveryFee != null) {
      deliveryNoteEl.textContent = `Complimentary local studio pickup or $${biz.deliveryFee} chilled courier.`;
    }
  }

  function loadStorefrontFromBackend() {
    if (!CAN_USE_REMOTE) return;

    fetch(STORE_API_BASE + "/bootstrap")
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        if (!data) return;
        if (data.business) applyBusinessObject(data.business);

        if (data.settings) {
          _storeSettings.catering = data.settings.catering || null;
          _storeSettings.customCake = data.settings.customCake || null;
          _storeSettings.faqs = data.settings.faqs || null;
          _storeSettings.socials = data.settings.socials || null;
          _storeSettings.cakeBox = data.settings.cakeBox || null;

          if (_storeSettings.catering) applyCateringSettings(_storeSettings.catering);
          if (_storeSettings.customCake) applyCustomCakeSettings(_storeSettings.customCake);
          if (_storeSettings.faqs) applyFaqSettings(_storeSettings.faqs);
          if (_storeSettings.socials) applySocialSettings(_storeSettings.socials);
          if (_storeSettings.cakeBox) applyCakeBoxSettings(_storeSettings.cakeBox);
        }

        if (Array.isArray(data.reviews) && data.reviews.length > 0) {
          renderStoreReviews(data.reviews);
        }

        if (Array.isArray(data.categories) && data.categories.length > 0) {
          _remoteCategoriesCache = data.categories;
          renderMenuTabs();
        }

        if (Array.isArray(data.menu) && data.menu.length > 0) {
          _remoteMenuLoaded = true;
          _remoteMenuCache = data.menu;
          renderSeasonalCakes();
          renderPatisserieMenu(activeMenuCat);
        }
      })
      .catch((err) => {
        console.warn(`[Bakery Demo] Bootstrap load failed: ${err.message}`);
      });
  }

  /* ------------------------------------------------------------------------
     2. Toast Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     3. Promo Bar Dismissal & Jump-to-Seasonal Menu
     ------------------------------------------------------------------------ */
  const promoBar = document.getElementById("promoBar");
  const closePromoBtn = document.getElementById("closePromoBtn");

  closePromoBtn?.addEventListener("click", () => {
    promoBar?.classList.add("is-dismissed");
  });

  /* ------------------------------------------------------------------------
     4. Scroll Effects: Progress Bar, Sticky Header, Parallax, Active Steps
     ------------------------------------------------------------------------ */
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scrollProgress = document.getElementById("scrollProgress");
  const siteHeader = document.getElementById("siteHeader");
  const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));
  const craftSteps = Array.from(document.querySelectorAll(".craft-step"));
  const navLinks = Array.from(document.querySelectorAll(".desktop-nav .nav-link"));
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  let ticking = false;

  function updateOnScroll() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;

    if (scrollProgress) {
      scrollProgress.style.transform = `scaleX(${progress.toFixed(4)})`;
    }

    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", scrollY > 36);
    }

    if (!prefersReducedMotion) {
      const vh = window.innerHeight;
      const damp = window.innerWidth < 768 ? 0.45 : 1;

      parallaxEls.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax || "0") * damp;
        const rect = el.getBoundingClientRect();
        if (rect.bottom > -250 && rect.top < vh + 250) {
          const offsetFromCenter = rect.top + rect.height / 2 - vh / 2;
          const shift = Math.max(Math.min(offsetFromCenter * speed, 52), -52);
          el.style.setProperty("--py", `${shift.toFixed(1)}px`);
        }
      });
    }

    if (craftSteps.length) {
      const targetLine = window.innerHeight * 0.48;
      let closestStep = craftSteps[0];
      let minDist = Infinity;

      craftSteps.forEach((step) => {
        const rect = step.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const dist = Math.abs(center - targetLine);
        if (dist < minDist) {
          minDist = dist;
          closestStep = step;
        }
      });

      craftSteps.forEach((step) => {
        step.classList.toggle("is-active", step === closestStep);
      });
    }

    const probeY = scrollY + 180;
    let activeId = "";
    const uniqueSections = [];
    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      if (!href || !href.startsWith("#")) return;
      const sec = document.querySelector(href);
      if (sec && !sec.hidden && !uniqueSections.includes(sec)) {
        uniqueSections.push(sec);
      }
    });
    uniqueSections.forEach((sec) => {
      if (sec.offsetTop <= probeY) {
        activeId = `#${sec.id}`;
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === activeId);
    });

    ticking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateOnScroll);
        ticking = true;
      }
    },
    { passive: true }
  );

  updateOnScroll();

  /* ------------------------------------------------------------------------
     5. IntersectionObserver: Staggered Reveals & Stat Counters
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll(".reveal");

  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  const counterEls = document.querySelectorAll("[data-counter]");

  function animateCounter(el) {
    const target = parseInt(el.dataset.counter || "0", 10);
    const suffix = el.dataset.suffix || "";
    const duration = 1250;
    const start = performance.now();

    function step(now) {
      const elapsed = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const current = Math.round(target * eased);
      el.textContent = `${current.toLocaleString()}${suffix}`;
      if (elapsed < 1) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const counterObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counterEls.forEach((el) => counterObserver.observe(el));
  } else {
    counterEls.forEach((el) => {
      const target = parseInt(el.dataset.counter || "0", 10);
      el.textContent = `${target.toLocaleString()}${el.dataset.suffix || ""}`;
    });
  }

  /* ------------------------------------------------------------------------
     6. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const mobileBackdrop = document.getElementById("mobileBackdrop");
  const closeMobileMenu = document.getElementById("closeMobileMenu");
  const mobileLinks = document.querySelectorAll(".mobile-link");

  function setMobileMenu(open) {
    mobileDrawer.classList.toggle("open", open);
    mobileBackdrop.classList.toggle("open", open);
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    menuToggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("no-scroll", open);
  }

  menuToggle?.addEventListener("click", () => setMobileMenu(true));
  closeMobileMenu?.addEventListener("click", () => setMobileMenu(false));
  mobileBackdrop?.addEventListener("click", () => setMobileMenu(false));
  mobileLinks.forEach((link) => link.addEventListener("click", () => setMobileMenu(false)));

  /* ------------------------------------------------------------------------
     7. Signature Seasonal Collection (Dynamic + Optional Visibility + Filters)
     ------------------------------------------------------------------------ */
  const collectionSection = document.getElementById("collection");
  const cakeGrid = document.getElementById("cakeGrid");
  const cakesNavLinks = document.querySelectorAll('[data-cakes-nav="true"]');
  const filterTabs = document.querySelectorAll("#collection .filter-tab");
  const dietaryPills = document.querySelectorAll("#collection .dietary-pill");
  const emptyFilterState = document.getElementById("emptyFilterState");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");

  let activeCategory = "all";
  let activeDietary = "all";
  let renderedSeasonalCakes = [];

  const SEASONAL_TYPE_LABELS = {
    floral: "Floral & Fruit",
    nutty: "Nutty & Rich",
    celebration: "Celebration"
  };

  const SEASONAL_TINTS = [
    "var(--pastel-rose)",
    "var(--pastel-sage)",
    "var(--pastel-butter)",
    "var(--pastel-lavender)",
    "var(--pastel-peach)",
    "var(--pastel-blush)"
  ];

  function escapeStoreHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getSeasonalDisplayPrice(item) {
    if (item.wholePrice != null && Number(item.wholePrice) > 0) {
      return Number(item.wholePrice);
    }
    return Number(item.price) || 0;
  }

  function formatSeasonalCakeForModal(item) {
    const typeKey = (item.seasonalType || "floral").toLowerCase();
    const typeLabel = SEASONAL_TYPE_LABELS[typeKey] || "Seasonal Cake";
    const tagMap = { GF: "GF Option", NF: "Nut-Free", V: "Vegan Option" };
    const notes = (item.tags || []).map((t) => tagMap[String(t).toUpperCase()] || t);
    if (item.servings) notes.unshift(item.servings);
    const sizes =
      Array.isArray(item.sizes) && item.sizes.length
        ? item.sizes
        : [{ label: item.servings || '6" Whole Cake', price: getSeasonalDisplayPrice(item) }];
    return {
      id: item.id,
      name: item.name,
      tag: item.badgeText ? `${item.badgeText} · ${typeLabel}` : `Seasonal · ${typeLabel}`,
      image: item.image || "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856920/zdrfijovko67qb6a0lks.jpg",
      desc: item.desc || "",
      notes: notes.length ? notes : ["Baked Fresh Daily", "Seasonal Edition"],
      sizes
    };
  }

  function renderSeasonalDietaryBadges(tags) {
    const upper = (tags || []).map((t) => String(t).toUpperCase());
    const pills = [];
    if (upper.includes("GF")) {
      pills.push('<span class="diet-badge diet-gf" title="Gluten-Free option available">GF Option</span>');
    }
    if (upper.includes("NF")) {
      pills.push('<span class="diet-badge diet-nf" title="Made without tree nuts or peanuts">Nut-Free</span>');
    }
    if (upper.includes("V")) {
      pills.push('<span class="diet-badge diet-v" title="Vegan option available">Vegan Option</span>');
    }
    return pills.join("");
  }

  function syncSeasonalSectionVisibility(hasSeasonal) {
    if (collectionSection) {
      collectionSection.hidden = !hasSeasonal;
    }
    const targetHref = hasSeasonal ? "#collection" : "#full-menu";
    cakesNavLinks.forEach((link) => {
      link.setAttribute("href", targetHref);
    });
    updateOnScroll();
  }

  function renderSeasonalCakes() {
    renderedSeasonalCakes = getSeasonalCakeItems();
    const hasSeasonal = renderedSeasonalCakes.length > 0;
    syncSeasonalSectionVisibility(hasSeasonal);

    if (!cakeGrid) return;
    if (!hasSeasonal) {
      cakeGrid.innerHTML = "";
      if (emptyFilterState) emptyFilterState.hidden = true;
      return;
    }

    cakeGrid.innerHTML = renderedSeasonalCakes
      .map((item, idx) => {
        const typeKey = ["floral", "nutty", "celebration"].includes(String(item.seasonalType || "").toLowerCase())
          ? String(item.seasonalType).toLowerCase()
          : "floral";
        const typeLabel = SEASONAL_TYPE_LABELS[typeKey];
        const dietaryAttr = (item.tags || []).map((t) => String(t).toLowerCase()).join(" ");
        const tint = SEASONAL_TINTS[idx % SEASONAL_TINTS.length];
        const displayPrice = getSeasonalDisplayPrice(item);
        const servingsText = item.servings || "Serves 8–10";
        const badgeHtml = item.badgeText
          ? `<span class="cake-tag">${escapeStoreHtml(item.badgeText)}</span>`
          : `<span class="cake-tag">Seasonal</span>`;
        const badgesMarkup = renderSeasonalDietaryBadges(item.tags);

        return `
          <article class="cake-card reveal is-visible" data-reveal="up" data-category="${typeKey}"
            data-dietary="${escapeStoreHtml(dietaryAttr)}" data-seasonal-idx="${idx}"
            style="--card-tint: ${tint}; --delay: ${(idx % 3) * 80}ms">
            <div class="cake-media">
              <img src="${escapeStoreHtml(item.image || "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856920/zdrfijovko67qb6a0lks.jpg")}" alt="${escapeStoreHtml(item.name)}" loading="lazy" />
              ${badgeHtml}
              <button class="quick-view-btn" type="button" data-open-seasonal="${idx}">Quick View</button>
            </div>
            <div class="cake-body">
              <div class="cake-meta">
                <span>${escapeStoreHtml(typeLabel)}</span>
                <span>${escapeStoreHtml(servingsText)}</span>
              </div>
              <h3 class="cake-name">${escapeStoreHtml(item.name)}</h3>
              <p class="cake-desc">${escapeStoreHtml(item.desc || "")}</p>
              ${badgesMarkup ? `<div class="dietary-tags">${badgesMarkup}</div>` : ""}
              <div class="cake-foot">
                <span class="cake-price">$${displayPrice}</span>
                <button class="btn btn-soft btn-sm add-direct-btn" type="button" data-add-seasonal="${idx}">Add to Box</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    applyCollectionFilters();
  }

  function applyCollectionFilters() {
    if (!cakeGrid) return;
    const cards = cakeGrid.querySelectorAll(".cake-card");
    let visibleCount = 0;

    cards.forEach((card) => {
      const catMatch = activeCategory === "all" || card.dataset.category === activeCategory;
      const cardDietary = (card.dataset.dietary || "").split(" ").filter(Boolean);
      const dietMatch = activeDietary === "all" || cardDietary.includes(activeDietary);
      const show = catMatch && dietMatch;

      card.classList.toggle("is-hidden", !show);
      if (show) {
        card.classList.add("is-visible");
        visibleCount += 1;
      }
    });

    if (emptyFilterState) {
      emptyFilterState.hidden = renderedSeasonalCakes.length === 0 || visibleCount > 0;
    }
  }

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeCategory = tab.dataset.filter || "all";
      filterTabs.forEach((t) => {
        const isActive = t === tab;
        t.classList.toggle("active", isActive);
        t.setAttribute("aria-selected", String(isActive));
      });
      applyCollectionFilters();
    });
  });

  dietaryPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      activeDietary = pill.dataset.dietary || "all";
      dietaryPills.forEach((p) => {
        const isActive = p === pill;
        p.classList.toggle("active", isActive);
        p.setAttribute("aria-pressed", String(isActive));
      });
      applyCollectionFilters();
    });
  });

  resetFiltersBtn?.addEventListener("click", () => {
    activeCategory = "all";
    activeDietary = "all";
    filterTabs.forEach((t) => {
      const isAll = t.dataset.filter === "all";
      t.classList.toggle("active", isAll);
      t.setAttribute("aria-selected", String(isAll));
    });
    dietaryPills.forEach((p) => {
      const isAll = p.dataset.dietary === "all";
      p.classList.toggle("active", isAll);
      p.setAttribute("aria-pressed", String(isAll));
    });
    applyCollectionFilters();
  });

  /* ------------------------------------------------------------------------
     8. Cake Box (Cart) State & Slide-Over Drawer
     ------------------------------------------------------------------------ */
  const STORAGE_KEY = "creme_crumb_cake_box_v1";
  let cart = [];

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) cart = JSON.parse(saved);
  } catch {
    cart = [];
  }

  const cartCountEl = document.getElementById("cartCount");
  const cartDrawer = document.getElementById("cartDrawer");
  const cartBackdrop = document.getElementById("cartBackdrop");
  const cartItemsEl = document.getElementById("cartItems");
  const cartSubtotalEl = document.getElementById("cartSubtotal");
  const openCartBtn = document.getElementById("openCartBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const checkoutBtn = document.getElementById("checkoutBtn");

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors in private browsing
    }
  }

  function computeCartPricing() {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const cb = _storeSettings.cakeBox || {};

    let discount = 0;
    let discountLabel = cb.discountLabel || "Special Offer";
    let offerStatus = "";
    let offerUnlocked = false;

    if (cb.discountEnabled && Number(cb.discountValue) > 0) {
      const val = Number(cb.discountValue);
      const min = Number(cb.minItems) || 1;
      if (cb.discountType === "buy_x_get_percent") {
        if (totalItems >= min) {
          discount = Math.round(subtotal * (val / 100) * 100) / 100;
          offerUnlocked = true;
          offerStatus = `✓ ${discountLabel} applied (−$${discount.toFixed(discount % 1 ? 2 : 0)})`;
        } else {
          const need = Math.max(1, min - totalItems);
          offerStatus = `✦ ${discountLabel} — add ${need} more item${need === 1 ? "" : "s"} to unlock!`;
        }
      } else if (cb.discountType === "percent") {
        if (totalItems >= min && totalItems > 0) {
          discount = Math.round(subtotal * (val / 100) * 100) / 100;
          offerUnlocked = true;
          offerStatus = `✓ ${discountLabel} (${val}% off) applied`;
        } else if (totalItems > 0) {
          offerStatus = `✦ ${discountLabel} — add ${min - totalItems} more item(s) to unlock`;
        } else {
          offerStatus = `✦ ${discountLabel} (${val}% off)`;
        }
      } else if (cb.discountType === "flat") {
        if (subtotal >= min && subtotal > 0) {
          discount = Math.min(subtotal, val);
          offerUnlocked = true;
          offerStatus = `✓ ${discountLabel} (−$${discount}) applied`;
        } else {
          const diff = Math.max(1, Math.ceil(min - subtotal));
          offerStatus = `✦ ${discountLabel} — add $${diff} more to unlock $${val} off!`;
        }
      }
    }

    const afterDiscount = Math.max(0, subtotal - discount);
    const taxRate = Number(cb.taxPercent) || 0;
    const tax = taxRate > 0 ? Math.round(afterDiscount * (taxRate / 100) * 100) / 100 : 0;
    const total = Math.round((afterDiscount + tax) * 100) / 100;

    return { totalItems, subtotal, discount, discountLabel, offerStatus, offerUnlocked, taxRate, tax, total };
  }

  function formatMoney(val) {
    const num = Number(val) || 0;
    return `$${num % 1 === 0 ? num : num.toFixed(2)}`;
  }

  let activeOrderMode = "takeaway";

  function syncDeliveryCallButton() {
    const phone = _storeBusiness?.phone || document.getElementById("storePhone")?.textContent?.trim() || "(212) 555-0194";
    const callBtn = document.getElementById("deliveryCallBtn");
    if (callBtn) {
      callBtn.href = `tel:${phone.replace(/[^\d+]/g, "")}`;
      callBtn.textContent = `📞 Call ${phone}`;
    }
  }

  function setOrderMode(mode) {
    const allowDelivery = _storeSettings.cakeBox?.homeDeliveryEnabled !== false;
    activeOrderMode = allowDelivery && mode === "delivery" ? "delivery" : "takeaway";
    document.querySelectorAll("#orderModeTabs .order-mode-tab").forEach((btn) => {
      const isAct = btn.dataset.orderMode === activeOrderMode;
      btn.classList.toggle("active", isAct);
      btn.setAttribute("aria-selected", String(isAct));
    });
    const takeawayBox = document.getElementById("takeawayCheckoutBox");
    const deliveryBox = document.getElementById("deliveryCallBox");
    if (takeawayBox) takeawayBox.hidden = activeOrderMode !== "takeaway";
    if (deliveryBox) deliveryBox.hidden = activeOrderMode !== "delivery";
  }

  document.getElementById("orderModeTabs")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".order-mode-tab");
    if (!btn) return;
    setOrderMode(btn.dataset.orderMode);
  });

  function applyCakeBoxSettings(cb) {
    if (!cb) return;
    const subEl = document.getElementById("cartHeaderSub");
    if (subEl && cb.subtitle) subEl.textContent = cb.subtitle;

    const tabsEl = document.getElementById("orderModeTabs");
    const allowDelivery = cb.homeDeliveryEnabled !== false;
    if (tabsEl) tabsEl.hidden = !allowDelivery;
    const msgEl = document.getElementById("deliveryCallMessage");
    if (msgEl && cb.homeDeliveryMessage) msgEl.textContent = cb.homeDeliveryMessage;
    syncDeliveryCallButton();
    if (!allowDelivery) setOrderMode("takeaway");

    const perkEl = document.getElementById("cartComplimentaryBanner");
    if (perkEl) {
      if (cb.complimentaryEnabled && cb.complimentaryText) {
        perkEl.textContent = `✿ Included Free: ${cb.complimentaryText}`;
        perkEl.hidden = false;
      } else {
        perkEl.hidden = true;
      }
    }
    renderCart();
  }

  function renderCart() {
    const pricing = computeCartPricing();

    if (cartCountEl) {
      cartCountEl.textContent = String(pricing.totalItems);
    }

    if (cartSubtotalEl) {
      cartSubtotalEl.textContent = formatMoney(pricing.subtotal);
    }

    const offerEl = document.getElementById("cartOfferBanner");
    if (offerEl) {
      if (pricing.offerStatus) {
        offerEl.textContent = pricing.offerStatus;
        offerEl.classList.toggle("is-unlocked", pricing.offerUnlocked);
        offerEl.hidden = false;
      } else {
        offerEl.hidden = true;
      }
    }

    const discRow = document.getElementById("cartDiscountRow");
    if (discRow) {
      discRow.hidden = pricing.discount <= 0;
      const lbl = document.getElementById("cartDiscountLabel");
      const amt = document.getElementById("cartDiscountAmount");
      if (lbl) lbl.textContent = pricing.discountLabel;
      if (amt) amt.textContent = `−${formatMoney(pricing.discount)}`;
    }

    const taxRow = document.getElementById("cartTaxRow");
    if (taxRow) {
      taxRow.hidden = pricing.tax <= 0;
      const lbl = document.getElementById("cartTaxLabel");
      const amt = document.getElementById("cartTaxAmount");
      if (lbl) lbl.textContent = `Tax (${pricing.taxRate}%)`;
      if (amt) amt.textContent = formatMoney(pricing.tax);
    }

    const totalRow = document.getElementById("cartTotalRow");
    if (totalRow) {
      const showFinalTotal = pricing.discount > 0 || pricing.tax > 0;
      totalRow.hidden = !showFinalTotal;
      const totalEl = document.getElementById("cartTotal");
      if (totalEl) totalEl.textContent = formatMoney(pricing.total);
    }

    if (!cartItemsEl) return;

    if (cart.length === 0) {
      cartItemsEl.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon">✿</div>
          <strong>Your cake box is empty</strong>
          <p>Explore our morning bakes, seasonal cakes, or daily menu to fill your ribbon box.</p>
        </div>
      `;
      if (checkoutBtn) checkoutBtn.disabled = true;
      return;
    }

    if (checkoutBtn) checkoutBtn.disabled = false;

    cartItemsEl.innerHTML = cart
      .map(
        (item, idx) => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" />
          <div>
            <h4 class="cart-item-title">${item.name}</h4>
            <div class="cart-item-meta">
              ${item.sizeLabel}${item.note ? ` · "${item.note}"` : ""}
            </div>
            <div class="cart-item-controls">
              <div class="qty-pill">
                <button type="button" data-qty-delta="-1" data-idx="${idx}" aria-label="Decrease quantity">−</button>
                <span>${item.qty}</span>
                <button type="button" data-qty-delta="1" data-idx="${idx}" aria-label="Increase quantity">+</button>
              </div>
              <strong>$${item.price * item.qty}</strong>
            </div>
          </div>
        </div>
      `
      )
      .join("");
  }

  function addItemToCart({ id, name, image, sizeLabel, price, note = "" }) {
    const cleanNote = note.trim();
    const existing = cart.find(
      (item) => item.id === id && item.sizeLabel === sizeLabel && item.note === cleanNote
    );

    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id, name, image, sizeLabel, price, note: cleanNote, qty: 1 });
    }

    saveCart();
    renderCart();

    if (cartCountEl) {
      cartCountEl.classList.remove("bump");
      void cartCountEl.offsetWidth;
      cartCountEl.classList.add("bump");
    }

    showToast(`Added ${name} to your Cake Box ✿`);
  }

  function addToCart(cakeId, sizeIndex = 0, note = "") {
    const cake = CAKES[cakeId];
    if (!cake) return;
    const size = cake.sizes[sizeIndex] || cake.sizes[0];
    addItemToCart({
      id: cake.id,
      name: cake.name,
      image: cake.image,
      sizeLabel: size.label,
      price: size.price,
      note
    });
  }

  function setCartDrawer(open) {
    cartDrawer.classList.toggle("open", open);
    cartBackdrop.classList.toggle("open", open);
    cartDrawer.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("no-scroll", open);
  }

  openCartBtn?.addEventListener("click", () => setCartDrawer(true));
  closeCartBtn?.addEventListener("click", () => setCartDrawer(false));
  cartBackdrop?.addEventListener("click", () => setCartDrawer(false));

  cartItemsEl?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-qty-delta]");
    if (!btn) return;
    const idx = parseInt(btn.dataset.idx, 10);
    const delta = parseInt(btn.dataset.qtyDelta, 10);
    if (!cart[idx]) return;

    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) {
      cart.splice(idx, 1);
    }
    saveCart();
    renderCart();
  });

  /* ── Takeaway Downloadable Receipt Modal & PNG Generator ── */
  const receiptModal = document.getElementById("receiptModal");
  const receiptModalBackdrop = document.getElementById("receiptModalBackdrop");
  const closeReceiptModalBtn = document.getElementById("closeReceiptModal");
  const downloadReceiptPngBtn = document.getElementById("downloadReceiptPngBtn");
  const printReceiptBtn = document.getElementById("printReceiptBtn");
  let _lastReceiptData = null;

  function setReceiptModal(open) {
    receiptModal?.classList.toggle("open", open);
    receiptModalBackdrop?.classList.toggle("open", open);
    receiptModal?.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("no-scroll", open);
  }

  closeReceiptModalBtn?.addEventListener("click", () => setReceiptModal(false));
  receiptModalBackdrop?.addEventListener("click", () => setReceiptModal(false));

  function openTakeawayReceipt(data) {
    _lastReceiptData = data;
    const shopAddr = [
      _storeBusiness?.addressLine1 || "214 Blossom Lane, Suite B",
      _storeBusiness?.addressLine2 || "Willowbrook District, NY 10012"
    ].filter(Boolean).join(" · ");
    const addrEl = document.getElementById("receiptShopAddress");
    if (addrEl) addrEl.textContent = shopAddr;

    const setR = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setR("receiptOrderCode", `#${data.orderCode}`);
    setR("receiptDateTime", data.dateTime);
    setR("receiptCustomerName", data.customerName);
    setR("receiptCustomerPhone", data.phone);

    const itemsEl = document.getElementById("receiptItemsList");
    if (itemsEl) {
      itemsEl.innerHTML = data.items
        .map(
          (i) => `
          <div class="receipt-item-row">
            <div>
              <span>${escapeStoreHtml(i.name)} × ${i.qty}</span>
              <small>${escapeStoreHtml(i.sizeLabel || "Standard")}${i.note ? ` · "${escapeStoreHtml(i.note)}"` : ""}</small>
            </div>
            <strong>${formatMoney(i.price * i.qty)}</strong>
          </div>`
        )
        .join("");
    }

    const totalsEl = document.getElementById("receiptTotalsBox");
    if (totalsEl) {
      const rows = [
        `<div class="receipt-tot-row"><span>Subtotal</span><strong>${formatMoney(data.pricing.subtotal)}</strong></div>`
      ];
      if (data.pricing.discount > 0) {
        rows.push(
          `<div class="receipt-tot-row is-discount"><span>${escapeStoreHtml(data.pricing.discountLabel)}</span><strong>−${formatMoney(data.pricing.discount)}</strong></div>`
        );
      }
      if (data.pricing.tax > 0) {
        rows.push(
          `<div class="receipt-tot-row"><span>Tax (${data.pricing.taxRate}%)</span><strong>${formatMoney(data.pricing.tax)}</strong></div>`
        );
      }
      rows.push(
        `<div class="receipt-tot-row is-final"><span>Total Due at Pickup</span><strong>${formatMoney(data.pricing.total)}</strong></div>`
      );
      totalsEl.innerHTML = rows.join("");
    }

    const perkEl = document.getElementById("receiptPerkNote");
    if (perkEl) {
      if (data.complimentary) {
        perkEl.textContent = `✿ Included Free: ${data.complimentary}`;
        perkEl.hidden = false;
      } else {
        perkEl.hidden = true;
      }
    }

    setReceiptModal(true);
  }

  function downloadReceiptAsPng(data) {
    if (!data) return;
    const scale = 2;
    const W = 540;
    const itemLines = data.items.length;
    const extraLines = (data.pricing.discount > 0 ? 1 : 0) + (data.pricing.tax > 0 ? 1 : 0) + (data.complimentary ? 1 : 0);
    const H = 430 + itemLines * 44 + extraLines * 28;

    const canvas = document.createElement("canvas");
    canvas.width = W * scale;
    canvas.height = H * scale;
    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);

    // Warm pastel receipt background & border
    ctx.fillStyle = "#fffdf9";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#e8c4ca";
    ctx.lineWidth = 3;
    ctx.strokeRect(16, 16, W - 32, H - 32);

    // Header
    ctx.fillStyle = "#b86b77";
    ctx.font = "700 11px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✦  TAKEAWAY PICKUP RECEIPT  ✦", W / 2, 54);

    ctx.fillStyle = "#342622";
    ctx.font = "600 28px Georgia, serif";
    ctx.fillText(_storeBusiness?.businessName || CLIENT_BRAND_NAME, W / 2, 88);

    ctx.fillStyle = "#6b5650";
    ctx.font = "500 12px 'Plus Jakarta Sans', sans-serif";
    const addr = [
      _storeBusiness?.addressLine1 || "214 Blossom Lane, Suite B",
      _storeBusiness?.addressLine2 || "Willowbrook District, NY 10012"
    ].filter(Boolean).join(" · ");
    ctx.fillText(addr, W / 2, 110);

    const drawDash = (y) => {
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = "rgba(52,38,34,0.18)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(38, y);
      ctx.lineTo(W - 38, y);
      ctx.stroke();
      ctx.restore();
    };

    drawDash(128);

    // Meta grid (Order Code, Date, Name, Phone)
    ctx.textAlign = "left";
    const drawMeta = (x, y, label, val) => {
      ctx.fillStyle = "#96817b";
      ctx.font = "700 10px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(label.toUpperCase(), x, y);
      ctx.fillStyle = "#342622";
      ctx.font = "700 14px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(val, x, y + 19);
    };
    drawMeta(40, 152, "Order Code", `#${data.orderCode}`);
    drawMeta(280, 152, "Booked On", data.dateTime);
    drawMeta(40, 198, "Customer Name", data.customerName);
    drawMeta(280, 198, "Phone Number", data.phone);

    drawDash(234);

    // Items
    let y = 262;
    data.items.forEach((item) => {
      ctx.textAlign = "left";
      ctx.fillStyle = "#342622";
      ctx.font = "600 14px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(`${item.name} × ${item.qty}`, 40, y);

      ctx.textAlign = "right";
      ctx.fillText(formatMoney(item.price * item.qty), W - 40, y);

      ctx.textAlign = "left";
      ctx.fillStyle = "#7a6660";
      ctx.font = "400 12px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(item.sizeLabel || "Standard", 40, y + 17);
      y += 44;
    });

    drawDash(y - 8);
    y += 18;

    const drawTot = (label, val, color = "#6b5650", bold = false, size = 13) => {
      ctx.textAlign = "left";
      ctx.fillStyle = color;
      ctx.font = `${bold ? "700" : "500"} ${size}px 'Plus Jakarta Sans', sans-serif`;
      ctx.fillText(label, 40, y);
      ctx.textAlign = "right";
      ctx.font = `700 ${size}px 'Plus Jakarta Sans', sans-serif`;
      ctx.fillText(val, W - 40, y);
      y += size + 12;
    };

    drawTot("Subtotal", formatMoney(data.pricing.subtotal));
    if (data.pricing.discount > 0) {
      drawTot(data.pricing.discountLabel, `-${formatMoney(data.pricing.discount)}`, "#1b7a48", true);
    }
    if (data.pricing.tax > 0) {
      drawTot(`Tax (${data.pricing.taxRate}%)`, formatMoney(data.pricing.tax));
    }
    y += 4;
    drawTot("Total Due at Pickup", formatMoney(data.pricing.total), "#342622", true, 17);

    if (data.complimentary) {
      y += 6;
      ctx.textAlign = "center";
      ctx.fillStyle = "#235c3b";
      ctx.font = "600 12px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(`✿ Included Free: ${data.complimentary}`, W / 2, y);
      y += 22;
    }

    ctx.textAlign = "center";
    ctx.fillStyle = "#96817b";
    ctx.font = "500 11px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Show this receipt at pickup to verify your name, order code & phone.", W / 2, H - 34);

    const a = document.createElement("a");
    a.download = `pickup-receipt-${data.orderCode}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
    showToast("Receipt downloaded! Show it at pickup ✿");
  }

  downloadReceiptPngBtn?.addEventListener("click", () => downloadReceiptAsPng(_lastReceiptData));
  printReceiptBtn?.addEventListener("click", () => {
    if (!_lastReceiptData) return;
    const cardHtml = document.getElementById("receiptCard")?.outerHTML || "";
    const w = window.open("", "_blank", "width=560,height=720");
    if (!w) { window.print(); return; }
    w.document.write(`<!DOCTYPE html><html><head><title>Receipt #${_lastReceiptData.orderCode}</title>
      <style>body{font-family:-apple-system,Segoe UI,sans-serif;padding:24px;color:#342622;background:#fff}
      .receipt-card{max-width:460px;margin:0 auto;border:1.5px dashed #d8aeb5;border-radius:16px;padding:22px}
      .receipt-head{text-align:center;border-bottom:1px dashed #ddd;padding-bottom:12px}
      .receipt-meta-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:12px 0;border-bottom:1px dashed #ddd}
      .receipt-meta-grid small{display:block;font-size:10px;text-transform:uppercase;color:#888}
      .receipt-items{padding:12px 0;border-bottom:1px dashed #ddd}
      .receipt-item-row,.receipt-tot-row{display:flex;justify-content:space-between;margin:6px 0;font-size:14px}
      .receipt-item-row small{display:block;font-size:12px;color:#777}
      .is-discount{color:#1b7a48;font-weight:700}.is-final{font-size:17px;font-weight:700;border-top:1px solid #ddd;padding-top:8px;margin-top:8px}
      .receipt-perk{margin-top:10px;padding:8px;background:#eef6ef;color:#235c3b;text-align:center;border-radius:8px;font-size:12px;font-weight:600}
      .receipt-verify-note{text-align:center;font-size:11px;color:#888;margin-top:14px}</style></head>
      <body>${cardHtml}<script>window.onload=()=>window.print();<\/script></body></html>`);
    w.document.close();
  });

  checkoutBtn?.addEventListener("click", async () => {
    if (cart.length === 0) return;
    const nameInput = document.getElementById("cartCustomerName");
    const phoneInput = document.getElementById("cartCustomerPhone");
    const customerName = nameInput?.value.trim() || "";
    const customerPhone = phoneInput?.value.trim() || "";

    if (!customerName) {
      showToast("Please enter your name so we can verify your pickup.");
      nameInput?.focus();
      return;
    }
    if (customerPhone.replace(/\D/g, "").length < 6) {
      showToast("Please enter a valid phone number for pickup verification.");
      phoneInput?.focus();
      return;
    }

    const pricing = computeCartPricing();
    const cartSnapshot = cart.map((i) => ({ ...i }));
    const noteParts = cart.map((i) => i.note).filter(Boolean);
    if (pricing.discount > 0) noteParts.push(`${pricing.discountLabel}: -${formatMoney(pricing.discount)}`);
    if (pricing.tax > 0) noteParts.push(`Tax (${pricing.taxRate}%): ${formatMoney(pricing.tax)}`);
    const compText = _storeSettings.cakeBox?.complimentaryEnabled && _storeSettings.cakeBox?.complimentaryText
      ? _storeSettings.cakeBox.complimentaryText
      : "";
    if (compText) noteParts.push(`Complimentary: ${compText}`);

    checkoutBtn.disabled = true;
    const origLabel = checkoutBtn.textContent;
    checkoutBtn.textContent = "Booking Takeaway…";

    try {
      const orderCode = await recordStoreOrder({
        type: "Takeaway",
        customerName,
        phone: customerPhone,
        total: Math.round(pricing.total),
        items: cartSnapshot.map((i) => ({ id: i.id, name: i.name, sizeLabel: i.sizeLabel, qty: i.qty, price: i.price })),
        notes: noteParts.join(" · ")
      });

      const dateTime = new Date().toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit"
      });

      cart = [];
      saveCart();
      renderCart();
      if (nameInput) nameInput.value = "";
      if (phoneInput) phoneInput.value = "";
      setCartDrawer(false);

      openTakeawayReceipt({
        orderCode,
        dateTime,
        customerName,
        phone: customerPhone,
        items: cartSnapshot,
        pricing,
        complimentary: compText
      });
    } catch (err) {
      showToast(err.message || "Could not submit order — please try again.");
    } finally {
      checkoutBtn.textContent = origLabel;
      checkoutBtn.disabled = cart.length === 0;
    }
  });

  cakeGrid?.addEventListener("click", (e) => {
    const addBtn = e.target.closest("[data-add-seasonal]");
    if (addBtn) {
      const idx = parseInt(addBtn.dataset.addSeasonal, 10);
      const item = renderedSeasonalCakes[idx];
      if (!item) return;
      const displayPrice = getSeasonalDisplayPrice(item);
      const matchingSize =
        (item.sizes || []).find((s) => Number(s.price) === displayPrice) ||
        (item.sizes && item.sizes[0]) || { label: item.servings || '6" Whole Cake', price: displayPrice };
      addItemToCart({
        id: item.id,
        name: item.name,
        image: item.image || "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856920/zdrfijovko67qb6a0lks.jpg",
        sizeLabel: matchingSize.label,
        price: Number(matchingSize.price) || displayPrice
      });
      return;
    }

    const viewBtn = e.target.closest("[data-open-seasonal]");
    if (viewBtn) {
      const idx = parseInt(viewBtn.dataset.openSeasonal, 10);
      const list = renderedSeasonalCakes.map(formatSeasonalCakeForModal);
      if (!list[idx]) return;
      openItemModal(list, idx);
    }
  });

  document.getElementById("addTastingBoxBtn")?.addEventListener("click", () => {
    addToCart("tasting", 0);
    setCartDrawer(true);
  });

  renderCart();
  renderSeasonalCakes();

  /* ------------------------------------------------------------------------
     9. Full Daily Patisserie & Café Menu Renderer (4x4 Visual Tile Grid)
     ------------------------------------------------------------------------ */
  const menuTabsBar = document.getElementById("menuTabsBar");
  const menuDietaryPills = document.querySelectorAll("#menuDietaryBar .dietary-pill");
  const menuItemsGrid = document.getElementById("menuItemsGrid");
  const emptyMenuFilterState = document.getElementById("emptyMenuFilterState");
  const resetMenuDietaryBtn = document.getElementById("resetMenuDietaryBtn");
  const printMenuBtn = document.getElementById("printMenuBtn");

  let activeMenuCat = "all";
  let activeMenuDietary = "all";

  function renderMenuTabs() {
    if (!menuTabsBar || !Array.isArray(_remoteCategoriesCache) || !_remoteCategoriesCache.length) return;
    if (
      activeMenuCat !== "all" &&
      !_remoteCategoriesCache.some((c) => c.slug === activeMenuCat)
    ) {
      activeMenuCat = "all";
    }
    const tabs = [
      { slug: "all", label: "All Menu (4×4)" },
      ..._remoteCategoriesCache.map((c) => ({ slug: c.slug, label: c.label }))
    ];
    menuTabsBar.innerHTML = tabs
      .map(
        (t) =>
          `<button type="button" class="menu-tab ${activeMenuCat === t.slug ? "active" : ""}" data-menu-cat="${escapeStoreHtml(t.slug)}" role="tab" aria-selected="${activeMenuCat === t.slug ? "true" : "false"}">${escapeStoreHtml(t.label)}</button>`
      )
      .join("");
    renderPatisserieMenu(activeMenuCat);
  }

  function badgeClass(tag) {
    if (tag === "GF") return "diet-gf";
    if (tag === "V") return "diet-v";
    if (tag === "NF") return "diet-nf";
    return "diet-info";
  }

  function formatMenuItemForModal(item) {
    const tagMap = { GF: "Gluten-Free", V: "Vegan", NF: "Nut-Free" };
    return {
      id: item.id,
      name: item.name,
      tag: item.categoryLabel || "Daily Patisserie Menu",
      image: item.image,
      desc: item.desc,
      notes: (item.tags || []).length
        ? item.tags.map((t) => tagMap[t] || t)
        : ["Baked Fresh Daily", "Small-Batch"],
      sizes: item.sizes && item.sizes.length
        ? item.sizes
        : [{ label: "Standard", price: item.price }]
    };
  }

  function renderPatisserieMenu(categoryKey) {
    activeMenuCat = categoryKey;
    const items = getMenuItems(categoryKey, activeMenuDietary);
    if (!menuItemsGrid) return;

    if (emptyMenuFilterState) {
      emptyMenuFilterState.hidden = items.length > 0;
    }

    menuItemsGrid.innerHTML = items
      .map(
        (item, idx) => `
        <button type="button" class="menu-tile" data-menu-idx="${idx}" aria-label="View details for ${escapeStoreHtml(item.name)}">
          <div class="menu-tile-media">
            <img src="${escapeStoreHtml(item.image)}" alt="${escapeStoreHtml(item.name)}" loading="lazy" />
            <div class="menu-tile-hover" aria-hidden="true">
              ${
                (item.tags || []).length
                  ? `<div class="menu-tile-badges">${item.tags
                      .map((tag) => `<span class="diet-badge ${badgeClass(tag)}">${escapeStoreHtml(tag)}</span>`)
                      .join("")}</div>`
                  : ""
              }
              <p class="menu-tile-desc">${escapeStoreHtml(item.desc)}</p>
              <div class="menu-tile-hover-foot">
                <span class="menu-tile-price">From $${item.price}</span>
                <span class="menu-tile-cta">View &amp; Order →</span>
              </div>
            </div>
          </div>
          <div class="menu-tile-footer">
            <h3 class="menu-tile-name">${escapeStoreHtml(item.name)}</h3>
          </div>
        </button>
      `
      )
      .join("");
  }

  function activateMenuTab(categoryKey) {
    const tabs = menuTabsBar ? menuTabsBar.querySelectorAll(".menu-tab") : document.querySelectorAll(".menu-tab");
    const targetExists = Array.from(tabs).some((t) => t.dataset.menuCat === categoryKey);
    const resolvedKey = targetExists ? categoryKey : "all";
    tabs.forEach((t) => {
      const isActive = t.dataset.menuCat === resolvedKey;
      t.classList.toggle("active", isActive);
      t.setAttribute("aria-selected", String(isActive));
    });
    renderPatisserieMenu(resolvedKey);
  }

  menuTabsBar?.addEventListener("click", (e) => {
    const tab = e.target.closest(".menu-tab");
    if (!tab) return;
    activateMenuTab(tab.dataset.menuCat);
  });

  menuDietaryPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      activeMenuDietary = pill.dataset.menuDietary || "all";
      menuDietaryPills.forEach((p) => {
        const isActive = p === pill;
        p.classList.toggle("active", isActive);
        p.setAttribute("aria-pressed", String(isActive));
      });
      renderPatisserieMenu(activeMenuCat);
    });
  });

  resetMenuDietaryBtn?.addEventListener("click", () => {
    activeMenuDietary = "all";
    menuDietaryPills.forEach((p) => {
      const isAll = p.dataset.menuDietary === "all";
      p.classList.toggle("active", isAll);
      p.setAttribute("aria-pressed", String(isAll));
    });
    renderPatisserieMenu(activeMenuCat);
  });

  // Promo bar "Shop Seasonal Menu" jump link activates Seasonal tab automatically
  document.querySelectorAll("[data-jump-menu]").forEach((link) => {
    link.addEventListener("click", () => {
      activateMenuTab(link.dataset.jumpMenu);
    });
  });

  menuItemsGrid?.addEventListener("click", (e) => {
    const tile = e.target.closest(".menu-tile");
    if (!tile) return;
    const idx = parseInt(tile.dataset.menuIdx, 10);
    const list = getMenuItems(activeMenuCat, activeMenuDietary).map(formatMenuItemForModal);
    if (!list[idx]) return;
    openItemModal(list, idx);
  });

  printMenuBtn?.addEventListener("click", () => {
    window.print();
  });

  renderPatisserieMenu("all");

  /* ------------------------------------------------------------------------
     10. Catering & Wholesale Controls + Inquiry Modal
     ------------------------------------------------------------------------ */
  const cateringModal = document.getElementById("cateringModal");
  const cateringModalBackdrop = document.getElementById("cateringModalBackdrop");
  const openCateringModalBtn = document.getElementById("openCateringModalBtn");
  const closeCateringModalBtn = document.getElementById("closeCateringModal");
  const cateringInquiryForm = document.getElementById("cateringInquiryForm");

  function applyCateringSettings(c) {
    if (!c) return;
    const section = document.getElementById("catering-gifting");
    const enabled = c.enabled !== false;
    if (section) section.hidden = !enabled;
    document.querySelectorAll('[data-catering-nav="true"]').forEach((el) => {
      el.hidden = !enabled;
    });

    const badge = document.getElementById("cateringBadge");
    const title = document.getElementById("cateringTitle");
    const desc = document.getElementById("cateringDesc");
    const list = document.getElementById("cateringHighlightsList");
    if (badge && c.badge) badge.textContent = c.badge;
    if (title && c.title) title.textContent = c.title;
    if (desc && c.desc) desc.textContent = c.desc;
    if (openCateringModalBtn && c.ctaLabel) openCateringModalBtn.textContent = c.ctaLabel;
    if (list && Array.isArray(c.highlights) && c.highlights.length) {
      list.innerHTML = c.highlights
        .map(
          (h) =>
            `<li>${h.title ? `<strong>${escapeStoreHtml(h.title)}:</strong> ` : ""}${escapeStoreHtml(h.detail || "")}</li>`
        )
        .join("");
    }
    const typeSelect = document.getElementById("cateringType");
    if (typeSelect && Array.isArray(c.inquiryTypes) && c.inquiryTypes.length) {
      typeSelect.innerHTML = c.inquiryTypes
        .map((t) => `<option value="${escapeStoreHtml(t)}">${escapeStoreHtml(t)}</option>`)
        .join("");
    }

    const tastingBtn = document.getElementById("addTastingBoxBtn");
    if (tastingBtn) {
      tastingBtn.hidden = c.tastingBoxEnabled === false;
      const price = Number(c.tastingBoxPrice) || 42;
      CAKES.tasting.sizes[0].price = price;
      tastingBtn.textContent = `Order Tasting Box ($${price})`;
    }
    updateOnScroll();
  }

  function setCateringModal(open) {
    cateringModal?.classList.toggle("open", open);
    cateringModalBackdrop?.classList.toggle("open", open);
    cateringModal?.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("no-scroll", open);
  }

  openCateringModalBtn?.addEventListener("click", () => setCateringModal(true));
  closeCateringModalBtn?.addEventListener("click", () => setCateringModal(false));
  cateringModalBackdrop?.addEventListener("click", () => setCateringModal(false));

  cateringInquiryForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const company = document.getElementById("cateringCompany")?.value.trim() || "your team";
    const type = document.getElementById("cateringType")?.value || "Catering";
    const guests = document.getElementById("cateringGuests")?.value.trim() || "TBD";
    const email = document.getElementById("cateringEmail")?.value.trim() || "";
    const notes = document.getElementById("cateringNotes")?.value.trim() || "";

    try {
      const orderId = await recordStoreOrder({
        type: "Catering / B2B",
        customerName: company,
        email,
        total: 0,
        items: [{ name: `${type} · ${guests}`, sizeLabel: "B2B Inquiry", qty: 1, price: 0 }],
        notes
      });

      setCateringModal(false);
      cateringInquiryForm.reset();
      showToast(`${type} request #${orderId} received for ${company}! Our B2B concierge will reply shortly ✿`);
    } catch (err) {
      showToast(err.message || "Could not send inquiry — please try again.");
    }
  });

  /* ------------------------------------------------------------------------
     11. Customer Reviews (Live Backend + Write-a-Review Modal) & Dynamic FAQs
     ------------------------------------------------------------------------ */
  const reviewsGridEl = document.getElementById("reviewsGrid");
  const reviewModal = document.getElementById("reviewModal");
  const reviewModalBackdrop = document.getElementById("reviewModalBackdrop");
  const openReviewModalBtn = document.getElementById("openReviewModalBtn");
  const closeReviewModalBtn = document.getElementById("closeReviewModal");
  const reviewSubmitForm = document.getElementById("reviewSubmitForm");
  const reviewStarPicker = document.getElementById("reviewStarPicker");
  const reviewStarLabel = document.getElementById("reviewStarLabel");
  let selectedReviewStars = 5;

  function setReviewModal(open) {
    reviewModal?.classList.toggle("open", open);
    reviewModalBackdrop?.classList.toggle("open", open);
    reviewModal?.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("no-scroll", open);
  }

  function paintReviewStars(rating) {
    selectedReviewStars = rating;
    reviewStarPicker?.querySelectorAll(".star-btn").forEach((btn) => {
      const val = parseInt(btn.dataset.star, 10);
      btn.classList.toggle("active", val <= rating);
    });
    if (reviewStarLabel) reviewStarLabel.textContent = `${rating} / 5 stars`;
  }

  reviewStarPicker?.addEventListener("click", (e) => {
    const btn = e.target.closest(".star-btn");
    if (!btn) return;
    paintReviewStars(parseInt(btn.dataset.star, 10) || 5);
  });

  openReviewModalBtn?.addEventListener("click", () => {
    paintReviewStars(5);
    setReviewModal(true);
  });
  closeReviewModalBtn?.addEventListener("click", () => setReviewModal(false));
  reviewModalBackdrop?.addEventListener("click", () => setReviewModal(false));

  reviewSubmitForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("reviewName")?.value.trim() || "";
    const occasion = document.getElementById("reviewOccasion")?.value.trim() || "";
    const text = document.getElementById("reviewText")?.value.trim() || "";
    const btn = document.getElementById("submitReviewBtn");
    if (!name || !text) return;

    if (btn) {
      btn.disabled = true;
      btn.textContent = "Submitting…";
    }
    try {
      const res = await fetch(STORE_API_BASE + "/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewerName: name,
          reviewerCity: occasion,
          stars: selectedReviewStars,
          text
        })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || `Could not submit review (${res.status})`);
      }
      setReviewModal(false);
      reviewSubmitForm.reset();
      paintReviewStars(5);
      showToast("Thank you for your sweet note! It will appear once approved by our atelier ♡");
    } catch (err) {
      showToast(err.message || "Could not submit review — please try again.");
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = "Submit Review";
      }
    }
  });

  function renderStoreReviews(reviews) {
    if (!reviewsGridEl || !Array.isArray(reviews) || !reviews.length) return;
    const bgs = ["var(--pastel-rose-soft)", "var(--pastel-sage-soft)", "var(--pastel-lavender-soft)"];
    reviewsGridEl.innerHTML = reviews
      .slice(0, 9)
      .map((r, idx) => {
        const stars = Math.min(5, Math.max(1, Number(r.stars) || 5));
        const starText = "★".repeat(stars) + "☆".repeat(5 - stars);
        return `
          <blockquote class="review-card reveal is-visible" data-reveal="up"
            style="--review-bg: ${bgs[idx % bgs.length]}; --delay: ${(idx % 3) * 80}ms">
            <div class="stars" aria-label="${stars} out of 5 stars">${starText}</div>
            <p>“${escapeStoreHtml(r.text || "")}”</p>
            <footer>
              <strong>${escapeStoreHtml(r.reviewerName || "Guest")}</strong>
              ${r.reviewerCity ? `<span>${escapeStoreHtml(r.reviewerCity)}</span>` : ""}
            </footer>
          </blockquote>
        `;
      })
      .join("");
  }

  // Dynamic FAQ Accordion (delegated so admin-updated FAQs always toggle cleanly)
  const faqListEl = document.getElementById("faqList");
  faqListEl?.addEventListener("click", (e) => {
    const trigger = e.target.closest(".faq-trigger");
    if (!trigger) return;
    const item = trigger.closest(".faq-item");
    if (!item) return;
    const willOpen = !item.classList.contains("is-open");
    faqListEl.querySelectorAll(".faq-item").forEach((other) => {
      other.classList.remove("is-open");
      other.querySelector(".faq-trigger")?.setAttribute("aria-expanded", "false");
    });
    if (willOpen) {
      item.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
    }
  });

  function applyFaqSettings(faqs) {
    if (!faqListEl || !Array.isArray(faqs)) return;
    const faqSection = document.getElementById("faq");
    if (faqs.length === 0) {
      if (faqSection) faqSection.hidden = true;
      return;
    }
    if (faqSection) faqSection.hidden = false;
    faqListEl.innerHTML = faqs
      .map(
        (f, idx) => `
        <div class="faq-item ${idx === 0 ? "is-open" : ""}">
          <button type="button" class="faq-trigger" aria-expanded="${idx === 0 ? "true" : "false"}">
            <span>${escapeStoreHtml(f.question)}</span>
            <span class="faq-icon" aria-hidden="true">+</span>
          </button>
          <div class="faq-panel">
            <p>${escapeStoreHtml(f.answer)}</p>
          </div>
        </div>`
      )
      .join("");
  }

  function buildSocialProfileUrl(soc) {
    const raw = String(soc.handle || soc.url || "").trim();
    if (!raw) return "";
    if (/^https?:\/\//i.test(raw)) return raw;
    const clean = raw.replace(/^@/, "");
    switch ((soc.id || "").toLowerCase()) {
      case "instagram": return `https://instagram.com/${clean}`;
      case "facebook": return `https://facebook.com/${clean}`;
      case "tiktok": return `https://tiktok.com/@${clean}`;
      case "snapchat": return `https://snapchat.com/add/${clean}`;
      case "x": return `https://x.com/${clean}`;
      default: return `https://${clean}`;
    }
  }

  function applySocialSettings(socials) {
    const wrap = document.getElementById("storeSocialLinks");
    if (!wrap || !Array.isArray(socials)) return;

    const active = socials.filter((s) => s.enabled && (s.handle || s.url));
    const pills = active.map((soc) => {
      const url = buildSocialProfileUrl(soc);
      const raw = String(soc.handle || soc.url || "").trim();
      const label = /^https?:\/\//i.test(raw)
        ? soc.name
        : `${soc.name} @${raw.replace(/^@/, "")}`;
      return `<a href="${escapeStoreHtml(url)}" target="_blank" rel="noopener noreferrer" class="social-pill" aria-label="Visit us on ${escapeStoreHtml(soc.name)}">${escapeStoreHtml(label)}</a>`;
    });

    const phone = _storeBusiness?.phone || document.getElementById("storePhone")?.textContent?.trim() || "(212) 555-0194";
    pills.push(`<a href="tel:${escapeStoreHtml(phone.replace(/[^\d+]/g, ""))}" class="social-pill" id="storePhone">${escapeStoreHtml(phone)}</a>`);
    wrap.innerHTML = pills.join("");
  }

  /* ------------------------------------------------------------------------
     12. Quick-View & Slideable Item Detail Modal (with Side Arrows)
     ------------------------------------------------------------------------ */
  const cakeModalStage = document.getElementById("cakeModalStage");
  const cakeModal = document.getElementById("cakeModal");
  const cakeModalBackdrop = document.getElementById("cakeModalBackdrop");
  const closeCakeModalBtn = document.getElementById("closeCakeModal");
  const modalPrevBtn = document.getElementById("modalPrevBtn");
  const modalNextBtn = document.getElementById("modalNextBtn");
  const modalCounter = document.getElementById("modalCounter");
  const modalGridEl = cakeModal?.querySelector(".modal-grid");
  const modalCakeImg = document.getElementById("modalCakeImg");
  const modalCakeTag = document.getElementById("modalCakeTag");
  const modalCakeTitle = document.getElementById("modalCakeTitle");
  const modalCakeDesc = document.getElementById("modalCakeDesc");
  const modalCakeNotes = document.getElementById("modalCakeNotes");
  const modalSizes = document.getElementById("modalSizes");
  const modalCakePrice = document.getElementById("modalCakePrice");
  const modalGiftNote = document.getElementById("modalGiftNote");
  const modalAddToBox = document.getElementById("modalAddToBox");

  let activeModalList = [];
  let activeModalIndex = 0;
  let activeModalSizeIdx = 0;

  function renderActiveModalItem(slideDirection = 0) {
    const item = activeModalList[activeModalIndex];
    if (!item) return;
    activeModalSizeIdx = 0;

    if (modalGridEl && slideDirection !== 0) {
      modalGridEl.style.setProperty("--slide-dir", slideDirection > 0 ? "18px" : "-18px");
      modalGridEl.classList.remove("is-switching");
      void modalGridEl.offsetWidth;
      modalGridEl.classList.add("is-switching");
    }

    modalCakeImg.src = item.image;
    modalCakeImg.alt = item.name;
    modalCakeTag.textContent = item.tag;
    modalCakeTitle.textContent = item.name;
    modalCakeDesc.textContent = item.desc;
    modalGiftNote.value = "";

    modalCakeNotes.innerHTML = (item.notes || [])
      .map((note) => `<span class="note-chip">${note}</span>`)
      .join("");

    modalSizes.innerHTML = item.sizes
      .map(
        (s, idx) =>
          `<button type="button" class="modal-size-btn ${idx === 0 ? "active" : ""}" data-size-idx="${idx}">${s.label}</button>`
      )
      .join("");

    modalCakePrice.textContent = `$${item.sizes[0].price}`;

    const multi = activeModalList.length > 1;
    if (modalPrevBtn) modalPrevBtn.hidden = !multi;
    if (modalNextBtn) modalNextBtn.hidden = !multi;
    if (modalCounter) {
      modalCounter.hidden = !multi;
      modalCounter.textContent = `${activeModalIndex + 1} / ${activeModalList.length}`;
    }
  }

  function openItemModal(list, startIndex = 0) {
    if (!list || !list.length) return;
    activeModalList = list;
    activeModalIndex = ((startIndex % list.length) + list.length) % list.length;

    renderActiveModalItem(0);

    cakeModalStage?.classList.add("open");
    cakeModalStage?.setAttribute("aria-hidden", "false");
    cakeModal?.classList.add("open");
    cakeModal?.setAttribute("aria-hidden", "false");
    cakeModalBackdrop?.classList.add("open");
    document.body.classList.add("no-scroll");
  }

  function stepModal(delta) {
    if (activeModalList.length <= 1) return;
    activeModalIndex =
      (activeModalIndex + delta + activeModalList.length) % activeModalList.length;
    renderActiveModalItem(delta);
  }

  function closeCakeModal() {
    cakeModalStage?.classList.remove("open");
    cakeModalStage?.setAttribute("aria-hidden", "true");
    cakeModal?.classList.remove("open");
    cakeModal?.setAttribute("aria-hidden", "true");
    cakeModalBackdrop?.classList.remove("open");
    document.body.classList.remove("no-scroll");
  }

  // Signature Seasonal Cake Quick View is handled dynamically via #cakeGrid event delegation above.

  modalPrevBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    stepModal(-1);
  });

  modalNextBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    stepModal(1);
  });

  modalSizes?.addEventListener("click", (e) => {
    const btn = e.target.closest(".modal-size-btn");
    const item = activeModalList[activeModalIndex];
    if (!btn || !item) return;
    const idx = parseInt(btn.dataset.sizeIdx, 10);
    activeModalSizeIdx = idx;

    modalSizes.querySelectorAll(".modal-size-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const size = item.sizes[idx];
    if (size) {
      modalCakePrice.textContent = `$${size.price}`;
    }
  });

  modalAddToBox?.addEventListener("click", () => {
    const item = activeModalList[activeModalIndex];
    if (!item) return;
    const size = item.sizes[activeModalSizeIdx] || item.sizes[0];
    addItemToCart({
      id: item.id,
      name: item.name,
      image: item.image,
      sizeLabel: size.label,
      price: size.price,
      note: modalGiftNote.value
    });
    closeCakeModal();
  });

  closeCakeModalBtn?.addEventListener("click", closeCakeModal);
  cakeModalBackdrop?.addEventListener("click", closeCakeModal);
  cakeModalStage?.addEventListener("click", (e) => {
    if (e.target === cakeModalStage) closeCakeModal();
  });

  // Mobile touch swipe support inside the item modal
  let touchStartX = 0;
  let touchStartY = 0;
  cakeModal?.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  cakeModal?.addEventListener(
    "touchend",
    (e) => {
      if (!cakeModal.classList.contains("open") || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        stepModal(dx < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );

  window.addEventListener("keydown", (e) => {
    if (cakeModal?.classList.contains("open")) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepModal(-1);
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        stepModal(1);
        return;
      }
    }
    if (e.key === "Escape") {
      if (cakeModal?.classList.contains("open")) closeCakeModal();
      if (cateringModal?.classList.contains("open")) setCateringModal(false);
      if (reviewModal?.classList.contains("open")) setReviewModal(false);
      if (receiptModal?.classList.contains("open")) setReceiptModal(false);
      if (cartDrawer?.classList.contains("open")) setCartDrawer(false);
      if (mobileDrawer?.classList.contains("open")) setMobileMenu(false);
    }
  });

  /* ------------------------------------------------------------------------
     13. Interactive Custom Cake Builder (Admin-Controlled)
     ------------------------------------------------------------------------ */
  const previewPanel = document.getElementById("previewPanel");
  const previewTitle = document.getElementById("previewTitle");
  const previewFlavor = document.getElementById("previewFlavor");
  const previewPrice = document.getElementById("previewPrice");
  const swatchRow = document.getElementById("swatchRow");
  const sizePillsRow = document.getElementById("sizePillsRow");
  const flavorSelect = document.getElementById("flavorSelect");
  const eventDateInput = document.getElementById("eventDate");
  const customCakeForm = document.getElementById("customCakeForm");

  const customState = {
    colorHex: "#f4d8dc",
    colorName: "Blush Rose",
    sizeName: '6" Classic',
    tiers: "1",
    price: 78,
    leadTimeDays: 3
  };

  function setCustomMinDate(days) {
    if (!eventDateInput) return;
    const soon = new Date();
    soon.setDate(soon.getDate() + (Number(days) || 0));
    const iso = soon.toISOString().split("T")[0];
    eventDateInput.min = iso;
    if (!eventDateInput.value || eventDateInput.value < iso) {
      eventDateInput.value = iso;
    }
  }

  setCustomMinDate(3);

  function updateCustomPreview() {
    if (!previewPanel) return;
    previewPanel.style.setProperty("--preview-accent", customState.colorHex);
    previewPanel.setAttribute("data-tiers", String(customState.tiers));
    previewTitle.textContent = `${customState.sizeName} · ${customState.colorName}`;
    previewFlavor.textContent = flavorSelect ? flavorSelect.value : "";
    previewPrice.textContent = `$${customState.price}`;
  }

  swatchRow?.addEventListener("click", (e) => {
    const sw = e.target.closest(".swatch");
    if (!sw) return;
    swatchRow.querySelectorAll(".swatch").forEach((s) => {
      s.classList.remove("active");
      s.setAttribute("aria-pressed", "false");
    });
    sw.classList.add("active");
    sw.setAttribute("aria-pressed", "true");
    customState.colorHex = sw.dataset.color;
    customState.colorName = sw.dataset.name;
    updateCustomPreview();
  });

  sizePillsRow?.addEventListener("click", (e) => {
    const pill = e.target.closest(".size-pill");
    if (!pill) return;
    sizePillsRow.querySelectorAll(".size-pill").forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    customState.sizeName = pill.dataset.size;
    customState.tiers = pill.dataset.tiers;
    customState.price = parseInt(pill.dataset.price, 10);
    updateCustomPreview();
  });

  function applyCustomCakeSettings(cc) {
    if (!cc) return;
    const sec = document.getElementById("customizer");
    const enabled = cc.enabled !== false;
    if (sec) sec.hidden = !enabled;
    document.querySelectorAll('[data-custom-nav="true"]').forEach((el) => {
      el.hidden = !enabled;
    });
    if (!enabled) {
      updateOnScroll();
      return;
    }

    customState.leadTimeDays = Number(cc.leadTimeDays) || 0;
    setCustomMinDate(customState.leadTimeDays);

    const inscGroup = document.getElementById("cakeInscriptionGroup");
    if (inscGroup) inscGroup.hidden = cc.allowInscription === false;

    const activePalettes = (cc.palettes || []).filter((p) => p.enabled !== false);
    if (swatchRow && activePalettes.length) {
      swatchRow.innerHTML = activePalettes
        .map(
          (p, i) => `
          <button type="button" class="swatch ${i === 0 ? "active" : ""}" data-color="${escapeStoreHtml(p.hex)}"
            data-name="${escapeStoreHtml(p.name)}" style="--sw: ${escapeStoreHtml(p.hex)};"
            aria-pressed="${i === 0 ? "true" : "false"}" title="${escapeStoreHtml(p.name)}">
            <span>${escapeStoreHtml(p.shortLabel || p.name)}</span>
          </button>`
        )
        .join("");
      customState.colorHex = activePalettes[0].hex;
      customState.colorName = activePalettes[0].name;
    }

    const activeSizes = (cc.sizes || []).filter((s) => s.enabled !== false);
    if (sizePillsRow && activeSizes.length) {
      sizePillsRow.innerHTML = activeSizes
        .map(
          (s, i) => `
          <button type="button" class="size-pill ${i === 0 ? "active" : ""}" data-size="${escapeStoreHtml(s.name)}"
            data-tiers="${Number(s.tiers) || 1}" data-price="${Number(s.price) || 75}">
            <strong>${escapeStoreHtml(s.name)}</strong>
            <span>${escapeStoreHtml(s.serves ? `${s.serves} · ` : "")}$${Number(s.price) || 75}</span>
          </button>`
        )
        .join("");
      customState.sizeName = activeSizes[0].name;
      customState.tiers = String(activeSizes[0].tiers || 1);
      customState.price = Number(activeSizes[0].price) || 75;
    }

    const activeFlavors = (cc.flavors || []).filter((f) => f.enabled !== false);
    if (flavorSelect && activeFlavors.length) {
      flavorSelect.innerHTML = activeFlavors
        .map((f) => `<option value="${escapeStoreHtml(f.value || f.label)}">${escapeStoreHtml(f.label)}</option>`)
        .join("");
    }

    updateCustomPreview();
    updateOnScroll();
  }

  flavorSelect?.addEventListener("change", updateCustomPreview);
  updateCustomPreview();

  customCakeForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const guestName = document.getElementById("guestName")?.value.trim() || "Friend";
    const guestEmail = document.getElementById("guestEmail")?.value.trim() || "";
    const eventDate = eventDateInput?.value || "";
    const inscription = document.getElementById("cakeInscription")?.value.trim() || "";
    const flavor = flavorSelect?.value || "";

    try {
      const orderId = await recordStoreOrder({
        type: "Custom Cake",
        customerName: guestName,
        email: guestEmail,
        eventDate,
        total: customState.price,
        items: [
          {
            name: `${customState.sizeName} · ${customState.colorName} Custom Cake`,
            sizeLabel: flavor,
            qty: 1,
            price: customState.price
          }
        ],
        notes: inscription
      });

      showToast(`Thank you, ${guestName}! Custom Cake #${orderId} has been logged ✿`);
      customCakeForm.reset();
      if (eventDateInput) {
        const soon = new Date();
        soon.setDate(soon.getDate() + 3);
        eventDateInput.value = soon.toISOString().split("T")[0];
      }
      updateCustomPreview();
    } catch (err) {
      showToast(err.message || "Could not submit custom cake request — please try again.");
    }
  });

  /* ------------------------------------------------------------------------
     14. Live Backend Hydration
     ------------------------------------------------------------------------ */
  // Hydrate business info, seasonal cakes, and daily menu live from multi-tenet-backend
  loadStorefrontFromBackend();
})();
