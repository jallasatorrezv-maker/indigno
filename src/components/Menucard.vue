<template>
<div class="menu-card" :style="{ borderTop: `5px solid ${item.color}` }">
 <ion-icon class="menu-card__icon" :icon="item.icon" :style="{ color: item.color }" />
 <span class="menu-card__name" :style="{ color: item.color }">
    {{ item.nombre }}
  </span>
</div>  
</template>
<script setup lang="ts">
import { IonIcon } from '@ionic/vue';
import { defineProps } from 'vue';

defineProps({
     item:{
        type:Object,
        required:true
     }
    })
</script>
    <style scoped>
.menu-card {
  aspect-ratio: 1;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(28, 61, 122, 0.1);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s;
}
.menu-card:hover {
  transform: scale(1.05);
}
.menu-card__icon {
  box-sizing: content-box;
  font-size: 48px;
  margin-bottom: 8px;
  padding: 12px;
  background-color: #f3e5e5;
  border-radius: 50%;
}
.menu-card__name {
  text-align: center;
  margin-top: 4px;
  font-size: 16px;
  font-weight: bold;
}
    </style>

