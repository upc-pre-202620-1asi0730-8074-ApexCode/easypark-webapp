<script setup>
import {onBeforeUnmount, onMounted, ref, shallowRef, watch} from "vue";
import {useI18n} from "vue-i18n";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const props = defineProps({
  facilities: {
    type: Array,
    default: () => []
  },
  selectedId: {
    type: [String, Number],
    default: null
  },
  height: {
    type: String,
    default: "500px"
  },
  showLocate: {
    type: Boolean,
    default: true
  }
});

const emit = defineEmits(["select"]);

const {t} = useI18n();

// Lima city center, used when no facility has coordinates.
const LIMA_CENTER = [-12.0464, -77.0428];

const mapElement = ref(null);
const map = shallowRef(null);
const markersLayer = shallowRef(null);
const userMarker = shallowRef(null);
const locating = ref(false);
const locateError = ref(null);

const isFinite = (value) => Number.isFinite(Number(value));

function locatable() {
  return props.facilities.filter(
      (facility) => isFinite(facility.latitude) && isFinite(facility.longitude)
  );
}

function markerIcon(facility) {
  const selected = props.selectedId != null &&
      String(facility.id) === String(props.selectedId);
  const full = facility.availableSpots === 0;
  const color = selected ? "#2563eb" : full ? "#dc2626" : "#16a34a";
  const letter = (facility.name || "?").charAt(0).toUpperCase();
  return L.divIcon({
    className: "ep-map-pin",
    html: `<span style="display:grid;place-items:center;width:34px;height:34px;border-radius:999px;` +
        `background:${color};color:#fff;font-weight:700;font-family:Inter,sans-serif;` +
        `box-shadow:0 2px 6px rgba(0,0,0,.35);border:2px solid #fff;">${letter}</span>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -18]
  });
}

function renderMarkers() {
  if (!map.value) return;
  if (!markersLayer.value) {
    markersLayer.value = L.layerGroup().addTo(map.value);
  }
  markersLayer.value.clearLayers();

  const list = locatable();
  if (!list.length) {
    map.value.setView(LIMA_CENTER, 12);
    return;
  }

  const points = [];
  for (const facility of list) {
    const lat = Number(facility.latitude);
    const lng = Number(facility.longitude);
    points.push([lat, lng]);

    const rate = Number(facility.hourlyRate);
    const availability = facility.availableSpots === 0
        ? t("map.full")
        : `${facility.availableSpots} ${t("map.spacesFree")}`;

    const marker = L.marker([lat, lng], {
      icon: markerIcon(facility),
      title: facility.name,
      keyboard: true,
      alt: facility.name
    });

    marker.bindPopup(
        `<strong>${escapeHtml(facility.name)}</strong><br>` +
        `<span>${escapeHtml(facility.address ?? "")}</span><br>` +
        `<span>${availability}` +
        (Number.isFinite(rate) ? ` · S/ ${rate.toFixed(2)}/h` : "") +
        `</span>`
    );

    marker.on("click", () => emit("select", facility.id));
    marker.addTo(markersLayer.value);
  }

  if (points.length === 1) {
    map.value.setView(points[0], 15);
  } else {
    map.value.fitBounds(L.latLngBounds(points).pad(0.25));
  }
}

function escapeHtml(value) {
  return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
}

function locateMe() {
  if (!navigator.geolocation) {
    locateError.value = t("map.locateUnsupported");
    return;
  }
  locating.value = true;
  locateError.value = null;
  navigator.geolocation.getCurrentPosition(
      (position) => {
        locating.value = false;
        const {latitude, longitude} = position.coords;
        if (!map.value) return;
        if (userMarker.value) {
          map.value.removeLayer(userMarker.value);
        }
        userMarker.value = L.marker([latitude, longitude], {
          icon: L.divIcon({
            className: "ep-map-user",
            html: `<span style="display:block;width:18px;height:18px;border-radius:999px;` +
                `background:#2563eb;border:3px solid #fff;box-shadow:0 0 0 4px rgba(37,99,235,.35);"></span>`,
            iconSize: [18, 18],
            iconAnchor: [9, 9]
          }),
          title: t("map.youAreHere"),
          alt: t("map.youAreHere")
        }).addTo(map.value);
        userMarker.value.bindPopup(t("map.youAreHere"));
        map.value.setView([latitude, longitude], 14);
      },
      () => {
        locating.value = false;
        locateError.value = t("map.locateError");
      },
      {enableHighAccuracy: true, timeout: 10000, maximumAge: 60000}
  );
}

onMounted(() => {
  map.value = L.map(mapElement.value, {
    scrollWheelZoom: true,
    attributionControl: true
  }).setView(LIMA_CENTER, 12);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(map.value);

  renderMarkers();
});

onBeforeUnmount(() => {
  if (map.value) {
    map.value.remove();
    map.value = null;
  }
});

watch(() => props.facilities, renderMarkers, {deep: true});
watch(() => props.selectedId, renderMarkers);
</script>

<template>
  <div class="facility-map" :style="{height}">
    <div
        ref="mapElement"
        class="facility-map__canvas"
        role="application"
        :aria-label="t('map.ariaLabel')"></div>

    <button
        v-if="showLocate"
        type="button"
        class="facility-map__locate"
        :disabled="locating"
        @click="locateMe">
      <i
          :class="locating ? 'pi pi-spin pi-spinner' : 'pi pi-compass'"
          aria-hidden="true"></i>
      {{ t('map.locate') }}
    </button>

    <p
        v-if="locateError"
        class="facility-map__error"
        role="alert">
      {{ locateError }}
    </p>
  </div>
</template>

<style scoped>
.facility-map {
  position: relative;
  width: 100%;
  overflow: hidden;
  border: 1px solid var(--ep-border);
  border-radius: 12px;
}

.facility-map__canvas {
  width: 100%;
  height: 100%;
}

.facility-map__locate {
  position: absolute;
  z-index: 500;
  top: 12px;
  right: 12px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 12px;
  border: 1px solid var(--ep-border);
  border-radius: 8px;
  background: var(--ep-surface);
  color: var(--ep-text-primary);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0, 0, 0, .12);
}

.facility-map__locate:disabled {
  opacity: .7;
  cursor: progress;
}

.facility-map__error {
  position: absolute;
  z-index: 500;
  left: 12px;
  bottom: 12px;
  margin: 0;
  padding: 7px 11px;
  border-radius: 8px;
  background: var(--ep-danger-bg);
  color: var(--ep-danger);
  font-size: 12px;
}
</style>

<style>
.ep-map-pin,
.ep-map-user {
  background: transparent;
  border: 0;
}

.leaflet-popup-content {
  font-family: Inter, sans-serif;
  font-size: 12px;
  line-height: 1.5;
}
</style>
