<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-button
          class="home-button"
          fill="clear"
          router-link="/home"
          slot="start"
          aria-label="Volver a la página principal"
        >
          <ion-icon :icon="homeOutline" slot="start" />
          Inicio
        </ion-button>
        <ion-title>Guardería</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding daycare-content">
      <section class="daycare-hero">
        <div>
          <p class="eyebrow">CUIDADO Y ACOMPAÑAMIENTO</p>
          <h1>Gestión de la guardería</h1>
          <p>Organiza las salas, los horarios y la asistencia de los niños.</p>
        </div>
        <ion-button class="add-button" @click="abrirRegistro">
          <ion-icon :icon="personAddOutline" slot="start" />
          Registrar niño
        </ion-button>
      </section>

      <section class="summary-grid" aria-label="Resumen de la guardería">
        <article class="summary-card">
          <span class="summary-icon children-icon">
            <ion-icon :icon="peopleOutline" aria-hidden="true" />
          </span>
          <div>
            <p>Niños registrados</p>
            <strong>{{ children.length }}</strong>
          </div>
        </article>
        <article class="summary-card">
          <span class="summary-icon rooms-icon">
            <ion-icon :icon="businessOutline" aria-hidden="true" />
          </span>
          <div>
            <p>Salas y niveles</p>
            <strong>{{ rooms.length }}</strong>
          </div>
        </article>
        <article class="summary-card">
          <span class="summary-icon attendance-icon">
            <ion-icon :icon="checkmarkCircleOutline" aria-hidden="true" />
          </span>
          <div>
            <p>Presentes en la fecha</p>
            <strong>{{ presentCount }}</strong>
          </div>
        </article>
        <article class="summary-card">
          <span class="summary-icon pending-icon">
            <ion-icon :icon="timeOutline" aria-hidden="true" />
          </span>
          <div>
            <p>Por confirmar</p>
            <strong>{{ pendingCount }}</strong>
          </div>
        </article>
      </section>

      <p v-if="storageNotice" class="storage-notice" role="status">{{ storageNotice }}</p>

      <section class="room-section" aria-label="Salas y niveles">
        <div class="section-heading">
          <div>
            <h2>Salas y niveles</h2>
            <p>Cada sala tiene 15 espacios. Abre una sala para registrar o editar sus fichas.</p>
          </div>
        </div>
        <div class="room-filters">
          <ion-button
            class="room-filter"
            :class="{ 'room-filter-active': selectedRoom === 'Todas' }"
            fill="clear"
            @click="selectedRoom = 'Todas'"
          >
            Todas <span>{{ children.length }}/{{ rooms.length * maxChildrenPerRoom }}</span>
          </ion-button>
          <ion-button
            v-for="room in rooms"
            :key="room.name"
            class="room-filter"
            :class="{ 'room-filter-active': selectedRoom === room.name }"
            fill="clear"
            @click="selectedRoom = room.name"
          >
            {{ room.name }} <span>{{ roomCount(room.name) }}/{{ maxChildrenPerRoom }}</span>
          </ion-button>
        </div>
        <div class="room-capacities">
          <details v-for="room in rooms" :key="room.name" class="room-capacity">
            <summary>
              <span>{{ room.name }}</span>
              <strong>{{ roomCount(room.name) }} de {{ maxChildrenPerRoom }} inscritos</strong>
            </summary>
            <div class="room-slots">
              <template v-for="slot in maxChildrenPerRoom" :key="`${room.name}-${slot}`">
                <button
                  v-if="childAtRoomSlot(room.name, slot)"
                  class="room-slot room-slot-filled"
                  type="button"
                  :aria-label="`Editar ficha de ${childAtRoomSlot(room.name, slot)?.name}`"
                  @click="editRoomSlot(room.name, slot)"
                >
                  <span class="slot-number">Espacio {{ slot }}</span>
                  <strong>{{ childAtRoomSlot(room.name, slot)?.name }}</strong>
                  <span>Editar ficha</span>
                </button>
                <button
                  v-else
                  class="room-slot room-slot-empty"
                  type="button"
                  :aria-label="`Registrar niño en el espacio ${slot} de ${room.name}`"
                  @click="abrirRegistroEnSala(room.name)"
                >
                  <span class="slot-number">Espacio {{ slot }}</span>
                  <strong>Disponible</strong>
                  <span>Registrar niño</span>
                </button>
              </template>
            </div>
          </details>
        </div>
      </section>

      <section class="children-section" aria-label="Lista de niños">
        <div class="list-toolbar">
          <div>
            <h2>{{ selectedRoom === 'Todas' ? 'Lista de niños' : selectedRoom }}</h2>
            <p>{{ visibleChildren.length }} registros</p>
          </div>
          <div class="list-filters">
            <ion-input
              v-model="selectedDate"
              class="date-filter"
              label="Fecha:"
              label-placement="stacked"
              fill="outline"
              type="date"
            />
            <ion-select
              v-model="selectedAttendance"
              class="attendance-filter"
              label="Asistencia:"
              label-placement="stacked"
              fill="outline"
              interface="popover"
            >
              <ion-select-option value="Todas">Todos los estados</ion-select-option>
              <ion-select-option value="Pendiente">Pendiente</ion-select-option>
              <ion-select-option value="Presente">Presente</ion-select-option>
              <ion-select-option value="Ausente">Ausente</ion-select-option>
            </ion-select>
            <ion-searchbar
              v-model="searchQuery"
              class="child-search"
              placeholder="Buscar niño o tutor"
              aria-label="Buscar niño o tutor"
              :debounce="150"
            />
          </div>
        </div>

        <div v-if="visibleChildren.length" class="children-list">
          <article v-for="child in visibleChildren" :key="child.id" class="child-card">
            <div class="child-avatar" aria-hidden="true">{{ initials(child.name) }}</div>
            <div class="child-details">
              <div class="child-name-row">
                <h3>{{ child.name }}</h3>
                <span class="attendance-badge" :class="`status-${getAttendance(child.id).toLowerCase()}`">
                  {{ getAttendance(child.id) }}
                </span>
              </div>
              <p class="child-room">{{ child.room }}</p>
              <p class="child-contact">
                Fecha de nacimiento: {{ child.birthDate ? formatBirthDate(child.birthDate) : 'Sin registrar' }}
              </p>
              <div class="child-meta">
                <span><ion-icon :icon="timeOutline" /> Ingreso {{ child.entryTime }}</span>
                <span><ion-icon :icon="exitOutline" /> Salida {{ child.exitTime }}</span>
                <span v-if="getDailyRecord(child.id)?.markedAt">
                  Asistencia registrada {{ formatTime(getDailyRecord(child.id)?.markedAt) }}
                </span>
              </div>
              <p class="child-contact">
                Tutor: {{ child.guardian || 'Sin registrar' }} · Teléfono:
                {{ child.guardianPhone || 'Sin registrar' }}
              </p>
              <p class="child-contact">Contacto de emergencia: {{ child.emergencyContact || 'Sin registrar' }}</p>
              <p class="child-contact">Personas autorizadas: {{ child.authorizedPickups || 'Sin registrar' }}</p>
              <p class="child-health">
                <strong>Alergias o cuidados:</strong> {{ child.allergies || 'Sin alergias registradas' }}
              </p>
              <p class="child-observations">Observaciones: {{ child.observations || 'Sin observaciones' }}</p>
              <div v-if="getDailyRecord(child.id)?.exitAt" class="pickup-record">
                Salida registrada a las {{ getDailyRecord(child.id)?.exitAt }} · Retiró:
                {{ getDailyRecord(child.id)?.pickedUpBy }}
              </div>
            </div>
            <div class="attendance-actions" :aria-label="`Asistencia de ${child.name}`">
              <ion-button
                class="mark-present"
                fill="clear"
                :aria-label="`Marcar presente a ${child.name}`"
                :disabled="Boolean(getDailyRecord(child.id)?.exitAt)"
                @click="setAttendance(child.id, 'Presente')"
              >
                <ion-icon :icon="checkmarkCircleOutline" slot="start" />
                Presente
              </ion-button>
              <ion-button
                class="mark-absent"
                fill="clear"
                :aria-label="`Marcar ausente a ${child.name}`"
                :disabled="Boolean(getDailyRecord(child.id)?.exitAt)"
                @click="setAttendance(child.id, 'Ausente')"
              >
                Ausente
              </ion-button>
              <ion-button
                v-if="getAttendance(child.id) === 'Presente' && !getDailyRecord(child.id)?.exitAt"
                class="mark-pickup"
                fill="clear"
                :aria-label="`Registrar retiro de ${child.name}`"
                @click="abrirSalida(child.id)"
              >
                <ion-icon :icon="exitOutline" slot="start" />
                Registrar salida
              </ion-button>
              <ion-button
                class="edit-child"
                fill="clear"
                :aria-label="`Editar registro de ${child.name}`"
                @click="abrirEdicion(child)"
              >
                Editar
              </ion-button>
            </div>
          </article>
        </div>
        <div v-else class="empty-state">
          <ion-icon :icon="peopleOutline" aria-hidden="true" />
          <h3>No hay niños en esta lista</h3>
          <p>Prueba otra búsqueda o registra un niño para esta sala.</p>
        </div>
      </section>

      <ion-modal :is-open="isModalOpen" class="child-modal" @did-dismiss="cerrarRegistro">
        <ion-header>
          <ion-toolbar class="modal-toolbar">
            <ion-title>{{ editingChildId ? 'Editar registro' : 'Registro del niño' }}</ion-title>
            <ion-button slot="end" fill="clear" aria-label="Cerrar" @click="cerrarRegistro">
              <ion-icon :icon="closeOutline" />
            </ion-button>
          </ion-toolbar>
        </ion-header>
        <ion-content class="ion-padding modal-content">
          <form class="child-form" @submit.prevent="registrarNino">
            <p class="form-intro">Ingresa los datos del niño, sus contactos y el horario de permanencia.</p>
            <ion-input
              v-model="form.name"
              label="Nombre completo:"
              label-placement="stacked"
              fill="outline"
              placeholder="Ej. Camila Pérez"
              required
              @ion-input="formError = ''"
            />
            <ion-input
              v-model="form.birthDate"
              label="Fecha de nacimiento:"
              label-placement="stacked"
              fill="outline"
              type="date"
              :required="!editingChildId"
            />
            <ion-select
              v-model="form.room"
              label="Sala o nivel:"
              label-placement="stacked"
              fill="outline"
              interface="popover"
              placeholder="Selecciona una sala"
              required
              @ion-change="formError = ''"
            >
              <ion-select-option
                v-for="room in rooms"
                :key="room.name"
                :value="room.name"
                :disabled="roomIsFull(room.name) && form.room !== room.name"
              >
                {{ room.name }}{{ roomIsFull(room.name) && form.room !== room.name ? ' (completa)' : '' }}
              </ion-select-option>
            </ion-select>
            <p class="capacity-hint">
              {{
                form.room
                  ? `${roomCount(form.room)}/${maxChildrenPerRoom} niños en ${form.room}`
                  : 'Cada sala admite hasta 15 niños.'
              }}
            </p>
            <div class="time-fields">
              <ion-input
                v-model="form.entryTime"
                label="Hora de ingreso:"
                label-placement="stacked"
                fill="outline"
                type="time"
                required
              />
              <ion-input
                v-model="form.exitTime"
                label="Hora de salida:"
                label-placement="stacked"
                fill="outline"
                type="time"
                required
              />
            </div>
            <ion-input
              v-model="form.guardian"
              label="Nombre del tutor:"
              label-placement="stacked"
              fill="outline"
              placeholder="Madre, padre o responsable"
              :required="!editingChildId"
            />
            <ion-input
              v-model="form.guardianPhone"
              label="Teléfono de contacto:"
              label-placement="stacked"
              fill="outline"
              type="tel"
              placeholder="Ej. 70000000"
              :required="!editingChildId"
            />
            <ion-input
              v-model="form.emergencyContact"
              label="Contacto de emergencia:"
              label-placement="stacked"
              fill="outline"
              type="tel"
              placeholder="Teléfono alternativo"
              :required="!editingChildId"
            />
            <ion-textarea
              v-model="form.authorizedPickups"
              label="Personas autorizadas para recoger:"
              label-placement="stacked"
              fill="outline"
              placeholder="Escribe los nombres separados por coma"
              :auto-grow="true"
              :rows="2"
              :required="!editingChildId"
            />
            <ion-textarea
              v-model="form.allergies"
              label="Alergias o cuidados de salud:"
              label-placement="stacked"
              fill="outline"
              placeholder="Solo información necesaria para el cuidado"
              :auto-grow="true"
              :rows="2"
            />
            <ion-textarea
              v-model="form.observations"
              label="Observaciones:"
              label-placement="stacked"
              fill="outline"
              placeholder="Indicaciones importantes para el cuidado"
              :auto-grow="true"
              :rows="3"
            />
            <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>
            <p class="privacy-note">
              Estos datos se guardan en este dispositivo. No ingreses información médica que no sea necesaria para el
              cuidado.
            </p>
            <ion-button class="save-button" type="submit" expand="block">
              {{ editingChildId ? 'Guardar cambios' : 'Guardar registro' }}
            </ion-button>
          </form>
        </ion-content>
      </ion-modal>

      <ion-modal :is-open="isPickupModalOpen" class="child-modal" @did-dismiss="cerrarSalida">
        <ion-header>
          <ion-toolbar class="modal-toolbar">
            <ion-title>Registrar retiro</ion-title>
            <ion-button slot="end" fill="clear" aria-label="Cerrar" @click="cerrarSalida">
              <ion-icon :icon="closeOutline" />
            </ion-button>
          </ion-toolbar>
        </ion-header>
        <ion-content class="ion-padding modal-content">
          <form class="child-form" @submit.prevent="registrarSalida">
            <p class="form-intro">Confirma la identidad de la persona autorizada antes de entregar al niño.</p>
            <p class="authorized-list">
              Autorizados:
              {{ pickupChild?.authorizedPickups || 'No hay nombres registrados; verifica con la familia.' }}
            </p>
            <ion-input
              v-model="pickupName"
              label="Nombre de quien retira:"
              label-placement="stacked"
              fill="outline"
              placeholder="Nombre completo"
              required
              @ion-input="pickupError = ''"
            />
            <p v-if="pickupError" class="form-error" role="alert">{{ pickupError }}</p>
            <ion-button class="save-button" type="submit" expand="block">
              Confirmar entrega y registrar hora
            </ion-button>
          </form>
        </ion-content>
      </ion-modal>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonModal,
  IonPage,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/vue';
