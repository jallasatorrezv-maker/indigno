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
        <ion-title>Estudiantes</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding students-content">
      <section class="students-hero">
        <div class="hero-copy">
          <p class="eyebrow">GESTIÓN ACADÉMICA</p>
          <h1>Directorio de estudiantes</h1>
          <p>Gestiona la información académica desde un solo lugar.</p>
        </div>
        <div class="hero-actions">
          <span class="hero-total">
            <ion-icon :icon="peopleOutline" aria-hidden="true" />
            {{ students.length }} registrados
          </span>
          <ion-button class="add-button" @click="isModalOpen = true">
            <ion-icon :icon="personAddOutline" slot="start" />
            Añadir estudiante
          </ion-button>
        </div>
      </section>

      <section class="summary-grid" aria-label="Resumen de estudiantes">
        <article class="summary-card">
          <span class="summary-icon students-summary-icon">
            <ion-icon :icon="peopleOutline" aria-hidden="true" />
          </span>
          <div>
            <p>Total de estudiantes</p>
            <strong>{{ students.length }}</strong>
          </div>
        </article>
        <article class="summary-card">
          <span class="summary-icon courses-summary-icon">
            <ion-icon :icon="schoolOutline" aria-hidden="true" />
          </span>
          <div>
            <p>Cursos registrados</p>
            <strong>{{ courseCount }}</strong>
          </div>
        </article>
      </section>

      <section class="student-directory" aria-label="Directorio de estudiantes">
        <div class="directory-toolbar">
          <div class="directory-title">
            <div>
              <h2>Estudiantes registrados</h2>
              <p>Listado completo de alumnos</p>
            </div>
            <span class="student-count">{{ filteredStudents.length }}</span>
          </div>
          <ion-searchbar
            v-model="searchQuery"
            class="student-search"
            placeholder="Buscar estudiante"
            aria-label="Buscar estudiante"
            :debounce="150"
          />
        </div>

        <div v-if="filteredStudents.length" class="student-list">
          <article v-for="student in filteredStudents" :key="student.id" class="student-card">
            <div class="student-avatar" aria-hidden="true">
              {{ initials(student.name) }}
            </div>
            <div class="student-info">
              <h3><span>Nombre:</span> {{ student.name }}</h3>
              <p><span>Curso:</span> {{ student.course }}</p>
              <p><span>Paralelo:</span> {{ student.parallel }}</p>
              <p><span>Turno:</span> {{ student.shift }}</p>
            </div>
            <ion-icon class="student-icon" :icon="schoolOutline" aria-hidden="true" />
          </article>
        </div>
        <div v-else class="empty-state">
          <ion-icon :icon="schoolOutline" aria-hidden="true" />
          <h3>No se encontraron estudiantes</h3>
          <p>Prueba con otro nombre o añade un nuevo registro.</p>
        </div>
      </section>

      <ion-modal :is-open="isModalOpen" class="student-modal" @did-dismiss="cerrarModal">
        <ion-header>
          <ion-toolbar class="modal-toolbar">
            <ion-title>Nuevo estudiante</ion-title>
            <ion-button slot="end" fill="clear" aria-label="Cerrar" @click="cerrarModal">
              <ion-icon :icon="closeOutline" />
            </ion-button>
          </ion-toolbar>
        </ion-header>
        <ion-content class="ion-padding modal-content">
          <form class="student-form" @submit.prevent="agregarEstudiante">
            <p class="form-intro">Completa los datos para añadir un estudiante al directorio.</p>
            <ion-input
              v-model="newStudentName"
              label="Nombre:"
              label-placement="stacked"
              fill="outline"
              placeholder="Ej. María García"
              required
              @ion-input="formError = ''"
            />
            <ion-select
              v-model="newStudentCourse"
              label="Curso:"
              label-placement="stacked"
              fill="outline"
              interface="popover"
              placeholder="Selecciona un curso"
              required
              @ion-change="formError = ''"
            >
              <ion-select-option v-for="course in courses" :key="course" :value="course">
                {{ course }}
              </ion-select-option>
            </ion-select>
            <ion-select
              v-model="newStudentParallel"
              label="Paralelo:"
              label-placement="stacked"
              fill="outline"
              interface="popover"
              placeholder="Selecciona un paralelo"
              required
              @ion-change="formError = ''"
            >
              <ion-select-option v-for="parallel in parallels" :key="parallel" :value="parallel">
                {{ parallel }}
              </ion-select-option>
            </ion-select>
            <ion-select
              v-model="newStudentShift"
              label="Turno:"
              label-placement="stacked"
              fill="outline"
              interface="popover"
              placeholder="Selecciona mañana o tarde"
              required
              @ion-change="formError = ''"
            >
              <ion-select-option value="Mañana">Mañana</ion-select-option>
              <ion-select-option value="Tarde">Tarde</ion-select-option>
            </ion-select>
            <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>
            <ion-button class="save-button" type="submit" expand="block"> Agregar estudiante </ion-button>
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
  IonTitle,
  IonToolbar,
} from '@ionic/vue';
import { closeOutline, homeOutline, peopleOutline, personAddOutline, schoolOutline } from 'ionicons/icons';
import { computed, ref } from 'vue';

