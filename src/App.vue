<script setup>
import { RouterView } from 'vue-router'
import ToastContainer from './components/ToastContainer.vue'
</script>

<template>
  <div id="app" class="min-h-screen bg-cream">
    <RouterView />
    <ToastContainer />
  </div>
</template>

<style>
#app {
  min-height: 100vh;
}
</style>