import {
  businessOutline,
  checkmarkCircleOutline,
  closeOutline,
  exitOutline,
  homeOutline,
  peopleOutline,
  personAddOutline,
  timeOutline,
} from 'ionicons/icons';
import { computed, reactive, ref, watch } from 'vue';

defineOptions({ name: 'GuarderiaView' });

type Attendance = 'Pendiente' | 'Presente' | 'Ausente';
type DaycareChild = {
  id: number;
  name: string;
  birthDate: string;
  room: string;
  entryTime: string;
  exitTime: string;
  guardian: string;
  guardianPhone: string;
  emergencyContact: string;
  authorizedPickups: string;
  allergies: string;
  observations: string;
};
type AttendanceRecord = {
  status: Attendance;
  markedAt?: string;
  exitAt?: string;
  pickedUpBy?: string;
};

const localDateString = (date: Date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');

const rooms = [
  { name: 'Sala Lactantes', level: 'Lactantes' },
  { name: 'Sala Maternal', level: 'Maternal' },
  { name: 'Nivel Inicial', level: 'Inicial' },
];
const maxChildrenPerRoom = 15;

const storageKey = 'guarderia-management-v1';
const storageNotice = ref('');
const defaultChildren: DaycareChild[] = [
  {
    id: 1,
    name: 'Sofía Ramírez',
    birthDate: '',
    room: 'Sala Lactantes',
    entryTime: '08:00',
    exitTime: '16:00',
    guardian: 'Elena Ramírez',
    guardianPhone: '',
    emergencyContact: '',
    authorizedPickups: 'Elena Ramírez',
    allergies: '',
    observations: 'Avisar a su familia al momento de la salida.',
  },
  {
    id: 2,
    name: 'Daniel Mendoza',
    birthDate: '',
    room: 'Sala Maternal',
    entryTime: '08:30',
    exitTime: '15:30',
    guardian: 'Carlos Mendoza',
    guardianPhone: '',
    emergencyContact: '',
    authorizedPickups: 'Carlos Mendoza',
    allergies: '',
    observations: '',
  },
  {
    id: 3,
    name: 'Valentina Rojas',
    birthDate: '',
    room: 'Nivel Inicial',
    entryTime: '07:45',
    exitTime: '16:30',
    guardian: 'María Rojas',
    guardianPhone: '',
    emergencyContact: '',
    authorizedPickups: 'María Rojas',
    allergies: '',
    observations: '',
  },
];

const isDaycareChild = (value: unknown): value is DaycareChild => {
  if (!value || typeof value !== 'object') return false;
  const child = value as Record<string, unknown>;
  return (
    typeof child.id === 'number' &&
    typeof child.name === 'string' &&
    typeof child.birthDate === 'string' &&
    typeof child.room === 'string' &&
    typeof child.entryTime === 'string' &&
    typeof child.exitTime === 'string' &&
    typeof child.guardian === 'string' &&
    typeof child.guardianPhone === 'string' &&
    typeof child.emergencyContact === 'string' &&
    typeof child.authorizedPickups === 'string' &&
    typeof child.allergies === 'string' &&
    typeof child.observations === 'string'
  );
};

const isAttendanceRecord = (value: unknown): value is AttendanceRecord => {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return (
    ['Pendiente', 'Presente', 'Ausente'].includes(String(record.status)) &&
    (record.markedAt === undefined || typeof record.markedAt === 'string') &&
    (record.exitAt === undefined || typeof record.exitAt === 'string') &&
    (record.pickedUpBy === undefined || typeof record.pickedUpBy === 'string')
  );
};

const loadSavedData = (): { children: DaycareChild[]; attendanceRecords: Record<string, AttendanceRecord> } | null => {
  if (typeof window === 'undefined') return null;
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (!saved) return null;
    const parsed: unknown = JSON.parse(saved);
    if (!parsed || typeof parsed !== 'object') throw new Error('Formato inválido');
    const data = parsed as { children?: unknown; attendanceRecords?: unknown };
    if (
      !Array.isArray(data.children) ||
      !data.children.every(isDaycareChild) ||
      !data.attendanceRecords ||
      typeof data.attendanceRecords !== 'object' ||
      Array.isArray(data.attendanceRecords) ||
      !Object.values(data.attendanceRecords).every(isAttendanceRecord)
    ) {
      throw new Error('Formato inválido');
    }
    return {
      children: data.children,
      attendanceRecords: data.attendanceRecords as Record<string, AttendanceRecord>,
    };
  } catch {
    storageNotice.value = 'No se pudieron leer los datos guardados. Revisa el almacenamiento de este dispositivo.';
    return null;
  }
};

