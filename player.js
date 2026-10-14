const audio = document.querySelector("#audio-player");
const fileInput = document.querySelector("#song-files");
const library = document.querySelector("#song-library");
const libraryStatus = document.querySelector("#library-status");
const queueList = document.querySelector("#queue-list");
const queueEmpty = document.querySelector("#queue-empty");
const searchInput = document.querySelector(".input");
const playButton = document.querySelector(".player-controls .play");
const progress = document.querySelector("#progress");
const elapsedText = document.querySelector(".time-now");
const durationText = document.querySelector(".time-full");
const songTitle = document.querySelector("#song-title");
const artistName = document.querySelector("#artist-name");
const coverImage = document.querySelector("#artist-img");
const likeButton = document.querySelector(".like");
const shuffleButton = document.querySelector(".shuffle-button");
const repeatButton = document.querySelector(".repeat-button");

const songs = [];
let queue = [];
let currentIndex = -1;
let shuffleEnabled = false;
let repeatMode = "off";

function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, "0");
    return `${minutes}:${remainingSeconds}`;
}

function getSongName(fileName) {
    return fileName.replace(/\.[^.]+$/, "").trim() || fileName;
}

function getSongMetadata(fileName) {
    const name = getSongName(fileName);
    const separator = name.indexOf(" - ");
    if (separator > 0) {
        return {
            title: name.slice(separator + 3).trim() || name,
            artist: name.slice(0, separator).trim() || "Unknown artist"
        };
    }
    return { title: name, artist: "Unknown artist" };
}

function renderLibrary() {
    const query = searchInput.value.trim().toLocaleLowerCase();
    library.replaceChildren();

    const visibleSongs = songs.filter((song) =>
        `${song.title} ${song.artist}`.toLocaleLowerCase().includes(query)
    );

    for (const song of visibleSongs) {
        const card = document.createElement("article");
        card.className = "music-card";

        const image = document.createElement("img");
        image.src = song.cover;
        image.alt = "";

        const title = document.createElement("h3");
        title.textContent = song.title;

        const artist = document.createElement("p");
        artist.textContent = song.artist;

        const button = document.createElement("button");
        button.type = "button";
        button.className = "track-play";
        const isPlaying = queue[currentIndex] === song && !audio.paused;
        button.setAttribute("aria-label", `${isPlaying ? "Pause" : "Play"} ${song.title}`);
        button.innerHTML = `<i class="fa-solid fa-${isPlaying ? "pause" : "play"}" aria-hidden="true"></i>`;
        button.addEventListener("click", () => playSong(song));

        card.append(image, title, artist, button);
        library.append(card);
    }

    if (songs.length === 0) {
        libraryStatus.textContent = "Choose audio files from your device. Songs are available until you close or reload this page.";
    } else if (visibleSongs.length === 0) {
        libraryStatus.textContent = "No songs match your search.";
    } else {
        libraryStatus.textContent = `${songs.length} ${songs.length === 1 ? "song" : "songs"} in your library.`;
    }
}

function renderQueue() {
    queueList.replaceChildren();
    queueEmpty.hidden = queue.length > 0;

    queue.forEach((song, index) => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "queue-song";
        item.classList.toggle("is-current", index === currentIndex);
        item.setAttribute("aria-label", `Play ${song.title} by ${song.artist}`);

        const image = document.createElement("img");
        image.src = song.cover;
        image.alt = "";

        const details = document.createElement("span");
        details.className = "queue-song-details";
        const title = document.createElement("strong");
        title.textContent = song.title;
        const artist = document.createElement("span");
        artist.textContent = song.artist;
        details.append(title, artist);
        item.append(image, details);
        item.addEventListener("click", () => playSong(song));
        queueList.append(item);
    });
}

function setPlayButton(isPlaying) {
    const icon = playButton.querySelector("i");
    icon.className = isPlaying ? "fa-solid fa-pause" : "fa-solid fa-play";
    playButton.setAttribute("aria-label", isPlaying ? "Pause song" : "Play song");
}

function setLiked(isLiked) {
    likeButton.setAttribute("aria-pressed", String(isLiked));
    likeButton.setAttribute("aria-label", isLiked ? "Unlike song" : "Like song");
    likeButton.querySelector("i").className = isLiked ? "fa-solid fa-heart" : "fa-regular fa-heart";
}

function updateCurrentSong(song) {
    currentIndex = queue.indexOf(song);
    songTitle.textContent = song.title;
    artistName.textContent = song.artist;
    coverImage.src = song.cover;
    playButton.disabled = false;
    progress.disabled = false;
    setLiked(song.liked);
    renderQueue();
}

async function playSong(song) {
    if (queue[currentIndex] === song && !audio.paused) {
        audio.pause();
        return;
    }
    if (!queue.includes(song)) {
        queue = [...songs];
    }
    updateCurrentSong(song);
    if (audio.src !== song.url) {
        audio.src = song.url;
    }

    try {
        await audio.play();
    } catch (error) {
        setPlayButton(false);
        libraryStatus.textContent = `Couldn't play "${song.title}". Try another audio file.`;
        console.error("Audio playback failed:", error);
    }
}

