import type { Chat, Message } from './chat'

// Stand-in data until the real export is imported.

type Draft = Message extends infer M ? (M extends Message ? Omit<M, 'id'> : never) : never

const drafts: Draft[] = [
  { kind: 'system', sentAt: '2024-03-02T09:14:00', text: 'Messages and calls are end-to-end encrypted. Only people in this chat can read, listen to, or share them.' },
  { kind: 'text', from: 'a', sentAt: '2024-03-02T09:14:00', text: 'Hey! Is this Sam from the hiking group?' },
  { kind: 'text', from: 'b', sentAt: '2024-03-02T09:21:00', text: 'It is! Hi Alex 👋' },
  { kind: 'text', from: 'b', sentAt: '2024-03-02T09:21:00', text: 'You left your water bottle in my car' },
  { kind: 'text', from: 'a', sentAt: '2024-03-02T09:23:00', text: 'I have been looking for that everywhere' },
  { kind: 'text', from: 'a', sentAt: '2024-03-02T09:23:00', text: '😂😂' },
  { kind: 'image', from: 'b', sentAt: '2024-03-02T09:25:00', src: '/mock/bottle.svg', width: 900, height: 1100, caption: 'It has been enjoying the front seat' },
  { kind: 'text', from: 'a', sentAt: '2024-03-02T09:26:00', text: 'It looks happier with you honestly' },
  { kind: 'text', from: 'b', sentAt: '2024-03-02T09:31:00', text: 'Are you coming next weekend? We are thinking of doing the *ridge trail*, about 14 km. It is a bit of a climb at the start, but the view from the top is worth every step.' },
  { kind: 'text', from: 'a', sentAt: '2024-03-02T09:33:00', text: 'Yes! Count me in' },

  { kind: 'text', from: 'b', sentAt: '2024-03-08T18:02:00', text: 'Packing list for tomorrow:\n- Water (your *own* bottle this time)\n- Rain jacket\n- Snacks\n- _Good_ snacks' },
  { kind: 'document', from: 'b', sentAt: '2024-03-08T18:03:00', src: '/mock/ridge-trail-notes.txt', fileName: 'Ridge trail notes.txt', detail: '1 KB · TXT' },
  { kind: 'voice', from: 'a', sentAt: '2024-03-08T18:10:00', src: '/mock/voice.wav', seconds: 7 },
  { kind: 'text', from: 'b', sentAt: '2024-03-08T18:12:00', text: 'I listened to that twice and I still think trail mix counts as a good snack' },
  { kind: 'call', from: 'a', sentAt: '2024-03-08T20:40:00', media: 'voice' },
  { kind: 'call', from: 'b', sentAt: '2024-03-08T20:46:00', media: 'voice', duration: '12 min' },
  { kind: 'text', from: 'b', sentAt: '2024-03-08T21:02:00', text: 'Trail map is here: https://example.com/ridge-trail' },
  { kind: 'text', from: 'a', sentAt: '2024-03-08T21:04:00', text: 'Perfect, see you at 7', edited: true },

  { kind: 'text', from: 'a', sentAt: '2024-03-09T06:52:00', text: 'Outside!' },
  { kind: 'text', from: 'b', sentAt: '2024-03-09T06:53:00', text: '2 min' },
  { kind: 'image', from: 'a', sentAt: '2024-03-09T11:37:00', src: '/mock/ridge.svg', width: 1200, height: 800 },
  { kind: 'image', from: 'a', sentAt: '2024-03-09T11:37:00', src: '/mock/lake.svg', width: 1200, height: 800, caption: 'The view really was worth every step' },
  { kind: 'video', from: 'b', sentAt: '2024-03-09T17:20:00', src: '/mock/sunset.webm', poster: '/mock/sunset.svg', width: 960, height: 540, seconds: 4 },
  { kind: 'sticker', from: 'a', sentAt: '2024-03-09T17:24:00', src: '/mock/sticker.svg' },
  { kind: 'text', from: 'b', sentAt: '2024-03-09T17:25:00', text: 'My legs have officially resigned' },
  { kind: 'text', from: 'a', sentAt: '2024-03-09T17:26:00', text: 'Same. I am typing this from the floor' },

  { kind: 'deleted', from: 'b', sentAt: '2025-01-14T12:01:00' },
  { kind: 'text', from: 'b', sentAt: '2025-01-14T12:02:00', text: 'Wrong chat, ignore that 🙈' },
  { kind: 'missing', from: 'b', sentAt: '2025-01-14T12:03:00', what: 'image' },
  { kind: 'text', from: 'a', sentAt: '2025-01-14T12:05:00', text: 'Now I need to know' },
  { kind: 'text', from: 'b', sentAt: '2025-01-14T12:06:00', text: '~Never~ Maybe one day' },
  { kind: 'call', from: 'b', sentAt: '2025-01-14T19:30:00', media: 'video', duration: '48 min' },
  { kind: 'text', from: 'a', sentAt: '2025-01-14T20:21:00', text: 'Good catching up! We should do the ridge trail again when it warms up' },
  { kind: 'text', from: 'b', sentAt: '2025-01-14T20:22:00', text: 'Only if you bring your own water bottle' },
  { kind: 'text', from: 'a', sentAt: '2025-01-14T20:22:00', text: 'Deal' },
  { kind: 'text', from: 'b', sentAt: '2025-01-14T20:23:00', text: '🎉' },
]

export const mockChat: Chat = {
  people: {
    a: { id: 'a', name: 'Alex', avatarColor: '#0b7d6c' },
    b: { id: 'b', name: 'Sam', avatarColor: '#6047de' },
  },
  messages: drafts.map((draft, id) => ({ ...draft, id })),
}
