/* =========================================================
   1. PLAYLIST DATA
   Replace `src` with your own audio file paths (e.g. "audio/song1.mp3")
   and `cover` with your own image paths to use real songs.
   ========================================================= */
const tracks = [
  {
    title: "Wandering Skies",
    artist: "SoundHelix",
    src: "d:\BSCS\laiba\songs\Janiye(PagalWorld.cm).",
    cover: "https://picsum.photos/seed/groove1/300/300"
  },
  {
    title: "Night Drive",
    artist: "SoundHelix",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/groove2/300/300"
  },
  {
    title: "Golden Hour",
    artist: "SoundHelix",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/groove3/300/300"
  },
  {
    title: "Afterglow",
    artist: "SoundHelix",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    cover: "https://picsum.photos/seed/groove4/300/300"
  },
  {
    title: "Neon Echoes",
    artist: "SoundHelix",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    cover: "https://picsum.photos/seed/groove5/300/300"
  }
];

/* =========================================================
   2. STATE + DOM REFERENCES
   ========================================================= */
let currentIndex = 0;
let isPlaying = false;
let isShuffled = false;
let isRepeating = false;
let shuffleOrder = [];

const audio = document.getElementById("audio");

const vinyl = document.getElementById("vinyl");
const tonearm = document.getElementById("tonearm");
const cover = document.getElementById("cover");
const songTitle = document.getElementById("songTitle");
const songArtist = document.getElementById("songArtist");

const playBtn = document.getElementById("playBtn");
const playIcon = document.getElementById("playIcon");
const pauseIcon = document.getElementById("pauseIcon");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const repeatBtn = document.getElementById("repeatBtn");

const progressBar = document.getElementById("progressBar");
const currentTimeEl = document.getElementById("currentTime");
const durationEl = document.getElementById("duration");

const volumeSlider = document.getElementById("volumeSlider");
const autoplayToggle = document.getElementById("autoplayToggle");

const playlistItemsEl = document.getElementById("playlistItems");

/* =========================================================
   3. HELPERS
   ========================================================= */
function formatTime(seconds) {
  if (isNaN(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// Keeps the filled portion of a <input type="range"> in sync with its value
function paintRange(input) {
  const pct = ((input.value - input.min) / (input.max - input.min)) * 100;
  input.style.setProperty("--pct", `${pct}%`);
}

/* =========================================================
   4. LOAD + PLAY A TRACK
   ========================================================= */
function loadTrack(index) {
  currentIndex = index;
  const track = tracks[index];

  audio.src = track.src;
  cover.src = track.cover;
  songTitle.textContent = track.title;
  songArtist.textContent = track.artist;

  progressBar.value = 0;
  paintRange(progressBar);
  currentTimeEl.textContent = "0:00";

  highlightActivePlaylistItem();
}

function playTrack() {
  audio.play();
  isPlaying = true;
  playIcon.style.display = "none";
  pauseIcon.style.display = "block";
  vinyl.classList.add("spinning");
  tonearm.classList.add("playing");
}

function pauseTrack() {
  audio.pause();
  isPlaying = false;
  playIcon.style.display = "block";
  pauseIcon.style.display = "none";
  vinyl.classList.remove("spinning");
  tonearm.classList.remove("playing");
}

function togglePlay() {
  isPlaying ? pauseTrack() : playTrack();
}

/* =========================================================
   5. NEXT / PREVIOUS / SHUFFLE / REPEAT
   ========================================================= */
function buildShuffleOrder() {
  shuffleOrder = tracks.map((_, i) => i).filter(i => i !== currentIndex);
  for (let i = shuffleOrder.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffleOrder[i], shuffleOrder[j]] = [shuffleOrder[j], shuffleOrder[i]];
  }
  shuffleOrder.push(currentIndex); // current track plays last if we wrap around
}

function playNext() {
  let nextIndex;
  if (isShuffled) {
    if (shuffleOrder.length === 0) buildShuffleOrder();
    nextIndex = shuffleOrder.shift();
  } else {
    nextIndex = (currentIndex + 1) % tracks.length;
  }
  loadTrack(nextIndex);
  playTrack();
}

function playPrev() {
  // If we're more than 3s into the song, restart it instead of going back
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  const prevIndex = (currentIndex - 1 + tracks.length) % tracks.length;
  loadTrack(prevIndex);
  playTrack();
}

shuffleBtn.addEventListener("click", () => {
  isShuffled = !isShuffled;
  shuffleBtn.classList.toggle("active", isShuffled);
  shuffleOrder = [];
});

repeatBtn.addEventListener("click", () => {
  isRepeating = !isRepeating;
  repeatBtn.classList.toggle("active", isRepeating);
  audio.loop = isRepeating;
});

/* =========================================================
   6. PROGRESS BAR
   ========================================================= */
audio.addEventListener("loadedmetadata", () => {
  durationEl.textContent = formatTime(audio.duration);
});

audio.addEventListener("timeupdate", () => {
  if (!audio.duration) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  progressBar.value = pct;
  paintRange(progressBar);
  currentTimeEl.textContent = formatTime(audio.currentTime);
});

// Seek when the user drags the progress bar
progressBar.addEventListener("input", () => {
  paintRange(progressBar);
  if (audio.duration) {
    audio.currentTime = (progressBar.value / 100) * audio.duration;
  }
});

// When a track finishes: repeat, autoplay next, or stop
audio.addEventListener("ended", () => {
  if (isRepeating) return; // audio.loop already handles this natively
  if (autoplayToggle.checked) {
    playNext();
  } else {
    pauseTrack();
  }
});

/* =========================================================
   7. VOLUME CONTROL
   ========================================================= */
audio.volume = volumeSlider.value / 100;
paintRange(volumeSlider);

volumeSlider.addEventListener("input", () => {
  audio.volume = volumeSlider.value / 100;
  paintRange(volumeSlider);
});

/* =========================================================
   8. BUTTON EVENTS
   ========================================================= */
playBtn.addEventListener("click", togglePlay);
nextBtn.addEventListener("click", playNext);
prevBtn.addEventListener("click", playPrev);

/* =========================================================
   9. PLAYLIST RENDERING
   ========================================================= */
function renderPlaylist() {
  playlistItemsEl.innerHTML = "";

  tracks.forEach((track, index) => {
    const li = document.createElement("li");
    li.className = "playlist-item";
    li.dataset.index = index;

    li.innerHTML = `
      <img src="${track.cover}" alt="${track.title} cover" />
      <div class="playlist-item-info">
        <h4>${track.title}</h4>
        <p>${track.artist}</p>
      </div>
      <div class="eq"><span></span><span></span><span></span></div>
      <span class="playlist-duration" data-duration-for="${index}">--:--</span>
    `;

    li.addEventListener("click", () => {
      loadTrack(index);
      playTrack();
    });

    playlistItemsEl.appendChild(li);

    // Preload metadata just to display each track's duration in the list
    const probe = new Audio();
    probe.preload = "metadata";
    probe.src = track.src;
    probe.addEventListener("loadedmetadata", () => {
      const span = playlistItemsEl.querySelector(`[data-duration-for="${index}"]`);
      if (span) span.textContent = formatTime(probe.duration);
    });
  });
}

function highlightActivePlaylistItem() {
  document.querySelectorAll(".playlist-item").forEach(item => {
    item.classList.toggle("active", Number(item.dataset.index) === currentIndex);
  });
}

/* =========================================================
   10. INIT
   ========================================================= */
renderPlaylist();
loadTrack(0);
