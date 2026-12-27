<template>
  <ul
    class="socials"
    :aria-label="t('home.social')"
  >
    <li
      v-for="socialLink in socialLinks"
      :key="socialLink.text"
    >
      <NuxtLink
        :to="socialLink.url"
        external
        target="_blank"
      >
        <UiIcon
          :icon="socialLink.icon"
          aria-hidden="true"
        />
        {{ socialLink.text }}
      </NuxtLink>
    </li>
  </ul>
</template>

<script setup lang="ts">
import hugeSpotify from "~icons/hugeicons/spotify"
import simpleAppleMusic from "~icons/simple-icons/applemusic"
import simpleBuymeacoffee from "~icons/simple-icons/buymeacoffee"
import simpleDiscord from "~icons/simple-icons/discord"
import simpleDocker from "~icons/simple-icons/docker"
import simpleGithub from "~icons/simple-icons/github"
import simpleInstagram from "~icons/simple-icons/instagram"
import simplePaypal from "~icons/simple-icons/paypal"
import simpleReddit from "~icons/simple-icons/reddit"
import simpleSoundcloud from "~icons/simple-icons/soundcloud"
import simpleSpotify from "~icons/simple-icons/spotify"
import simpleStackOverflow from "~icons/simple-icons/stackoverflow"
import simpleSteam from "~icons/simple-icons/steam"
import simpleTelegram from "~icons/simple-icons/telegram"
import simpleWhatsapp from "~icons/simple-icons/whatsapp"
import simpleX from "~icons/simple-icons/x"
import simpleYoutube from "~icons/simple-icons/youtube"
import uniconsLinkedin from "~icons/uil/linkedin"

const { t } = useI18n()

const socialLinks = [
  {
    icon: simpleGithub,
    text: "GitHub",
    url: "https://github.com/EDM115",
  },
  {
    icon: simpleTelegram,
    text: "Telegram",
    url: "https://t.me/EDM115",
  },
  {
    icon: simpleDiscord,
    text: "Discord",
    url: "https://discord.com/users/625240117560475658",
  },
  {
    icon: simpleSpotify,
    text: "Spotify",
    url: "https://open.spotify.com/user/6vfix5kti0ri2azoz1map7wg4",
  },
  {
    icon: uniconsLinkedin,
    text: "LinkedIn",
    url: "https://www.linkedin.com/in/edm115/",
  },
  {
    icon: simplePaypal,
    text: "PayPal",
    url: "https://paypal.me/8EDM115",
  },
  {
    icon: simpleBuymeacoffee,
    text: "BuyMeACoffee",
    url: "https://www.buymeacoffee.com/edm115",
  },
  {
    icon: simpleSteam,
    text: "Steam",
    url: "https://steamcommunity.com/id/EDM115/",
  },
  {
    icon: simpleReddit,
    text: "Reddit",
    url: "https://www.reddit.com/user/EDM115",
  },
  {
    icon: simpleX,
    text: "𝕏",
    url: "https://x.com/EDM115",
  },
  {
    icon: simpleInstagram,
    text: "Instagram",
    url: "https://instagram.com/_edm1.15",
  },
  {
    icon: simpleStackOverflow,
    text: "StackOverflow",
    url: "https://stackoverflow.com/users/18644204",
  },
  {
    icon: simpleWhatsapp,
    text: "WhatsApp",
    url: "https://api.whatsapp.com/send?phone=33667980504",
  },
  {
    icon: simpleDocker,
    text: "Docker Hub",
    url: "https://hub.docker.com/u/edm115",
  },
  {
    icon: hugeSpotify,
    text: "Spotify artist",
    url: "https://open.spotify.com/artist/5O33If0zoso9G3RkEKrERI",
  },
  {
    icon: simpleAppleMusic,
    text: "Apple Music",
    url: "https://music.apple.com/fr/artist/edm115/1716756983",
  },
  {
    icon: simpleSoundcloud,
    text: "SoundCloud",
    url: "https://soundcloud.com/EDM115",
  },
  {
    icon: simpleYoutube,
    text: "YouTube",
    url: "https://youtube.com/@_EDM115",
  },
]
</script>

<style scoped lang="scss">
.socials {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 11.5rem), 1fr));
  gap: 0.5rem 1rem;
  list-style: none;
}

a {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 2.75rem;
  color: var(--text-dark);
  font-size: 0.95rem;

  .ui-icon {
    font-size: 1.25rem;
  }

  @media (prefers-reduced-motion: no-preference) {
    transform-origin: left center;
    transition: color 180ms ease, transform 180ms ease;
  }

  &:hover,
  &:focus-visible {
    color: var(--primary-text);

    @media (prefers-reduced-motion: no-preference) {
      transform: scale(1.05);
    }
  }
}

@media (max-width: 560px) {
  .socials {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.375rem;
  }

  a {
    font-size: 0.855rem;
    gap: 0.5rem;
  }
}
</style>