const savedData = loadSavedData();
const children = ref<DaycareChild[]>(savedData?.children ?? defaultChildren);
const attendanceRecords = ref<Record<string, AttendanceRecord>>(savedData?.attendanceRecords ?? {});

const isModalOpen = ref(false);
const isPickupModalOpen = ref(false);
const selectedRoom = ref('Todas');
const selectedAttendance = ref('Todas');
const selectedDate = ref(localDateString(new Date()));
const searchQuery = ref('');
const formError = ref('');
const pickupError = ref('');
const pickupName = ref('');
const pickupChildId = ref<number | null>(null);
const editingChildId = ref<number | null>(null);
const pickupChild = computed(() => children.value.find((child) => child.id === pickupChildId.value));
const form = reactive({
  name: '',
  birthDate: '',
  room: '',
  entryTime: '08:00',
  exitTime: '16:00',
  guardian: '',
  guardianPhone: '',
  emergencyContact: '',
  authorizedPickups: '',
  allergies: '',
  observations: '',
});

const visibleChildren = computed(() => {
  const query = searchQuery.value.trim().toLocaleLowerCase();
  return children.value.filter((child) => {
    const matchesRoom = selectedRoom.value === 'Todas' || child.room === selectedRoom.value;
    const matchesAttendance =
      selectedAttendance.value === 'Todas' || getAttendance(child.id) === selectedAttendance.value;
    const matchesQuery =
      !query ||
      child.name.toLocaleLowerCase().includes(query) ||
      child.room.toLocaleLowerCase().includes(query) ||
      child.guardian.toLocaleLowerCase().includes(query) ||
      child.guardianPhone.includes(query);
    return matchesRoom && matchesAttendance && matchesQuery;
  });
});

