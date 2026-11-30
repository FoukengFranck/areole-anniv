import type { SiteConfig } from "./types";

export const siteConfig: SiteConfig = {
  // À PERSONNALISER : prénom de ton amie et le tien
  friendName: "Synthia",
  senderName: "Areole",

  music: {
    src: "/audio/birthday-music.mp3",
    volume: 0.2,
  },

  cake: {
    intro: "J'ai quelque chose de spécial pour toi...",
    wishButton: "Faire un vœu",
    blowPrompt: "Fais ton vœu, puis souffle sur les bougies",
    blowListening: "Souffle sur tes bougie",
    manualButton: "Éteindre les bougies",
    micDenied:
      "Le micro n'est pas disponible, tu peux éteindre les bougies avec le bouton.",
    congratsTitle: "Joyeux anniversaire !",
    congratsText: "Que ton vœu se réalise.",
    continueButton: "Continuer",
  },

  message: {
    kicker: "Une journée rien que pour toi",
    title: "JOYEUX ANNIVERSAIRE !",
    // À PERSONNALISER : ton message, un paragraphe par ligne du tableau
    paragraphs: [
      "Je ne sais pas si tu réalises à quel point tu es une belle personne. Derrière ton humour et cette façon que tu as de me faire rire, se cache un cœur rempli de gentillesse. J’aime ta douceur, ton énergie et surtout cette belle complicité que nous partageons. Même si je passe mon temps à te taquiner, sache que je t’apprécie énormément et que je te considère bien plus qu’une simple amie : une grande sœur de cœur. Je te souhaite tout le bonheur que tu mérites. Ne perds jamais cette lumière qui fait de toi une personne si spéciale.",
      "Joyeux anniversaire, mon Soleil de décembre ! ☀️❤️",
    ],
    button: "Découvrir les surprises",
  },

  memories: {
    title: "Boîte à souvenirs",
    subtitle: "Quelques moments qui comptent.",
    emptyText: "Les souvenirs arrivent bientôt.",
    mediaMissing: "Ce souvenir n'a pas pu être chargé.",
    nextButton: "Continuer",
    // À REMPLIR avec tes propres médias (voir les exemples en commentaire)
    items: [
      {
        id: "souvenir-01",
        type: "photo",
        src: "/images/memories/01.jpeg",
        alt: "Une magnifique photo où elle porte une tenue verte élégante, avec un turban assorti. Une image pleine de prestance et de charme",
        caption:
          "L'élégance n'a pas besoin de parler fort pour se faire remarquer. ✨💚",
      },
      {
        id: "souvenir-02",
        type: "photo",
        src: "/images/memories/02.jpeg",
        alt: "Un moment capturé dans un restaurant, avec un sourire doux et une ambiance naturelle, simple et chaleureuse",
        caption:
          "Certains sourires ont le don de rendre les moments ordinaires inoubliables. 😊🌸",
      },
      {
        id: "souvenir-03",
        type: "photo",
        src: "/images/memories/03.jpeg",
        alt: "Une belle apparition dans une robe rouge, dans une ambiance festive, entourée de décorations et de fleurs.",
        caption:
          "Il y a des moments qui méritent d'être célébrés, et des personnes qui méritent toutes les belles attentions du monde. ❤️🎉",
      },
      {
        id: "souvenir-04",
        type: "photo",
        src: "/images/memories/04.jpeg",
        alt: "Un portrait spontané, doux et naturel, qui laisse apparaître une ambiance paisible et un joli sourire.",
        caption:
          "La beauté des souvenirs réside parfois dans les instants les plus simples. 🌷💫",
      },
      {
        id: "souvenir-05",
        type: "video",
        src: "/videos/01.mp4",
        poster: "/images/memories/video-01.png",
        alt: " ",
        caption: "Le soleil de decembre",
      },
      {
        id: "souvenir-06",
        type: "video",
        src: "/videos/02.mp4",
        poster: "/images/memories/video-02.png",
        alt: " ",
        caption: "Petit balade",
      },
    ],
  },

  letter: {
    teaser: "Il y a certaines choses que je préfère te dire autrement...",
    openButton: "Ouvrir l'enveloppe",
    skipButton: "Afficher toute la lettre",
    greeting: "Chère Synthia,",
    // À PERSONNALISER : le texte de ta lettre, un paragraphe par ligne
    paragraphs: [
      "Il y a des personnes qui entrent dans notre vie sans faire de bruit, mais qui finissent par y occuper une place qu'on n'aurait jamais imaginée. Tu fais partie de ces personnes dont la présence rend certains moments plus beaux, dont les paroles restent en mémoire et dont la simple existence est une raison de sourire. Aujourd'hui, j'aimerais que tu prennes un instant pour réaliser combien tu es précieuse. 🥹✨",
      "Au fil du temps, nous avons construit une complicité faite de rires, de petites taquineries et de moments que je n'échangerais contre rien. Derrière chaque plaisanterie se cache une affection sincère, et derrière chaque sourire, la joie de t'avoir dans mon entourage. Tu es devenue bien plus qu'une amie : une grande sœur de cœur, une personne pour qui j'aurai toujours une estime et une considération particulières. ❤️🤗",
      "Pour cette nouvelle année de ta vie, je ne te souhaite pas simplement de réussir ou d'obtenir tout ce que tu désires. Je te souhaite surtout de connaître une joie qui ne dépend de personne, une paix qui reste même lorsque les choses deviennent difficiles, des personnes sincères à tes côtés et des occasions de voir tes rêves prendre forme. Que la vie te réserve de belles surprises, à la hauteur de tout ce que tu mérites. 🌸🦋🎁",
      "Et si un jour tu doutes de ta valeur, souviens-toi qu'il existe des personnes pour qui ta présence compte énormément. Tu n'as pas besoin d'être parfaite pour être exceptionnelle. Continue simplement d'être cette personne unique, avec ton caractère, tes qualités et cette manière bien à toi de rendre les moments ordinaires inoubliables. 🌟💛",
      "Joyeux anniversaire à toi ! 🎂🎉 Que décembre soit encore plus lumineux parce qu'il célèbre ta naissance. Que cette journée soit remplie de sourires, d'amour et de merveilleux souvenirs. ☀️❤️🥳",
    ],
    signature: "Areole",
    continueButton: "Une dernière surprise",
  },

  finale: {
    title: "Merci d'être toi",
    // À PERSONNALISER : message final
    message:
      "Continue de briller à ta façon, de sourire sans raison et de rendre le monde un peu plus beau autour de toi. Le meilleur reste à venir !  ✨🌷💛",
    replayButton: "Revoir cette journée",
  },
};