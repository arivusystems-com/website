<script setup lang="ts">
// Team chat (product route /internal-chat) with a record-linked conversation open.
// Mirrors Arivu client: views/internal-chat/InternalChatView.vue,
// components/internal-chat/InternalChatComposerEditor.vue, InternalChatSeenZone.vue,
// components/ui/AvatarInitials.vue and components/common/Avatar.vue. Sample data only.
import {
  ArrowDownTrayIcon,
  AtSymbolIcon,
  ChatBubbleOvalLeftEllipsisIcon,
  Cog6ToothIcon,
  EllipsisHorizontalIcon,
  FaceSmileIcon,
  HashtagIcon,
  MagnifyingGlassIcon,
  PaperAirplaneIcon,
  PaperClipIcon,
  PlusIcon,
} from '@heroicons/vue/24/outline'

interface Person {
  name: string
  initials: string
  /** AvatarInitials colour-by-first-letter classes. */
  bg: string
  text: string
}

interface DirectSpace {
  id: string
  person: Person
  unread: number
  selected: boolean
}

interface ChannelSpace {
  id: string
  name: string
  unread: number
  selected: boolean
}

interface RecordSpace {
  id: string
  name: string
  moduleKey: string
  /** Avatar colour-by-first-letter classes. */
  bg: string
  text: string
  unread: number
  selected: boolean
}

interface Message {
  id: string
  own: boolean
  author: Person
  time: string
  text: string
  /** Read-receipt stack under the last own message (InternalChatSeenZone, variant "stack"). */
  seenBy: Person[]
  d: string
}

const arjun: Person = { name: 'Arjun Sharma', initials: 'AS', bg: 'bg-red-100', text: 'text-red-700' }
const meera: Person = { name: 'Meera Krishnan', initials: 'MK', bg: 'bg-violet-100', text: 'text-violet-700' }

const directSpaces: DirectSpace[] = [{ id: 'dm-arjun', person: arjun, unread: 0, selected: false }]

const channelSpaces: ChannelSpace[] = [
  { id: 'ch-sales', name: 'sales-team', unread: 0, selected: false },
  { id: 'ch-warehouse', name: 'warehouse', unread: 2, selected: false },
]

/** The open conversation: a chat linked to the Acme Textiles organization record. */
const selectedSpace: RecordSpace = {
  id: 'rec-acme',
  name: 'Acme Textiles',
  moduleKey: 'organizations',
  bg: 'bg-red-100',
  text: 'text-red-700',
  unread: 0,
  selected: true,
}

const recordSpaces: RecordSpace[] = [selectedSpace]

/** People with this conversation open (header presence stack). */
const presenceViewers: Person[] = [arjun, meera]

const messages: Message[] = [
  { id: 'm1', own: false, author: arjun, time: '9:38 AM', text: 'Sent QT-0148 to Priya for the Spring catalogue order.', seenBy: [], d: '0.3s' },
  { id: 'm2', own: true, author: meera, time: '9:39 AM', text: 'Thanks. Tell me the moment she confirms.', seenBy: [], d: '0.42s' },
  { id: 'm3', own: false, author: arjun, time: '9:41 AM', text: 'Priya accepted QT-0148. Can we reserve 320 units?', seenBy: [], d: '0.54s' },
  { id: 'm4', own: true, author: meera, time: '9:42 AM', text: 'Checking Warehouse 2 now.', seenBy: [], d: '0.66s' },
  { id: 'm5', own: false, author: arjun, time: '9:42 AM', text: 'In stock. Reserved against the deal.', seenBy: [], d: '0.78s' },
  { id: 'm6', own: true, author: meera, time: '9:43 AM', text: 'Great. Creating the sales order.', seenBy: [arjun], d: '0.9s' },
]
</script>