const presentCount = computed(() => children.value.filter((child) => getAttendance(child.id) === 'Presente').length);
const pendingCount = computed(() => children.value.filter((child) => getAttendance(child.id) === 'Pendiente').length);

watch(
  [children, attendanceRecords],
  () => {
    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({ children: children.value, attendanceRecords: attendanceRecords.value }),
      );
      if (storageNotice.value.startsWith('No se pudo guardar')) storageNotice.value = '';
    } catch {
      storageNotice.value = 'No se pudo guardar. Revisa el espacio disponible en este dispositivo.';
    }
  },
  { deep: true },
);

const roomCount = (roomName: string) => children.value.filter((child) => child.room === roomName).length;

const roomIsFull = (roomName: string) => roomCount(roomName) >= maxChildrenPerRoom;

const childAtRoomSlot = (roomName: string, slot: number) =>
  children.value.filter((child) => child.room === roomName)[slot - 1];

const attendanceKey = (childId: number, date = selectedDate.value) => `${date}:${childId}`;

const getDailyRecord = (childId: number, date = selectedDate.value) =>
  attendanceRecords.value[attendanceKey(childId, date)];

const getAttendance = (childId: number) => getDailyRecord(childId)?.status ?? 'Pendiente';

const formatTime = (dateTime?: string) =>
  dateTime ? new Date(dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';

const formatBirthDate = (date: string) => {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString();
};

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toLocaleUpperCase())
    .join('');

