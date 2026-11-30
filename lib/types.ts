/** Un souvenir de la boîte à souvenirs : une photo ou une vidéo. */
export type MemoryMedia = {
    id: string;
    type: "photo" | "video";
    /** Chemin depuis public/, par exemple "/images/memories/01.jpg" */
    src: string;
    /** Image d'aperçu d'une vidéo, par exemple "/images/memories/video-01.jpg" */
    poster?: string;
    /** Description pour les lecteurs d'écran */
    alt: string;
    /** Légende affichée sous la carte */
    caption: string;
    /** Date affichée, facultative */
    date?: string;
  };
  
  export type SiteConfig = {
    /** Prénom de la personne fêtée */
    friendName: string;
    /** Ton prénom, utilisé pour la signature */
    senderName: string;
  
    music: {
      src: string;
      /** Volume entre 0 et 1 */
      volume: number;
    };
  
    cake: {
      intro: string;
      wishButton: string;
      blowPrompt: string;
      blowListening: string;
      manualButton: string;
      micDenied: string;
      congratsTitle: string;
      congratsText: string;
      continueButton: string;
    };
  
    message: {
      kicker: string;
      title: string;
      paragraphs: string[];
      button: string;
    };
  
    memories: {
      title: string;
      subtitle: string;
      emptyText: string;
      mediaMissing: string;
      nextButton: string;
      items: MemoryMedia[];
    };
  
    letter: {
      teaser: string;
      openButton: string;
      skipButton: string;
      greeting: string;
      paragraphs: string[];
      signature: string;
      continueButton: string;
    };
  
    finale: {
      title: string;
      message: string;
      replayButton: string;
    };
  };