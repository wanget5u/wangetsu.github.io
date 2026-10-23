const PROJECTS = {
  catalyst: {
    title: "The Catalyst",
    folder: "the catalyst",
    links: [],
  },
  dogmatic: {
    title: "Dogmatic",
    folder: "dogmatic",
    links: [],
    youtube: [
      { youtube: "dMuF97igLrw", title: "Dogmatic 0.1" },
      { youtube: "agAcb2vGLIA", title: "Dogmatic 0.11" },
      { youtube: "2flw7V-bH9E", title: "Dogmatic 0.1" },
    ],
  },
  crescent: {
    title: "Crescent Engine",
    folder: "crescentgl",
    links: [{ label: "GitHub", url: "https://github.com/wanget5u/crescent" }],
  },
  rhythm: {
    title: "Rhythm Breaker",
    folder: "rhythm breaker",
    links: [{ label: "GitHub", url: "https://github.com/Filipustyyy/Rhythm-Breaker" }],
  },
  treasure: {
    title: "Treasure Hunter",
    folder: "treasure hunter",
    links: [{ label: "GitHub", url: "https://github.com/aldem42/2025_11c_03_6week" }],
  },
  roguelike: {
    title: "Rogue Like Game Project",
    folder: "roguelike",
    links: [{ label: "GitHub", url: "https://github.com/wanget5u/Rogue_Like_Game_Project" }],
  },
};

const BLENDER_FOLDER = "blender";

function folderMedia(folder) {
  return ((window.MEDIA || {})[folder] || []).slice();
}

function projectMedia(project) {
  return [...(project.youtube || []), ...folderMedia(project.folder)];
}

function fileUrl(path) {
  return path.split("/").map(encodeURIComponent).join("/");
}

const YOUTUBE_CHANNEL = "https://www.youtube.com/@wangetsu8132/videos";
const LATEST_VIDEO_COUNT = 4;

function normalizeItem(item) {
  if (typeof item === "string") {
    if (/\.(mp4|webm|mov)$/i.test(item)) {
      return { type: "video", src: fileUrl(item) };
    }
    return { type: "image", src: fileUrl(item), thumb: fileUrl(item) };
  }
  if (item.youtube) {
    return {
      type: "youtube",
      id: item.youtube,
      title: item.title || "",
      thumb: `https://i.ytimg.com/vi/${item.youtube}/mqdefault.jpg`,
    };
  }
  return item;
}

const viewer = document.getElementById("viewer");
const viewerTitle = document.getElementById("viewer-title");
const viewerCounter = document.getElementById("viewer-counter");
const viewerLinks = document.getElementById("viewer-links");
const viewerMedia = document.getElementById("viewer-media");
const viewerStrip = document.getElementById("viewer-strip");
const prevBtn = document.getElementById("viewer-prev");
const nextBtn = document.getElementById("viewer-next");

const state = { items: [], index: 0 };

function openViewer(title, links, items, startIndex = 0) {
  state.items = items.map(normalizeItem);
  viewerTitle.textContent = title;
  viewerLinks.innerHTML = "";
  (links || []).forEach((link) => {
    const a = document.createElement("a");
    a.href = link.url;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = link.label;
    viewerLinks.appendChild(a);
  });
  buildStrip();
  viewer.classList.add("active");
  viewer.classList.toggle("single", state.items.length < 2);
  document.body.style.overflow = "hidden";
  show(startIndex);
}

function closeViewer() {
  viewer.classList.remove("active");
  viewerMedia.innerHTML = "";
  document.body.style.overflow = "";
}

function buildStrip() {
  viewerStrip.innerHTML = "";
  state.items.forEach((item, i) => {
    const btn = document.createElement("button");
    btn.className = `strip-thumb ${item.type}`;
    btn.setAttribute("aria-label", `Show item ${i + 1}`);
    if (item.type === "video") {
      const vid = document.createElement("video");
      vid.src = `${item.src}#t=0.5`;
      vid.preload = "metadata";
      vid.muted = true;
      vid.playsInline = true;
      btn.appendChild(vid);
    } else {
      const img = document.createElement("img");
      img.src = item.thumb;
      img.alt = "";
      img.loading = "lazy";
      img.onerror = () => img.remove();
      btn.appendChild(img);
    }
    btn.addEventListener("click", () => show(i));
    viewerStrip.appendChild(btn);
  });
}