const abrirRegistro = () => {
  editingChildId.value = null;
  resetForm();
  formError.value = '';
  isModalOpen.value = true;
};

const abrirRegistroEnSala = (roomName: string) => {
  if (roomIsFull(roomName)) return;
  abrirRegistro();
  form.room = roomName;
};

const editRoomSlot = (roomName: string, slot: number) => {
  const child = childAtRoomSlot(roomName, slot);
  if (child) abrirEdicion(child);
};

const resetForm = () => {
  form.name = '';
  form.birthDate = '';
  form.room = '';
  form.entryTime = '08:00';
  form.exitTime = '16:00';
  form.guardian = '';
  form.guardianPhone = '';
  form.emergencyContact = '';
  form.authorizedPickups = '';
  form.allergies = '';
  form.observations = '';
};

const cerrarRegistro = () => {
  isModalOpen.value = false;
  editingChildId.value = null;
  resetForm();
  formError.value = '';
};

const abrirEdicion = (child: DaycareChild) => {
  editingChildId.value = child.id;
  form.name = child.name;
  form.birthDate = child.birthDate;
  form.room = child.room;
  form.entryTime = child.entryTime;
  form.exitTime = child.exitTime;
  form.guardian = child.guardian;
  form.guardianPhone = child.guardianPhone;
  form.emergencyContact = child.emergencyContact;
  form.authorizedPickups = child.authorizedPickups;
  form.allergies = child.allergies;
  form.observations = child.observations;
  formError.value = '';
  isModalOpen.value = true;
};