defineOptions({ name: 'EstudiantesView' });

const students = ref([
  { id: 1, name: 'Ana López', course: '1ro de secundaria', parallel: 'A', shift: 'Mañana' },
  { id: 2, name: 'Mateo Flores', course: '2do de secundaria', parallel: 'B', shift: 'Tarde' },
  { id: 3, name: 'Lucía Fernández', course: '3ro de secundaria', parallel: 'A', shift: 'Mañana' },
]);
const courses = [
  '1ro de primaria',
  '2do de primaria',
  '3ro de primaria',
  '4to de primaria',
  '5to de primaria',
  '6to de primaria',
  '1ro de secundaria',
  '2do de secundaria',
  '3ro de secundaria',
  '4to de secundaria',
  '5to de secundaria',
  '6to de secundaria',
];
const parallels = ['A', 'B', 'C', 'D'];
const isModalOpen = ref(false);
const newStudentName = ref('');
const newStudentCourse = ref('');
const newStudentParallel = ref('');
const newStudentShift = ref('');
const searchQuery = ref('');
const formError = ref('');

const filteredStudents = computed(() => {
  const query = searchQuery.value.trim().toLocaleLowerCase();
  if (!query) return students.value;

  return students.value.filter(
    (student) =>
      student.name.toLocaleLowerCase().includes(query) ||
      student.course.toLocaleLowerCase().includes(query) ||
      student.parallel.toLocaleLowerCase().includes(query) ||
      student.shift.toLocaleLowerCase().includes(query),
  );
});

const courseCount = computed(() => new Set(students.value.map((student) => student.course)).size);

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toLocaleUpperCase())
    .join('');

const cerrarModal = () => {
  isModalOpen.value = false;
  newStudentName.value = '';
  newStudentCourse.value = '';
  newStudentParallel.value = '';
  newStudentShift.value = '';
  formError.value = '';
};

const agregarEstudiante = () => {
  const name = newStudentName.value.trim();
  const course = newStudentCourse.value;
  const parallel = newStudentParallel.value;
  const shift = newStudentShift.value;

  if (!name || !course || !parallel || !shift) {
    formError.value = 'Completa el nombre y selecciona curso, paralelo y turno para continuar.';
    return;
  }

  students.value.push({
    id: Math.max(0, ...students.value.map((student) => student.id)) + 1,
    name,
    course,
    parallel,
    shift,
  });
  cerrarModal();
};
</script>

<style scoped>
.students-content {
  --background: #f3f6fb;
}

.students-hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin: 8px 0 20px;
  padding: clamp(24px, 4vw, 36px);
  border-radius: 20px;
  background: linear-gradient(120deg, #173b71 0%, #2866b2 100%);
  box-shadow: 0 12px 28px rgba(27, 73, 132, 0.18);
}

.eyebrow {
  margin: 0 0 10px;
  color: #bcd6ff;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.1em;
}

.hero-copy h1 {
  margin: 0;
  color: #fff;
  font-size: clamp(1.55rem, 4vw, 2rem);
  font-weight: 700;
}

.hero-copy > p:last-child {
  margin: 10px 0 0;
  color: #d7e5f8;
}

.hero-actions {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 18px;
}

.hero-total {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #edf4ff;
  font-size: 0.88rem;
  font-weight: 600;
  white-space: nowrap;
}

.hero-total ion-icon {
  font-size: 19px;
}

.add-button {
  --background: #fff;
  --border-radius: 10px;
  --color: #204e88;
  --box-shadow: 0 4px 12px rgba(8, 29, 59, 0.15);
  font-weight: 600;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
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

.students-summary-icon {
  background: #eaf1ff;
  color: #2866b2;
}

.courses-summary-icon {
  background: #e9f6f0;
  color: #28845b;
}

.summary-card p {
  margin: 0 0 5px;
  color: #7c8798;
  font-size: 0.82rem;
}

.summary-card strong {
  color: #263247;
  font-size: 1.4rem;
  font-weight: 700;
}

.student-directory {
  padding: 22px;
  border: 1px solid #e8ecf3;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 8px 28px rgba(27, 44, 75, 0.05);
}

.directory-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;
}