<template>
  <div class="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-neutral-50">
    <div class="flex min-h-0 flex-1 overflow-hidden">
      <!-- Sidebar -->
      <aside class="flex h-full w-[280px] shrink-0 flex-col border-r border-neutral-200 bg-white">
        <div class="fu flex items-center justify-between px-3 py-2.5" style="--d: 0s">
          <div class="flex min-w-0 items-center gap-2">
            <h1 class="text-sm font-semibold text-neutral-900">Chat</h1>
            <span class="h-2 w-2 shrink-0 rounded-full bg-success-500" />
          </div>
          <div class="flex shrink-0 items-center gap-0.5">
            <button type="button" tabindex="-1" class="rounded-md p-1.5 text-neutral-500">
              <Cog6ToothIcon class="h-4 w-4" />
            </button>
            <button type="button" tabindex="-1" class="rounded-md p-1.5 text-neutral-500">
              <PlusIcon class="h-4 w-4" />
            </button>
            <button type="button" tabindex="-1" class="rounded-md p-1.5 text-neutral-500">
              <ChatBubbleOvalLeftEllipsisIcon class="h-4 w-4" />
            </button>
          </div>
        </div>

        <div class="fu px-3 pb-2" style="--d: 0.05s">
          <div class="relative">
            <MagnifyingGlassIcon class="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              readonly
              tabindex="-1"
              class="w-full rounded-lg border border-neutral-200 bg-neutral-50 py-1.5 pl-8 pr-2.5 text-sm text-neutral-900 placeholder:text-neutral-400"
              placeholder="Filter conversations…"
            >
          </div>
        </div>

        <div class="min-h-0 flex-1 overflow-auto px-2 pb-2">
          <!-- Direct messages -->
          <section class="fu mb-3" style="--d: 0.1s">
            <div class="flex items-center justify-between px-2 py-1">
              <span class="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">Direct messages</span>
              <button type="button" tabindex="-1" class="rounded p-0.5 text-neutral-400">
                <PlusIcon class="h-3.5 w-3.5" />
              </button>
            </div>
            <ul class="space-y-0.5">
              <li v-for="space in directSpaces" :key="space.id" class="group relative">
                <div
                  class="flex w-full items-center gap-0.5 rounded-lg px-1 py-0.5 text-sm text-neutral-800"
                  :class="space.selected ? 'bg-primary-50 font-medium text-primary-900' : ''"
                >
                  <button
                    type="button"
                    tabindex="-1"
                    class="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-md px-1.5 py-1 text-left"
                  >
                    <span class="flex min-w-0 items-center gap-2">
                      <div class="flex-shrink-0 overflow-hidden rounded-full">
                        <div
                          class="flex items-center justify-center font-medium rounded-full w-8 h-8 text-xs"
                          :class="[space.person.bg, space.person.text]"
                        >
                          {{ space.person.initials }}
                        </div>
                      </div>
                      <span class="truncate">{{ space.person.name }}</span>
                    </span>
                    <span
                      v-if="space.unread > 0"
                      class="inline-flex min-w-[1.125rem] shrink-0 items-center justify-center rounded-full bg-primary-600 px-1.5 text-[10px] font-semibold text-white"
                    >
                      {{ space.unread }}
                    </span>
                  </button>
                  <!-- Row menu trigger: invisible until hover in the product, but it keeps its slot. -->
                  <div class="relative shrink-0">
                    <button type="button" tabindex="-1" class="rounded-md p-1 text-neutral-400 opacity-0">
                      <EllipsisHorizontalIcon class="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            </ul>
          </section>

          <!-- Channels -->
          <section class="fu mb-3" style="--d: 0.15s">
            <div class="flex items-center justify-between px-2 py-1">
              <span class="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">Channels</span>
              <button type="button" tabindex="-1" class="rounded p-0.5 text-neutral-400">
                <PlusIcon class="h-3.5 w-3.5" />
              </button>
            </div>
            <ul class="space-y-0.5">
              <li v-for="space in channelSpaces" :key="space.id" class="group relative">
                <div
                  class="flex w-full items-center gap-0.5 rounded-lg px-1 py-0.5 text-sm text-neutral-800"
                  :class="space.selected ? 'bg-primary-50 font-medium text-primary-900' : ''"
                >
                  <button
                    type="button"
                    tabindex="-1"
                    class="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-md px-1.5 py-1 text-left"
                  >
                    <span class="flex min-w-0 items-center gap-2">
                      <HashtagIcon class="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                      <span class="truncate">{{ space.name }}</span>
                    </span>
                    <span
                      v-if="space.unread > 0"
                      class="inline-flex min-w-[1.125rem] shrink-0 items-center justify-center rounded-full bg-primary-600 px-1.5 text-[10px] font-semibold text-white"
                    >
                      {{ space.unread }}
                    </span>
                  </button>
                  <div class="relative shrink-0">
                    <button type="button" tabindex="-1" class="rounded-md p-1 text-neutral-400 opacity-0">
                      <EllipsisHorizontalIcon class="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            </ul>
          </section>

          <!-- Records -->
          <section class="fu mb-3" style="--d: 0.2s">
            <div class="px-2 py-1">
              <span class="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">Records</span>
            </div>
            <ul class="space-y-0.5">
              <li v-for="space in recordSpaces" :key="space.id">
                <button
                  type="button"
                  tabindex="-1"
                  class="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-sm text-neutral-800"
                  :class="space.selected ? 'bg-primary-50' : ''"
                >
                  <span class="flex min-w-0 items-center gap-2">
                    <div class="flex-shrink-0">
                      <div
                        class="flex items-center justify-center font-medium rounded-lg w-6 h-6 text-xs"
                        :class="[space.bg, space.text]"
                      >
                        <HashtagIcon class="w-3.5 h-3.5" />
                      </div>
                    </div>
                    <span class="truncate">{{ space.name }}</span>
                  </span>
                  <span
                    v-if="space.unread > 0"
                    class="inline-flex min-w-[1.125rem] shrink-0 items-center justify-center rounded-full bg-primary-600 px-1.5 text-[10px] font-semibold text-white"
                  >
                    {{ space.unread }}
                  </span>
                </button>
              </li>
            </ul>
          </section>
        </div>
      </aside>

      <!-- Main pane -->
      <main class="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white">
        <!-- Conversation header -->
        <div class="fu flex h-14 shrink-0 items-center gap-3 border-b border-neutral-200 px-4" style="--d: 0.12s">
          <div class="flex-shrink-0">
            <div
              class="flex items-center justify-center font-medium rounded-lg w-6 h-6 text-xs"
              :class="[selectedSpace.bg, selectedSpace.text]"
            >
              <HashtagIcon class="w-3.5 h-3.5" />
            </div>
          </div>
          <div class="min-w-0 flex-1">
            <h2 class="truncate text-sm font-semibold text-neutral-900">{{ selectedSpace.name }}</h2>
            <p class="truncate text-xs text-neutral-500">Linked to {{ selectedSpace.moduleKey }} record</p>
          </div>
          <div class="flex items-center -space-x-1.5">
            <div
              v-for="viewer in presenceViewers"
              :key="viewer.initials"
              class="flex-shrink-0 overflow-hidden rounded-full ring-2 ring-white"
            >
              <div
                class="flex items-center justify-center font-medium rounded-full w-8 h-8 text-xs"
                :class="[viewer.bg, viewer.text]"
              >
                {{ viewer.initials }}
              </div>
            </div>
          </div>
          <div class="relative shrink-0">
            <button type="button" tabindex="-1" class="rounded-md p-1.5 text-neutral-500">
              <EllipsisHorizontalIcon class="h-5 w-5" />
            </button>
          </div>
          <div class="relative min-w-0 shrink-0">
            <MagnifyingGlassIcon class="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              readonly
              tabindex="-1"
              class="w-40 rounded-lg border border-neutral-200 bg-neutral-50 py-1 pl-7 pr-2 text-xs text-neutral-900"
              placeholder="Search messages…"
            >
          </div>
          <button type="button" tabindex="-1" class="inline-flex shrink-0 rounded-md p-1.5 text-neutral-500">
            <ArrowDownTrayIcon class="h-4 w-4" />
          </button>
        </div>

        <!-- Messages + composer -->
        <div class="relative flex min-h-0 flex-1 overflow-hidden">
          <div class="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
            <!-- Messages -->
            <div class="min-h-0 flex-1 overflow-auto">
              <div class="mx-auto flex min-h-full w-full max-w-4xl flex-col justify-end px-14 pb-3 pt-10">
                <div
                  v-for="msg in messages"
                  :key="msg.id"
                  class="fu group flex w-full py-1.5"
                  :class="msg.own ? 'justify-end' : 'justify-start'"
                  :style="`--d: ${msg.d}`"
                >
                  <div
                    class="flex max-w-[min(85%,32rem)] gap-2"
                    :class="msg.own ? 'flex-row-reverse' : 'flex-row'"
                  >
                    <div v-if="!msg.own" class="flex-shrink-0 overflow-hidden rounded-full mt-5 shrink-0">
                      <div
                        class="flex items-center justify-center font-medium rounded-full w-8 h-8 text-xs"
                        :class="[msg.author.bg, msg.author.text]"
                      >
                        {{ msg.author.initials }}
                      </div>
                    </div>
                    <div class="min-w-0" :class="msg.own ? 'text-right' : 'text-left'">
                      <div
                        class="mb-0.5 flex items-baseline gap-1.5"
                        :class="msg.own ? 'justify-end' : 'justify-start'"
                      >
                        <span v-if="!msg.own" class="text-xs font-semibold text-neutral-700">
                          {{ msg.author.name }}
                        </span>
                        <span class="text-[11px] text-neutral-400">
                          {{ msg.time }}
                        </span>
                      </div>

                      <div class="relative inline-block max-w-full text-left" :class="msg.own ? 'ml-auto' : ''">
                        <div
                          class="rounded-2xl px-3 py-2 text-sm leading-snug shadow-sm"
                          :class="msg.own
                            ? 'rounded-br-md bg-primary-600 text-white'
                            : 'rounded-bl-md bg-neutral-100 text-neutral-900'"
                        >
                          <div
                            class="ic-md break-words text-sm leading-snug"
                            :class="msg.own ? 'ic-md--own' : 'ic-md--other'"
                          >
                            <p>{{ msg.text }}</p>
                          </div>
                        </div>
                      </div>

                      <!-- InternalChatSeenZone, variant "stack" -->
                      <div v-if="msg.seenBy.length" class="mt-1 flex items-center gap-1.5 justify-end">
                        <div class="flex items-center -space-x-1.5">
                          <span v-for="m in msg.seenBy" :key="m.initials" class="inline-flex">
                            <div class="flex-shrink-0 overflow-hidden rounded-full [&>div]:!h-5 [&>div]:!w-5 [&>div]:!text-[9px] [&>img]:!h-5 [&>img]:!w-5 ring-2 ring-white rounded-full">
                              <div
                                class="flex items-center justify-center font-medium rounded-full w-8 h-8 text-xs"
                                :class="[m.bg, m.text]"
                              >
                                {{ m.initials }}
                              </div>
                            </div>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Composer area -->
            <div class="fu mx-auto w-full max-w-4xl shrink-0 px-14 pb-4" style="--d: 0.25s">
              <div>
                <div class="rounded-2xl border border-neutral-200 bg-white shadow-sm transition-shadow">
                  <div class="relative">
                    <div class="internal-chat-composer-editor relative">
                      <div class="ic-composer-tiptap">
                        <div class="ProseMirror ic-composer-prose px-3 py-2.5 text-sm leading-5 text-neutral-900">
                          <p class="is-editor-empty" :data-placeholder="`Message ${selectedSpace.name}`"><br></p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div class="flex items-center justify-between px-2 pb-2">
                    <div class="flex items-center gap-0.5">
                      <button type="button" tabindex="-1" class="rounded-lg p-2 text-neutral-500 disabled:opacity-50">
                        <PaperClipIcon class="h-4 w-4" />
                      </button>
                      <button type="button" tabindex="-1" class="rounded-lg p-2 text-neutral-500 disabled:opacity-50">
                        <AtSymbolIcon class="h-4 w-4" />
                      </button>
                      <div class="relative">
                        <button type="button" tabindex="-1" class="rounded-lg p-2 text-neutral-500 disabled:opacity-50">
                          <FaceSmileIcon class="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <!-- Disabled in the product while the draft is empty. -->
                    <button
                      type="button"
                      tabindex="-1"
                      disabled
                      class="flex h-8 w-8 items-center justify-center rounded-full bg-primary-600 text-white disabled:opacity-50"
                    >
                      <PaperAirplaneIcon class="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
/* InternalChatComposerEditor.vue */
.ic-composer-tiptap :deep(.ProseMirror) {
  min-height: 2.75rem;
  max-height: 10rem;
  overflow-y: auto;
  white-space: pre-wrap;
  word-break: break-word;
}

.ic-composer-tiptap :deep(.ProseMirror p) {
  margin: 0;
}

.ic-composer-tiptap :deep(.ProseMirror p + p) {
  margin-top: 0.35rem;
}

.ic-composer-tiptap :deep(.ProseMirror p.is-editor-empty:first-child::before) {
  color: rgb(163 163 163);
  content: attr(data-placeholder);
  float: left;
  height: 0;
  pointer-events: none;
}

/* InternalChatView.vue */
.ic-md :deep(p) {
  margin: 0;
}

.ic-md :deep(p + p) {
  margin-top: 0.35rem;
}
</style>
