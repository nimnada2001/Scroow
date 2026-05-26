import { Track } from '../types';

export const DEFAULT_TRACKS: Track[] = [
  {
    id: 'track-1',
    title: 'Neon Odyssey',
    artist: 'CyberPulse',
    album: 'Retro Future',
    genre: 'Synthwave',
    duration: 372,
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&q=80',
    lyrics: `[00:15] Cruising down the digital highway
[00:30] Neon lights guide our path through the void
[00:45] We are the ghosts in the machine
[01:00] Dreaming of code and electric sunsets
[01:30] CyberPulse beats in the heart of the grid
[02:00] (Synth Solo - Let the visualizer ride the wave)
[03:00] Driving faster into the neon horizon
[04:00] Retro vibes running through our veins
[05:00] The night is long, the loop never ends...`,
    isApproved: true,
    plays: 1420,
    createdAt: '2026-01-15T08:00:00Z'
  },
  {
    id: 'track-2',
    title: 'Midnight Coffee',
    artist: 'Lofi Chillbot',
    album: 'Late Night Study Session',
    genre: 'Lofi',
    duration: 425,
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=400&q=80',
    lyrics: `[00:20] Raindrops hitting the window pane
[00:40] Coffee steam rises in the dim warm light
[01:00] Study notes scattered across the desk
[01:30] Just another midnight session with the bots
[02:10] (Smooth saxophone simulation interlude)
[03:00] Breathe in, breathe out, let the worries fade
[04:00] A peaceful state of mind in the quiet hours
[05:00] Lost in the slow hum of the vinyl scratch...`,
    isApproved: true,
    plays: 890,
    createdAt: '2026-02-10T12:00:00Z'
  },
  {
    id: 'track-3',
    title: 'Digital Rainstorm',
    artist: 'Aether Void',
    album: 'Echoes of Silence',
    genre: 'Ambient',
    duration: 302,
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&q=80',
    lyrics: `[00:10] (Ambient textures swelling)
[00:40] Whispers in the cyber wind
[01:10] Static rain falling on concrete circuits
[01:50] The frequency shifts, the signal clears
[02:30] Floating in a sea of pure information
[03:20] Silence is the loudest sound in the void
[04:10] Rest your eyes, let the visualizer guide you...`,
    isApproved: true,
    plays: 2311,
    createdAt: '2026-03-01T15:30:00Z'
  },
  {
    id: 'track-4',
    title: 'Club Genesis',
    artist: 'DJ Hyperion',
    album: 'Techno Revolution',
    genre: 'Electronic',
    duration: 318,
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
    coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80',
    lyrics: `[00:05] Welcome to the club of tomorrow
[00:20] Feel the bass resonance shake the floor
[00:40] Raise your hands to the laser lights
[01:00] One, two, three, let the beat drop!
[01:30] (Heavy synthesizer drop - Watch the visualizer peak!)
[02:30] We dance in unity under the strobe
[03:30] Reset the system, reload the core
[04:30] The energy never dies, Genesis reigns.`,
    isApproved: true,
    plays: 4055,
    createdAt: '2026-04-18T22:00:00Z'
  }
];
