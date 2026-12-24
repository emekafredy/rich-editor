declare global {
  interface Window {
    twttr?: {
      widgets: {
        load: (element?: HTMLElement) => void;
      };
    };
    instgrm?: {
      Embeds: {
        process: () => void;
      };
    };
  }
}

const SCRIPT_IDS = {
  twitter: "twitter-widgets-js",
  instagram: "instagram-embed-js",
  tiktok: "tiktok-embed-js",
} as const;

const loadScript = (id: string, src: string): Promise<void> =>
  new Promise((resolve, reject) => {
    const existing = document.getElementById(id) as HTMLScriptElement | null;

    if (existing) {
      if (existing.dataset.loaded === "true") {
        resolve();
        return;
      }

      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error(`Failed to load ${src}`)),
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.id = id;
    script.src = src;
    script.async = true;
    script.onload = () => {
      script.dataset.loaded = "true";
      resolve();
    };
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.body.appendChild(script);
  });

export const hydrateSocialEmbeds = async (
  root: ParentNode = document
): Promise<void> => {
  const hasTwitter = Boolean(
    root.querySelector(".twitter-tweet, .ql-twitter-embed")
  );
  const hasInstagram = Boolean(
    root.querySelector(".instagram-media, .ql-instagram-embed")
  );
  const hasTikTok = Boolean(
    root.querySelector(".tiktok-embed, .ql-tiktok-embed")
  );

  try {
    if (hasTwitter) {
      await loadScript(SCRIPT_IDS.twitter, "https://platform.twitter.com/widgets.js");
      window.twttr?.widgets.load(
        root instanceof HTMLElement ? root : undefined
      );
    }

    if (hasInstagram) {
      await loadScript(
        SCRIPT_IDS.instagram,
        "https://www.instagram.com/embed.js"
      );
      window.instgrm?.Embeds.process();
    }

    if (hasTikTok) {
      await loadScript(SCRIPT_IDS.tiktok, "https://www.tiktok.com/embed.js");
    }
  } catch (error) {
    console.error("Error hydrating social embeds:", error);
  }
};