function show(index) {
  const count = state.items.length;
  state.index = (index + count) % count;
  const item = state.items[state.index];
  viewerMedia.innerHTML = "";

  let el;
  if (item.type === "video") {
    el = document.createElement("video");
    el.src = item.src;
    el.controls = true;
    el.loop = true;
    el.playsInline = true;
    el.autoplay = true;
  } else if (item.type === "youtube" && location.protocol === "file:") {
    el = document.createElement("a");
    el.className = "yt-frame yt-fallback";
    el.href = `https://www.youtube.com/watch?v=${item.id}`;
    el.target = "_blank";
    el.rel = "noopener";
    el.innerHTML = `<img src="https://i.ytimg.com/vi/${item.id}/maxresdefault.jpg" alt=""><span class="yt-play"></span><span class="yt-fallback-label">Watch on YouTube</span>`;
    const fallbackImg = el.querySelector("img");
    fallbackImg.onerror = () => {
      fallbackImg.onerror = null;
      fallbackImg.src = `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`;
    };
  } else if (item.type === "youtube") {
    el = document.createElement("div");
    el.className = "yt-frame";
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube.com/embed/${item.id}?autoplay=1&rel=0&playsinline=1`;
    iframe.title = item.title || "YouTube video";
    iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.allowFullscreen = true;
    el.appendChild(iframe);
  } else {
    el = document.createElement("img");
    el.src = item.src;
    el.alt = "";
  }
  viewerMedia.appendChild(el);

  viewerCounter.textContent = count > 1 ? `${state.index + 1} / ${count}` : "";

  [...viewerStrip.children].forEach((thumb, i) => {
    thumb.classList.toggle("active", i === state.index);
  });
  const activeThumb = viewerStrip.children[state.index];
  if (activeThumb) {
    activeThumb.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }

  const next = state.items[(state.index + 1) % count];
  if (next && next.type === "image") {
    new Image().src = next.src;
  }
}

prevBtn.addEventListener("click", () => show(state.index - 1));
nextBtn.addEventListener("click", () => show(state.index + 1));
document.getElementById("viewer-close").addEventListener("click", closeViewer);

viewer.addEventListener("click", (e) => {
  if (e.target === viewer || e.target.id === "viewer-stage" || e.target.id === "viewer-media") {
    closeViewer();
  }
});

document.addEventListener("keydown", (e) => {
  if (!viewer.classList.contains("active")) return;
  if (e.key === "Escape") closeViewer();
  if (e.key === "ArrowLeft") show(state.index - 1);
  if (e.key === "ArrowRight") show(state.index + 1);
});

let touchStartX = null;
viewerMedia.addEventListener("touchstart", (e) => {
  touchStartX = e.touches[0].clientX;
}, { passive: true });
viewerMedia.addEventListener("touchend", (e) => {
  if (touchStartX === null) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > 50) show(state.index + (dx < 0 ? 1 : -1));
  touchStartX = null;
});

document.querySelectorAll(".card[data-project]").forEach((card) => {
  const project = PROJECTS[card.dataset.project];
  if (!project) return;

  const media = projectMedia(project);
  if (!media.length) return;

  const mediaBox = card.querySelector(".media-container");
  const badge = document.createElement("span");
  badge.className = "media-count";
  badge.textContent = `${media.length} ${media.length === 1 ? "item" : "items"}`;
  mediaBox.appendChild(badge);

  card.addEventListener("click", () => openViewer(project.title, project.links, media));

  const video = card.querySelector(".portfolio-video");
  if (video) {
    card.addEventListener("mouseenter", () => video.play().catch(() => {}));
    card.addEventListener("mouseleave", () => {
      video.pause();
      video.currentTime = 0;
    });
  }
});

function buildBlenderGallery() {
  const grid = document.getElementById("blender-grid");
  if (!grid) return;
  const items = folderMedia(BLENDER_FOLDER);
  items.forEach((path, i) => {
    const wrapper = document.createElement("div");
    wrapper.className = "gallery-item";
    const isVideo = /\.(mp4|webm|mov)$/i.test(path);
    const el = document.createElement(isVideo ? "video" : "img");
    if (isVideo) {
      el.src = `${fileUrl(path)}#t=0.5`;
      el.preload = "metadata";
      el.muted = true;
      el.playsInline = true;
    } else {
      el.src = fileUrl(path);
      el.alt = "";
      el.loading = "lazy";
    }
    wrapper.appendChild(el);
    wrapper.addEventListener("click", () => openViewer("3D Assets & Models", [], items, i));
    grid.appendChild(wrapper);
  });
}

buildBlenderGallery();

function timeAgo(dateString) {
  const days = Math.floor((Date.now() - new Date(dateString)) / 86400000);
  if (days < 1) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} ${months === 1 ? "month" : "months"} ago`;
  const years = Math.floor(days / 365);
  return `${years} ${years === 1 ? "year" : "years"} ago`;
}

function loadLatestVideos() {
  const section = document.getElementById("latest-videos");
  const grid = document.getElementById("yt-grid");
  const videos = (window.YOUTUBE_VIDEOS || []).slice(0, LATEST_VIDEO_COUNT);
  if (!videos.length) return;

  const items = videos.map((v) => ({ youtube: v.id, title: v.title }));
  videos.forEach((video, i) => {
    const card = document.createElement("button");
    card.className = "yt-card";
    card.innerHTML = `
      <div class="yt-thumb">
        <img src="https://i.ytimg.com/vi/${video.id}/hqdefault.jpg" alt="" loading="lazy">
        <span class="yt-play"></span>
      </div>
      <div class="yt-info">
        <span class="yt-title"></span>
        <span class="yt-date">${timeAgo(video.published)}</span>
      </div>`;
    card.querySelector(".yt-title").textContent = video.title;
    card.addEventListener("click", () =>
      openViewer("Latest videos", [{ label: "YouTube channel", url: YOUTUBE_CHANNEL }], items, i)
    );
    grid.appendChild(card);
  });
  section.hidden = false;
}

loadLatestVideos();
