<template>
  <Container>
    <SectionTitle :title="t('notFound.title')" />
    <RouterLink to="/">{{ t('notFound.back') }}</RouterLink>
  </Container>
</template>

<script setup>
import { useI18n } from '../i18n'
import Container from '../components/Container.vue'
import SectionTitle from '../components/SectionTitle.vue'

const { t } = useI18n()
</script>
