<template>
  <Container>
    <SectionTitle :title="t('gallery.title')" />

    <p class="intro">
      {{ t('gallery.intro') }}
    </p>

    <section class="gallery-grid">
      <figure v-for="(album, index) in albums" :key="album.photo" class="gallery-item">
        <a :href="album.url" target="_blank" rel="noopener">
          <img
            :src="`/images/galeria/${album.photo}-480.webp`"
            :srcset="`/images/galeria/${album.photo}-480.webp 480w, /images/galeria/${album.photo}-900.webp 900w`"
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, calc(100vw - 48px)"
            :alt="t(`gallery.albums.${album.alt}`)"
            :loading="index === 0 ? 'eager' : 'lazy'"
            decoding="async"
            width="480"
            height="320"
          />
        </a>
        <figcaption>{{ album.year || t(`gallery.albums.${album.caption}`) }}</figcaption>
      </figure>
    </section>

    <InstagramFeed />
  </Container>
</template>

<script setup>
import { useI18n } from '../i18n'
import Container from '../components/Container.vue'
import SectionTitle from '../components/SectionTitle.vue'
import InstagramFeed from '../components/InstagramFeed.vue'

const { t } = useI18n()

const albums = [
  { photo: 'fotos2026s', url: 'https://photos.app.goo.gl/TC4kKbzV2p2o4zkL6', alt: 'photos2026Saturday', caption: 'label2026Saturday' },
  { photo: 'fotos2026d', url: 'https://photos.app.goo.gl/gKNt1y7ZtdzwKYxf8', alt: 'photos2026Sunday', caption: 'label2026Sunday' },
  { photo: 'fotos2025s', url: 'https://photos.app.goo.gl/qyertcwkpV1SNkMs8', alt: 'photos2025Saturday', caption: 'label2025Saturday' },
  { photo: 'fotos2025d', url: 'https://photos.app.goo.gl/EibMBwH2B16N9ghH7', alt: 'photos2025Sunday', caption: 'label2025Sunday' },
  { photo: 'fotos2024s', url: 'https://photos.app.goo.gl/hp8fLvz1LyTehZ4a7', alt: 'photos2024Saturday', caption: 'label2024Saturday' },
  { photo: 'fotos2024d', url: 'https://photos.app.goo.gl/NF27oLehUX7MmNJx8', alt: 'photos2024Sunday', caption: 'label2024Sunday' },
  { photo: 'fotos2022', url: 'https://photos.app.goo.gl/fEXzmdKYdp9gZvLf7', alt: 'photos2022', year: '2022' },
  { photo: 'fotos2023', url: 'https://photos.app.goo.gl/bPjnK9YMF6nGyUDg6', alt: 'photos2023', year: '2023' },
]
</script>

<style scoped>
.intro {
  margin: 0 0 24px 0;
  max-width: 760px;
  color: var(--color-text);
  font-size: 15px;
  font-weight: 500;
  line-height: 1.7;
}

/* GRID */
.gallery-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
}

/* ITEM */
.gallery-item {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* IMAGEM */
.gallery-item img {
  width: 100%;
  height: 220px;
  object-fit: cover;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease;
}

/* HOVER */
.gallery-item:hover img {
  transform: scale(1.03);
  box-shadow: 0 8px 28px rgba(13, 79, 153, 0.12);
}

/* TEXTO */
.gallery-item figcaption {
  color: var(--color-primary-dark);
  font-size: 14px;
  font-weight: 800;
  line-height: 1.4;
  letter-spacing: -0.01em;
}

/* RESPONSIVO */
@media (min-width: 768px) {
  .gallery-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (min-width: 1024px) {
  .gallery-grid {
    grid-template-columns: 1fr 1fr 1fr;
  }
}
</style>