function playNext() {
    if (queue.length === 0) return;
    let nextIndex;
    if (shuffleEnabled && queue.length > 1) {
        do {
            nextIndex = Math.floor(Math.random() * queue.length);
        } while (nextIndex === currentIndex);
    } else {
        nextIndex = currentIndex + 1;
    }

    if (nextIndex >= queue.length) {
        if (repeatMode !== "all") {
            audio.pause();
            audio.currentTime = 0;
            return;
        }
        nextIndex = 0;
    }
    playSong(queue[nextIndex]);
}

function togglePlayback() {
    if (currentIndex < 0) return;
    if (audio.paused) {
        audio.play().catch((error) => {
            libraryStatus.textContent = "Couldn't resume playback. Try selecting the song again.";
            console.error("Audio playback failed:", error);
        });
    } else {
        audio.pause();
    }
}

function addAudioFiles(files) {
    const audioFiles = Array.from(files).filter((file) =>
        file.type.startsWith("audio/") || /\.(mp3|m4a|aac|wav|ogg|opus|flac|wma)$/i.test(file.name)
    );

    if (audioFiles.length === 0) {
        libraryStatus.textContent = "No supported audio files were selected.";
        return;
    }

    const addedSongs = audioFiles.map((file) => {
        const metadata = getSongMetadata(file.name);
        const song = {
            ...metadata,
            url: URL.createObjectURL(file),
            cover: `box${songs.length % 4 + 1}.jpg`,
            liked: false
        };
        songs.push(song);
        return song;
    });

    queue = [...songs];
    renderLibrary();
    renderQueue();
    playSong(addedSongs[0]);
}

document.querySelector("#add-songs").addEventListener("click", () => fileInput.click());
document.querySelector("#add-songs-hero").addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", (event) => {
    addAudioFiles(event.target.files);
    fileInput.value = "";
});
searchInput.addEventListener("input", renderLibrary);
playButton.addEventListener("click", togglePlayback);
document.querySelector('[aria-label="Previous song"]').addEventListener("click", () => {
    if (currentIndex < 0) return;
    if (audio.currentTime > 3) {
        audio.currentTime = 0;
    } else if (currentIndex > 0) {
        playSong(queue[currentIndex - 1]);
    } else if (repeatMode === "all" && queue.length > 0) {
        playSong(queue[queue.length - 1]);
    }
});
document.querySelector('[aria-label="Next song"]').addEventListener("click", playNext);
document.querySelector("#clear-queue").addEventListener("click", () => {
    queue = [];
    currentIndex = -1;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    songTitle.textContent = "Nothing playing";
    artistName.textContent = "Add songs to your library";
    coverImage.src = "box1.jpg";
    playButton.disabled = true;
    progress.disabled = true;
    progress.value = 0;
    elapsedText.textContent = "0:00";
    durationText.textContent = "0:00";
    setPlayButton(false);
    setLiked(false);
    renderQueue();
});
shuffleButton.addEventListener("click", () => {
    shuffleEnabled = !shuffleEnabled;
    shuffleButton.setAttribute("aria-pressed", String(shuffleEnabled));
    shuffleButton.setAttribute("aria-label", `Shuffle ${shuffleEnabled ? "on" : "off"}`);
    shuffleButton.classList.toggle("is-active", shuffleEnabled);
});
repeatButton.addEventListener("click", () => {
    repeatMode = repeatMode === "off" ? "all" : repeatMode === "all" ? "one" : "off";
    repeatButton.setAttribute("aria-pressed", String(repeatMode !== "off"));
    repeatButton.setAttribute("aria-label", `Repeat ${repeatMode}`);
    repeatButton.dataset.mode = repeatMode;
    repeatButton.classList.toggle("is-active", repeatMode !== "off");
});
likeButton.addEventListener("click", () => {
    if (currentIndex < 0) return;
    queue[currentIndex].liked = !queue[currentIndex].liked;
    setLiked(queue[currentIndex].liked);
});
likeButton.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        likeButton.click();
    }
});
document.querySelector("#volume").addEventListener("input", (event) => {
    audio.volume = Number(event.target.value) / 100;
});
progress.addEventListener("input", () => {
    if (Number.isFinite(audio.duration)) {
        audio.currentTime = (Number(progress.value) / 1000) * audio.duration;
    }
});
audio.addEventListener("play", () => setPlayButton(true));
audio.addEventListener("play", renderLibrary);
audio.addEventListener("pause", () => {
    setPlayButton(false);
    renderLibrary();
});
audio.addEventListener("loadedmetadata", () => {
    durationText.textContent = formatTime(audio.duration);
    progress.disabled = !Number.isFinite(audio.duration);
});
audio.addEventListener("timeupdate", () => {
    elapsedText.textContent = formatTime(audio.currentTime);
    if (Number.isFinite(audio.duration)) {
        progress.value = Math.round((audio.currentTime / audio.duration) * 1000);
        progress.style.setProperty("--progress", `${progress.value / 10}%`);
    }
});
audio.addEventListener("ended", () => {
    if (repeatMode === "one") {
        audio.currentTime = 0;
        audio.play().catch((error) => console.error("Audio playback failed:", error));
    } else {
        playNext();
    }
});
audio.addEventListener("error", () => {
    if (audio.currentSrc) {
        libraryStatus.textContent = "This audio file couldn't be decoded by your browser. Try another file format.";
    }
});

audio.volume = 0.7;
renderLibrary();
renderQueue();