const registrarNino = () => {
  const name = form.name.trim();
  const existingChild = children.value.find((child) => child.id === editingChildId.value);
  if (!name || !form.room || !form.entryTime || !form.exitTime) {
    formError.value = 'Completa el nombre, sala y horarios para guardar la ficha.';
    return;
  }

  if (
    !existingChild &&
    (!form.birthDate ||
      !form.guardian.trim() ||
      !form.guardianPhone.trim() ||
      !form.emergencyContact.trim() ||
      !form.authorizedPickups.trim())
  ) {
    formError.value =
      'Para registrar una ficha nueva, completa nacimiento, tutor, teléfono, contacto de emergencia y personas autorizadas.';
    return;
  }

  if (form.exitTime <= form.entryTime) {
    formError.value = 'La hora de salida debe ser posterior a la hora de ingreso.';
    return;
  }

  if (roomCount(form.room) >= maxChildrenPerRoom && (!existingChild || existingChild.room !== form.room)) {
    formError.value = `La ${form.room} ya alcanzó el máximo de ${maxChildrenPerRoom} niños. Selecciona otra sala.`;
    return;
  }

  const childData = {
    name,
    birthDate: form.birthDate,
    room: form.room,
    entryTime: form.entryTime,
    exitTime: form.exitTime,
    guardian: form.guardian.trim(),
    guardianPhone: form.guardianPhone.trim(),
    emergencyContact: form.emergencyContact.trim(),
    authorizedPickups: form.authorizedPickups.trim(),
    allergies: form.allergies.trim(),
    observations: form.observations.trim(),
  };
  if (existingChild) {
    Object.assign(existingChild, childData);
  } else {
    children.value.push({
      id: Math.max(0, ...children.value.map((child) => child.id)) + 1,
      ...childData,
    });
  }
  selectedRoom.value = form.room;
  searchQuery.value = '';
  cerrarRegistro();
};

const setAttendance = (childId: number, attendance: Exclude<Attendance, 'Pendiente'>) => {
  const key = attendanceKey(childId);
  const currentRecord = attendanceRecords.value[key];
  if (currentRecord?.exitAt) return;
  attendanceRecords.value[key] = {
    status: attendance,
    markedAt: new Date().toISOString(),
  };
};

const abrirSalida = (childId: number) => {
  pickupChildId.value = childId;
  pickupName.value = '';
  pickupError.value = '';
  isPickupModalOpen.value = true;
};

const cerrarSalida = () => {
  isPickupModalOpen.value = false;
  pickupChildId.value = null;
  pickupName.value = '';
  pickupError.value = '';
};

const normalizeName = (name: string) =>
  name
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase();

const registrarSalida = () => {
  const child = children.value.find((item) => item.id === pickupChildId.value);
  const name = pickupName.value.trim();
  if (!child || !name) {
    pickupError.value = 'Ingresa el nombre de quien retira al niño.';
    return;
  }

  const authorizedPeople = child.authorizedPickups
    .split(/[,;\n]/)
    .map(normalizeName)
    .filter(Boolean);
  if (authorizedPeople.length && !authorizedPeople.includes(normalizeName(name))) {
    pickupError.value =
      'Ese nombre no está en la lista. Verifica la autorización con la familia antes de entregar al niño.';
    return;
  }

  const key = attendanceKey(child.id);
  const record = attendanceRecords.value[key];
  if (!record || record.status !== 'Presente') {
    pickupError.value = 'Marca al niño como presente antes de registrar su salida.';
    return;
  }

  attendanceRecords.value[key] = {
    ...record,
    exitAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
    pickedUpBy: name,
  };
  cerrarSalida();
};
</script>

<style scoped>
.daycare-content {
  --background: #f3f6fb;
}

.daycare-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin: 8px 0 20px;
  padding: clamp(24px, 4vw, 36px);
  border-radius: 20px;
  background: linear-gradient(120deg, #315c49 0%, #4f896c 100%);
  box-shadow: 0 12px 28px rgba(37, 91, 62, 0.18);
}

.eyebrow {
  margin: 0 0 10px;
  color: #ccebd8;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.1em;
}

.daycare-hero h1 {
  margin: 0;
  color: #fff;
  font-size: clamp(1.5rem, 4vw, 2rem);
}

.daycare-hero p:last-child {
  margin: 10px 0 0;
  color: #e0f0e5;
}

