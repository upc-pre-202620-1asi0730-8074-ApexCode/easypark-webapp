<script setup>
import {computed} from "vue";
import {useRoute, useRouter} from "vue-router";
import {useI18n} from "vue-i18n";

const {t} = useI18n();
const route = useRoute();
const router = useRouter();

const sectionsByDocument = {
  terms: ["acceptance", "service", "accounts", "reservations", "conduct", "liability", "changes"],
  privacy: ["collection", "use", "sharing", "location", "security", "rights", "contact"]
};

const document = computed(() =>
    route.meta.document === "privacy" ? "privacy" : "terms"
);

const base = computed(() => `legal.${document.value}`);

const sections = computed(() =>
    sectionsByDocument[document.value].map((id) => ({
      id,
      heading: t(`${base.value}.sections.${id}.heading`),
      body: t(`${base.value}.sections.${id}.body`)
    }))
);

function goBack() {
  if (window.history.length > 1) {
    router.back();
  } else {
    router.push({name: "home"});
  }
}
</script>

<template>
  <section class="page legal">
    <div class="page-header">
      <div>
        <h1 class="page-title">
          {{ t(`${base}.title`) }}
        </h1>

        <p class="page-subtitle">
          {{ t(`${base}.updated`) }}
        </p>
      </div>

      <pv-button
          :label="t('legal.back')"
          icon="pi pi-arrow-left"
          severity="secondary"
          outlined
          @click="goBack"/>
    </div>

    <article class="panel legal__content">
      <p class="legal__intro">
        {{ t(`${base}.intro`) }}
      </p>

      <section
          v-for="section in sections"
          :key="section.id"
          class="legal__section">
        <h2>{{ section.heading }}</h2>
        <p>{{ section.body }}</p>
      </section>
    </article>
  </section>
</template>

<style scoped>
.legal__content {
  max-width: 760px;
}

.legal__intro {
  margin: 0 0 8px;
  color: var(--ep-text-secondary);
  font-size: 14px;
  line-height: 1.6;
}

.legal__section {
  padding: 18px 0;
  border-top: 1px solid var(--ep-border);
}

.legal__section h2 {
  margin: 0 0 8px;
  font-size: 16px;
}

.legal__section p {
  margin: 0;
  color: var(--ep-text-secondary);
  font-size: 14px;
  line-height: 1.6;
}
</style>