.directory-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.directory-title h2 {
  margin: 0;
  color: #202b3c;
  font-size: 1rem;
  font-weight: 700;
}

.directory-title p {
  margin: 5px 0 0;
  color: #7c8798;
  font-size: 0.8rem;
}

.student-count {
  display: inline-grid;
  min-width: 26px;
  height: 26px;
  padding: 0 7px;
  place-items: center;
  border-radius: 999px;
  background: #edf3ff;
  color: var(--ion-color-primary);
  font-size: 0.78rem;
  font-weight: 700;
}

.student-search {
  max-width: 290px;
  padding: 0;
  --background: #f5f7fb;
  --border-radius: 10px;
  --box-shadow: none;
  --placeholder-color: #7c8798;
  --icon-color: #7c8798;
}

.student-list {
  display: grid;
}

.student-card {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 76px;
  padding: 12px 4px;
  border-top: 1px solid #edf0f5;
}

.student-avatar {
  display: grid;
  flex: 0 0 44px;
  width: 44px;
  height: 44px;
  place-items: center;
  border-radius: 14px;
  background: #eaf0ff;
  color: var(--ion-color-primary);
  font-size: 0.9rem;
  font-weight: 700;
}

.student-card:nth-child(3n + 2) .student-avatar {
  background: #e9f6f0;
  color: #267c56;
}

.student-card:nth-child(3n) .student-avatar {
  background: #fff2e5;
  color: #a45b16;
}

.student-info {
  flex: 1;
  min-width: 0;
}

.student-info h3 {
  overflow: hidden;
  margin: 0;
  color: #263247;
  font-size: 0.96rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.student-info p {
  margin: 5px 0 0;
  color: #7c8798;
  font-size: 0.84rem;
}

.student-icon {
  color: #a1aabc;
  font-size: 20px;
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

ion-modal.student-modal {
  --background: #f0f2e7;
  --border-radius: 20px;
  --box-shadow: 0 18px 48px rgba(32, 43, 26, 0.28);
}

.modal-toolbar {
  --background: #687743;
  --color: #fff;
}

.modal-toolbar ion-button {
  --color: #fff;
}

.modal-content {
  --background: #f0f2e7;
}

.student-form {
  display: grid;
  gap: 16px;
  padding-top: 8px;
}

.form-intro {
  margin: 0 0 4px;
  color: #596347;
  line-height: 1.5;
}

.student-form ion-input,
.student-form ion-select {
  --background: #fff;
  --border-color: #b7c09e;
  --border-radius: 10px;
  --color: #263247;
  --highlight-color-focused: #2866b2;
  --label-color: #596347;
  --placeholder-color: #7c8798;
  --placeholder-opacity: 1;
}

.student-form ion-input::part(native) {
  color: #263247;
}

.student-form ion-select {
  color: #263247;
  width: 100%;
  min-height: 56px;
  padding: 12px;
}

.student-form ion-select::part(text) {
  color: #263247;
  opacity: 1;
}

.student-form ion-select::part(placeholder) {
  color: #7c8798;
  opacity: 1;
}

.form-error {
  margin: -8px 0 0;
  color: var(--ion-color-danger);
  font-size: 0.85rem;
}

.save-button {
  --border-radius: 10px;
  margin-top: 4px;
  font-weight: 600;
}

.home-button {
  --background: rgba(var(--ion-color-primary-rgb), 0.1);
  --border-radius: 999px;
  --color: var(--ion-color-primary);
  --padding-start: 12px;
  --padding-end: 14px;
  font-weight: 600;
  margin-inline-start: 8px;
}

.home-button ion-icon {
  font-size: 18px;
}

@media (max-width: 520px) {
  .students-hero {
    flex-direction: column;
    align-items: stretch;
  }

  .hero-actions {
    flex-wrap: wrap;
    justify-content: space-between;
  }

  .summary-grid {
    gap: 10px;
  }

  .summary-card {
    align-items: flex-start;
    flex-direction: column;
    gap: 10px;
    padding: 14px;
  }

  .summary-icon {
    flex-basis: 40px;
    width: 40px;
    height: 40px;
  }

  .summary-card strong {
    font-size: 1.2rem;
  }

  .student-directory {
    padding: 16px;
  }

  .directory-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .student-search {
    max-width: none;
  }
}
</style>