.add-button {
  --background: #fff;
  --border-radius: 10px;
  --color: #315c49;
  flex-shrink: 0;
  font-weight: 600;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.summary-card {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 100px;
  padding: 18px 20px;
  border: 1px solid #e8edf5;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 5px 18px rgba(27, 44, 75, 0.04);
}

.summary-icon {
  display: grid;
  flex: 0 0 48px;
  width: 48px;
  height: 48px;
  place-items: center;
  border-radius: 14px;
  font-size: 23px;
}

.children-icon {
  background: #eaf1ff;
  color: #2866b2;
}

.rooms-icon {
  background: #fff2e5;
  color: #a45b16;
}

.attendance-icon {
  background: #e9f6f0;
  color: #28845b;
}

.pending-icon {
  background: #fff4dc;
  color: #8a6413;
}

.storage-notice {
  margin: 0 0 18px;
  padding: 12px 16px;
  border: 1px solid #e8c77d;
  border-radius: 10px;
  background: #fff8e8;
  color: #705517;
  font-size: 0.88rem;
}

.summary-card p {
  margin: 0 0 5px;
  color: #7c8798;
  font-size: 0.82rem;
}

.summary-card strong {
  color: #263247;
  font-size: 1.4rem;
}

.room-section,
.children-section {
  margin-bottom: 20px;
  padding: 22px;
  border: 1px solid #e8ecf3;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 8px 28px rgba(27, 44, 75, 0.05);
}

.section-heading h2,
.list-toolbar h2 {
  margin: 0;
  color: #202b3c;
  font-size: 1rem;
  font-weight: 700;
}

.section-heading p,
.list-toolbar p {
  margin: 5px 0 0;
  color: #7c8798;
  font-size: 0.82rem;
}

.capacity-hint {
  margin: -8px 0 0;
  color: #64748b;
  font-size: 0.8rem;
}

.room-capacities {
  display: grid;
  gap: 10px;
  margin-top: 16px;
}

.room-capacity {
  overflow: hidden;
  border: 1px solid #e6ebf2;
  border-radius: 12px;
  background: #fbfcfe;
}

.room-capacity summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  color: #263247;
  cursor: pointer;
  font-weight: 600;
  list-style-position: inside;
}

.room-capacity summary strong {
  color: #64748b;
  font-size: 0.82rem;
}

.room-slots {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 8px;
  padding: 0 12px 12px;
}

.room-slot {
  display: grid;
  min-width: 0;
  min-height: 82px;
  align-content: center;
  gap: 4px;
  padding: 9px;
  border: 1px solid #e0e7ef;
  border-radius: 9px;
  background: #fff;
  color: #334155;
  cursor: pointer;
  text-align: left;
}

.room-slot:hover,
.room-slot:focus-visible {
  border-color: #4f896c;
  outline: 2px solid rgba(79, 137, 108, 0.2);
}

.room-slot-filled {
  border-color: #c8e3d2;
  background: #f1f8f3;
}

.room-slot-empty {
  border-style: dashed;
  color: #64748b;
}

.room-slot strong {
  overflow: hidden;
  color: #263247;
  font-size: 0.82rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.room-slot > span:last-child {
  font-size: 0.72rem;
}

.slot-number {
  color: #7c8798;
  font-size: 0.7rem;
  font-weight: 600;
}

.room-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}

.room-filter {
  --background: #f3f6fb;
  --border-radius: 999px;
  --color: #425168;
  --padding-start: 14px;
  --padding-end: 14px;
  margin: 0;
  font-weight: 600;
}

.room-filter span {
  display: inline-grid;
  min-width: 22px;
  height: 22px;
  margin-inline-start: 7px;
  padding: 0 5px;
  place-items: center;
  border-radius: 999px;
  background: #fff;
  font-size: 0.75rem;
}

.room-filter-active {
  --background: #315c49;
  --color: #fff;
}

.list-toolbar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;
}

.list-filters {
  display: flex;
  align-items: flex-end;
  gap: 10px;
}

.date-filter,
.attendance-filter {
  width: 170px;
  --background: #f5f7fb;
  --border-color: #e1e6ef;
  --border-radius: 10px;
  --color: #263247;
}

.attendance-filter {
  width: 190px;
}

.child-search {
  max-width: 290px;
  padding: 0;
  --color: #263247;
  --background: #f5f7fb;
  --border-radius: 10px;
  --box-shadow: none;
  --placeholder-color: #7c8798;
  --icon-color: #7c8798;
}

.children-list {
  display: grid;
}

.child-card {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 16px 4px;
  border-top: 1px solid #edf0f5;
}

.child-avatar {
  display: grid;
  flex: 0 0 44px;
  width: 44px;
  height: 44px;
  place-items: center;
  border-radius: 14px;
  background: #e9f6f0;
  color: #267c56;
  font-size: 0.9rem;
  font-weight: 700;
}

.child-details {
  flex: 1;
  min-width: 0;
}

.child-name-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.child-name-row h3 {
  margin: 0;
  color: #263247;
  font-size: 0.96rem;
  font-weight: 600;
}

.attendance-badge {
  padding: 4px 9px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
}

.status-pendiente {
  background: #fff4dc;
  color: #8a6413;
}

.status-presente {
  background: #e4f5eb;
  color: #24744d;
}

.status-ausente {
  background: #fde9e8;
  color: #a53d39;
}

.child-room {
  margin: 5px 0 0;
  color: #596b84;
  font-size: 0.84rem;
  font-weight: 600;
}

.child-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 8px;
  color: #7c8798;
  font-size: 0.8rem;
}

