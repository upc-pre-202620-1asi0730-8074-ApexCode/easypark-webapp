<script setup>
import {watch} from "vue";
import {useI18n} from "vue-i18n";
import Layout from "./shared/presentation/components/layout.vue";

const {locale} = useI18n();

// Keep <html lang> in sync with the active locale for assistive technology.
watch(
    locale,
    (value) => {
      document.documentElement.setAttribute("lang", value);
    },
    {immediate: true}
);
</script>

<template>
  <layout/>
</template>
