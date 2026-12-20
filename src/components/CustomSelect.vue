<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps<{
  modelValue: string
  options: readonly string[]
  id: string
  placeholder?: string
  required?: boolean
  name?: string
  /** Show a type-to-filter field when the menu is open */
  searchable?: boolean
  searchPlaceholder?: string
}>()

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const open = ref(false)
const query = ref('')
const root = ref<HTMLElement | null>(null)
const listEl = ref<HTMLElement | null>(null)
const searchEl = ref<HTMLInputElement | null>(null)
const activeIndex = ref(-1)

const display = computed(() => props.modelValue || props.placeholder || 'Select…')
const hasValue = computed(() => Boolean(props.modelValue))

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return [...props.options]
  return props.options.filter((o) => o.toLowerCase().includes(q))
})

function setActive(i: number) {
  activeIndex.value = i
  nextTick(() => {
    const el = listEl.value?.querySelector<HTMLElement>(`[data-opt="${i}"]`)
    el?.scrollIntoView({ block: 'nearest' })
  })
}

async function openMenu() {
  open.value = true
  query.value = ''
  const idx = props.options.indexOf(props.modelValue)
  setActive(idx >= 0 ? idx : 0)
  if (props.searchable) {
    await nextTick()
    searchEl.value?.focus()
  }
}

function closeMenu() {
  open.value = false
  query.value = ''
  activeIndex.value = -1
}

function toggle() {
  if (open.value) closeMenu()
  else openMenu()
}

function choose(value: string) {
  emit('update:modelValue', value)
  closeMenu()
}

function onTriggerKeydown(e: KeyboardEvent) {
  if (!open.value) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      openMenu()
    }
    return
  }
  onMenuKeydown(e)
}

function onMenuKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.preventDefault()
    closeMenu()
    document.getElementById(props.id)?.focus()
    return
  }
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    if (!filtered.value.length) return
    setActive(Math.min(activeIndex.value + 1, filtered.value.length - 1))
    return
  }
  if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (!filtered.value.length) return
    setActive(Math.max(activeIndex.value - 1, 0))
    return
  }
  if (e.key === 'Home') {
    e.preventDefault()
    if (filtered.value.length) setActive(0)
    return
  }
  if (e.key === 'End') {
    e.preventDefault()
    if (filtered.value.length) setActive(filtered.value.length - 1)
    return
  }
  if (e.key === 'Enter') {
    e.preventDefault()
    const opt = filtered.value[activeIndex.value]
    if (opt) choose(opt)
  }
}

function onDocPointer(e: PointerEvent) {
  if (!open.value || !root.value) return
  if (!root.value.contains(e.target as Node)) closeMenu()
}

onMounted(() => document.addEventListener('pointerdown', onDocPointer))
onBeforeUnmount(() => document.removeEventListener('pointerdown', onDocPointer))

watch(filtered, (list) => {
  if (!open.value) return
  if (!list.length) {
    activeIndex.value = -1
    return
  }
  const selected = list.indexOf(props.modelValue)
  setActive(selected >= 0 ? selected : 0)
})
</script>

<template>
  <div ref="root" class="relative mt-2">
    <!-- keeps native required validation without showing a system select -->
    <input
      type="text"
      :name="name"
      :value="modelValue"
      :required="required"
      tabindex="-1"
      aria-hidden="true"
      class="pointer-events-none absolute h-0 w-0 opacity-0"
      @focus="($event.target as HTMLInputElement).blur()"
    />

    <button
      :id="id"
      type="button"
      class="flex w-full items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3 text-left text-base transition focus:outline-none focus:ring-4 focus:ring-sales/15"
      :class="[
        open ? 'border-sales ring-4 ring-sales/15' : 'border-ink/15 hover:border-ink/30',
        hasValue ? 'text-ink' : 'text-ink/40',
      ]"
      :aria-expanded="open"
      aria-haspopup="listbox"
      :aria-controls="`${id}-list`"
      @click="toggle"
      @keydown="onTriggerKeydown"
    >
      <span class="min-w-0 truncate">{{ display }}</span>
      <svg
        class="size-5 shrink-0 text-ink/40 transition"
        :class="open ? 'rotate-180' : ''"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fill-rule="evenodd"
          d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
          clip-rule="evenodd"
        />
      </svg>
    </button>

    <div
      v-show="open"
      class="absolute z-30 mt-2 w-full overflow-hidden rounded-xl border border-ink/10 bg-white shadow-[0_18px_40px_-20px_rgb(26_31_54/0.45)]"
    >
      <div v-if="searchable" class="border-b border-ink/10 p-2">
        <label :for="`${id}-search`" class="sr-only">Search</label>
        <div class="relative">
          <svg
            class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink/40"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fill-rule="evenodd"
              d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
              clip-rule="evenodd"
            />
          </svg>
          <input
            :id="`${id}-search`"
            ref="searchEl"
            v-model="query"
            type="search"
            autocomplete="off"
            :placeholder="searchPlaceholder || 'Search…'"
            class="w-full rounded-lg border border-ink/10 bg-paper/80 py-2.5 pl-9 pr-3 text-base text-ink placeholder:text-ink/40 outline-none focus:border-sales focus:ring-4 focus:ring-sales/15"
            @keydown="onMenuKeydown"
            @click.stop
          />
        </div>
      </div>

      <ul
        :id="`${id}-list`"
        ref="listEl"
        role="listbox"
        :aria-labelledby="id"
        class="max-h-56 overflow-auto py-1.5"
      >
        <li v-if="!filtered.length" class="px-4 py-3 text-sm text-ink/55">No matches</li>
        <li
          v-for="(opt, i) in filtered"
          :key="opt"
          :data-opt="i"
          role="option"
          :aria-selected="modelValue === opt"
          class="cursor-pointer px-4 py-2.5 text-base transition"
          :class="[
            modelValue === opt ? 'bg-sales/10 font-semibold text-ink' : 'text-ink/80',
            activeIndex === i ? 'bg-sales/10' : 'hover:bg-ink/[0.04]',
          ]"
          @pointerdown.prevent="choose(opt)"
          @mouseenter="setActive(i)"
        >
          {{ opt }}
        </li>
      </ul>
    </div>
  </div>
</template>