.child-meta span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.child-meta ion-icon {
  font-size: 15px;
}

.child-contact,
.child-observations {
  margin: 7px 0 0;
  color: #596347;
  font-size: 0.82rem;
}

.child-observations {
  color: #7c8798;
  font-style: italic;
}

.child-health {
  margin: 7px 0 0;
  padding: 8px 10px;
  border-left: 3px solid #d88a3d;
  border-radius: 4px;
  background: #fff8ed;
  color: #70491e;
  font-size: 0.82rem;
}

.pickup-record {
  margin-top: 8px;
  color: #24744d;
  font-size: 0.82rem;
  font-weight: 600;
}

.attendance-actions {
  display: flex;
  flex-shrink: 0;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 4px;
  max-width: 290px;
}

.attendance-actions ion-button {
  --border-radius: 8px;
  margin: 0;
  font-size: 0.76rem;
}

.mark-present {
  --color: #24744d;
}

.mark-absent {
  --color: #a53d39;
}

.mark-pickup {
  --color: #315c49;
}

.edit-child {
  --color: #425168;
}

.empty-state {
  display: grid;
  justify-items: center;
  padding: 36px 16px;
  color: #7c8798;
  text-align: center;
}

.empty-state ion-icon {
  margin-bottom: 12px;
  color: #9aa8be;
  font-size: 32px;
}

.empty-state h3 {
  margin: 0;
  color: #354156;
  font-size: 1rem;
}

.empty-state p {
  margin: 8px 0 0;
  font-size: 0.88rem;
}

.home-button {
  --background: rgba(var(--ion-color-primary-rgb), 0.1);
  --border-radius: 999px;
  --color: var(--ion-color-primary);
  --padding-start: 12px;
  --padding-end: 14px;
  margin-inline-start: 8px;
  font-weight: 600;
}

.home-button ion-icon {
  font-size: 18px;
}

ion-modal.child-modal {
  --background: #f4f7f2;
  --border-radius: 20px;
  --box-shadow: 0 18px 48px rgba(32, 43, 26, 0.28);
}

.modal-toolbar {
  --background: #315c49;
  --color: #fff;
}

.modal-toolbar ion-button {
  --color: #fff;
}

.modal-content {
  --background: #f4f7f2;
}

.child-form {
  display: grid;
  gap: 16px;
  padding-top: 8px;
}

.form-intro {
  margin: 0 0 4px;
  color: #596347;
  line-height: 1.5;
}

.authorized-list {
  margin: 0;
  padding: 12px;
  border-radius: 10px;
  background: #e9f6f0;
  color: #315c49;
  font-size: 0.88rem;
  line-height: 1.5;
}

.privacy-note {
  margin: 0;
  color: #7c6a45;
  font-size: 0.78rem;
  line-height: 1.45;
}

.child-form ion-input,
.child-form ion-select,
.child-form ion-textarea {
  --background: #fff;
  --border-color: #b7c9bc;
  --border-radius: 10px;
  --color: #263247;
  --highlight-color-focused: #315c49;
  --label-color: #596347;
  --placeholder-color: #7c8798;
  --placeholder-opacity: 1;
}

.child-form ion-select {
  width: 100%;
  min-height: 56px;
  padding: 12px;
}

.child-form ion-select::part(text) {
  color: #263247;
  opacity: 1;
}

.child-form ion-select::part(placeholder) {
  color: #7c8798;
  opacity: 1;
}

.child-form ion-input::part(native),
.child-form ion-textarea::part(native) {
  color: #263247;
}

.time-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.form-error {
  margin: -8px 0 0;
  color: var(--ion-color-danger);
  font-size: 0.85rem;
}

.save-button {
  --background: #315c49;
  --border-radius: 10px;
  margin-top: 4px;
  font-weight: 600;
}

@media (max-width: 700px) {
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .summary-card {
    min-height: 78px;
  }

  .child-card {
    flex-wrap: wrap;
  }

  .child-details {
    flex-basis: calc(100% - 60px);
  }

  .attendance-actions {
    margin-left: 58px;
    justify-content: flex-start;
    max-width: calc(100% - 58px);
  }

  .room-slots {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 520px) {
  .daycare-hero {
    align-items: stretch;
    flex-direction: column;
  }

  .add-button {
    align-self: flex-start;
  }

  .room-section,
  .children-section {
    padding: 16px;
  }

  .list-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .list-filters {
    align-items: stretch;
    flex-direction: column;
  }

  .date-filter,
  .attendance-filter {
    width: 100%;
  }

  .child-search {
    max-width: none;
  }

  .summary-grid {
    grid-template-columns: 1fr;
  }

  .room-capacity summary {
    align-items: flex-start;
    flex-direction: column;
    gap: 5px;
  }

  .room-slots {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .time-fields {
    grid-template-columns: 1fr;
  }
}
</style>
